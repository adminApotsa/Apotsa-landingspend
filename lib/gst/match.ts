// GST reconciliation matching logic

import type { Gstr2bInvoice } from "./parse-gstr2b";
import type { Expense } from "@/lib/db/schema";

const BLOCKED_CATEGORIES = new Set(["Food", "Entertainment"]);
const REVIEW_CATEGORIES = new Set(["Travel"]);

export interface MatchResult {
  invoice: Gstr2bInvoice;
  expense: Expense | null;
  matchScore: number;
  matchType: "exact" | "fuzzy" | "manual" | "unmatched";
  itcStatus: "eligible" | "blocked" | "pending" | "unmatched";
  itcReason: string | null;
}

export function matchInvoicesToExpenses(
  invoices: Gstr2bInvoice[],
  expenses: Expense[]
): MatchResult[] {
  const results: MatchResult[] = [];
  const usedExpenseIds = new Set<string>();

  for (const invoice of invoices) {
    const candidates = expenses.filter(
      (e) =>
        !usedExpenseIds.has(e.id) &&
        e.gstin &&
        e.gstin.toUpperCase() === invoice.supplierGstin.toUpperCase()
    );

    let bestMatch: { expense: Expense; score: number } | null = null;

    for (const expense of candidates) {
      const score = computeScore(invoice, expense);
      if (!bestMatch || score > bestMatch.score) {
        bestMatch = { expense, score };
      }
    }

    const score = bestMatch?.score ?? 0;
    let matchType: "exact" | "fuzzy" | "manual" | "unmatched" = "unmatched";

    if (score >= 0.95) matchType = "exact";
    else if (score >= 0.4) matchType = "fuzzy";
    else matchType = "unmatched";

    const expense = score >= 0.4 ? (bestMatch?.expense ?? null) : null;

    if (expense) {
      usedExpenseIds.add(expense.id);
    }

    const { itcStatus, itcReason } = resolveItcStatus(invoice, expense);

    results.push({
      invoice,
      expense,
      matchScore: score,
      matchType: score < 0.4 ? "unmatched" : matchType,
      itcStatus,
      itcReason,
    });
  }

  for (const expense of expenses) {
    if (!usedExpenseIds.has(expense.id) && expense.gstin) {
      results.push({
        invoice: buildDummyInvoice(expense),
        expense,
        matchScore: 0,
        matchType: "unmatched",
        itcStatus: "pending",
        itcReason: "Supplier has not filed GSTR-1 yet — ITC not available this period.",
      });
    }
  }

  return results;
}

function computeScore(invoice: Gstr2bInvoice, expense: Expense): number {
  let score = 0.5;

  const invoiceAmountPaise = Math.round(invoice.totalValue * 100);
  const diff = Math.abs(invoiceAmountPaise - expense.amountPaise);
  const tolerance = expense.amountPaise * 0.02;
  if (diff === 0) {
    score += 0.3;
  } else if (diff <= tolerance) {
    score += 0.3 * (1 - diff / tolerance);
  }

  const invoiceDateMs = parseDateDMY(invoice.invoiceDate);
  const expenseDateMs = new Date(expense.invoiceDate).getTime();
  if (!isNaN(invoiceDateMs) && !isNaN(expenseDateMs)) {
    const daysDiff = Math.abs(invoiceDateMs - expenseDateMs) / 86_400_000;
    if (daysDiff === 0) score += 0.2;
    else if (daysDiff <= 7) score += 0.2 * (1 - daysDiff / 7);
  }

  return Math.min(score, 1);
}

function resolveItcStatus(
  invoice: Gstr2bInvoice,
  expense: Expense | null
): { itcStatus: "eligible" | "blocked" | "pending" | "unmatched"; itcReason: string | null } {
  if (!expense) {
    return { itcStatus: "unmatched", itcReason: "No matching expense found in the system for this invoice." };
  }

  if (!invoice.itcAvailable) {
    return {
      itcStatus: "blocked",
      itcReason: "Supplier marked ITC as unavailable (itcavl = N) in GSTR-2B.",
    };
  }

  if (invoice.reverseCharge) {
    return {
      itcStatus: "blocked",
      itcReason: "Reverse charge applicable — ITC may be claimed separately under RCM.",
    };
  }

  if (BLOCKED_CATEGORIES.has(expense.category)) {
    return {
      itcStatus: "blocked",
      itcReason: `Sec 17(5): ITC on ${expense.category} expenses is blocked under GST law.`,
    };
  }

  if (REVIEW_CATEGORIES.has(expense.category)) {
    return {
      itcStatus: "eligible",
      itcReason: `Travel expense — verify this was for business purposes. Personal travel ITC is blocked under Sec 17(5).`,
    };
  }

  return { itcStatus: "eligible", itcReason: null };
}

function buildDummyInvoice(expense: Expense): Gstr2bInvoice {
  return {
    supplierGstin: expense.gstin ?? "",
    supplierName: expense.vendor,
    invoiceNumber: "",
    invoiceDate: new Date(expense.invoiceDate).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-"),
    totalValue: expense.amountPaise / 100,
    taxableValue: expense.amountPaise / 100,
    gstRate: 18,
    igst: 0,
    cgst: 0,
    sgst: 0,
    reverseCharge: false,
    itcAvailable: false,
  };
}

function parseDateDMY(dateStr: string): number {
  const parts = dateStr.split(/[-\/]/);
  if (parts.length !== 3) return NaN;
  const [d, m, y] = parts;
  return new Date(`${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`).getTime();
}
