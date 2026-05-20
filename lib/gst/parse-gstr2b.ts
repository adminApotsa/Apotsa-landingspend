// Lenient GSTR-2B JSON parser — handles real-world variations in format

export interface Gstr2bInvoice {
  supplierGstin: string;
  supplierName: string;
  invoiceNumber: string;
  invoiceDate: string; // DD-MM-YYYY
  totalValue: number;  // in rupees
  taxableValue: number;
  gstRate: number;
  igst: number;
  cgst: number;
  sgst: number;
  reverseCharge: boolean;
  itcAvailable: boolean; // true = 'Y', false = 'N'
}

export type ParseResult =
  | {
      ok: true;
      invoices: Gstr2bInvoice[];
      period?: string;
      totalInvoices: number;
    }
  | {
      ok: false;
      error: string;
    };

export function parseGstr2b(raw: unknown): ParseResult {
  try {
    let parsed: unknown = raw;
    if (typeof raw === "string") {
      try { parsed = JSON.parse(raw); } catch {
        return { ok: false, error: "Invalid JSON — could not parse the file." };
      }
    }

    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "File is not a valid JSON object." };
    }

    const b2b = extractB2b(parsed as Record<string, unknown>);

    if (!b2b) {
      return { ok: false, error: "Could not find invoice data (b2b section) in the uploaded file. Please verify this is a GSTR-2B JSON exported from the GST portal." };
    }

    if (!Array.isArray(b2b) || b2b.length === 0) {
      return { ok: true, invoices: [], totalInvoices: 0 };
    }

    const invoices: Gstr2bInvoice[] = [];

    for (const supplier of b2b) {
      if (!supplier || typeof supplier !== "object") continue;
      const s = supplier as Record<string, unknown>;
      const ctin = String(s["ctin"] ?? s["gstin"] ?? "").toUpperCase().trim();
      const trdnm = String(s["trdnm"] ?? s["tradeName"] ?? s["trade_name"] ?? "Unknown");

      const invList = s["inv"] ?? s["invoices"] ?? [];
      if (!Array.isArray(invList)) continue;

      for (const inv of invList) {
        if (!inv || typeof inv !== "object") continue;
        const i = inv as Record<string, unknown>;

        const invoiceDate = String(i["idt"] ?? i["invdt"] ?? i["invoice_date"] ?? "");
        const totalVal = toNumber(i["val"] ?? i["total_value"] ?? 0);
        const taxableVal = toNumber(i["txval"] ?? i["taxable_value"] ?? totalVal);
        const igst = toNumber(i["iamt"] ?? i["igst"] ?? 0);
        const cgst = toNumber(i["camt"] ?? i["cgst"] ?? 0);
        const sgst = toNumber(i["samt"] ?? i["sgst"] ?? 0);
        const rate = toNumber(i["rt"] ?? i["rate"] ?? 18);
        const itcavl = String(i["itcavl"] ?? i["itc_avl"] ?? "Y").toUpperCase();
        const rev = Boolean(i["rev"] ?? i["reverse_charge"] ?? false);

        invoices.push({
          supplierGstin: ctin,
          supplierName: trdnm,
          invoiceNumber: String(i["inum"] ?? i["inv_num"] ?? ""),
          invoiceDate,
          totalValue: totalVal,
          taxableValue: taxableVal,
          gstRate: rate,
          igst,
          cgst,
          sgst,
          reverseCharge: rev,
          itcAvailable: itcavl === "Y",
        });
      }
    }

    return { ok: true, invoices, totalInvoices: invoices.length };
  } catch (err) {
    return { ok: false, error: `Unexpected error while parsing: ${err instanceof Error ? err.message : String(err)}` };
  }
}

function extractB2b(obj: Record<string, unknown>): unknown {
  if (obj?.data && typeof obj.data === "object") {
    const data = obj.data as Record<string, unknown>;
    if (data?.docdata && typeof data.docdata === "object") {
      const dd = data.docdata as Record<string, unknown>;
      if (dd?.b2b) return dd.b2b;
    }
  }
  if (obj?.b2b) return obj.b2b;
  if (obj?.docdata && typeof obj.docdata === "object") {
    const dd = obj.docdata as Record<string, unknown>;
    if (dd?.b2b) return dd.b2b;
  }
  if (obj?.data && typeof obj.data === "object") {
    const data = obj.data as Record<string, unknown>;
    if (data?.b2b) return data.b2b;
  }
  if (obj?.suppliers) return obj.suppliers;
  return null;
}

function toNumber(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const n = parseFloat(v.replace(/,/g, ""));
    return isNaN(n) ? 0 : n;
  }
  return 0;
}
