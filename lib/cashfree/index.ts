/**
 * lib/cashfree/index.ts
 *
 * Cashfree Payouts (Standard Transfer) client.
 * Token is cached in-memory per process (valid 24h; refreshed when expired).
 *
 * Environment variables:
 *   CASHFREE_CLIENT_ID, CASHFREE_CLIENT_SECRET, CASHFREE_BASE_URL, CASHFREE_WEBHOOK_SECRET
 */

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { User } from "@/lib/db/schema";
import { createHmac, timingSafeEqual } from "crypto";

function cfBaseUrl(): string {
  return (process.env.CASHFREE_BASE_URL ?? "https://payout-gamma.cashfree.com").replace(/\/$/, "");
}

function cfCredentials(): { clientId: string; clientSecret: string } {
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("CASHFREE_CLIENT_ID / CASHFREE_CLIENT_SECRET not set");
  return { clientId, clientSecret };
}

let _cachedToken: string | null = null;
let _tokenExpiresAt: Date | null = null;

async function getToken(): Promise<string> {
  if (_cachedToken && _tokenExpiresAt && _tokenExpiresAt.getTime() - Date.now() > 60_000) {
    return _cachedToken;
  }

  const { clientId, clientSecret } = cfCredentials();
  const res = await fetch(`${cfBaseUrl()}/payout/v1/authorize`, {
    method: "POST",
    headers: {
      "X-Client-Id": clientId,
      "X-Client-Secret": clientSecret,
      "Content-Type": "application/json",
    },
  });

  const json = await res.json() as {
    status: string;
    subCode: string;
    message: string;
    data?: { token: string; expiry: string };
  };

  if (!res.ok || json.status !== "SUCCESS" || !json.data?.token) {
    throw new Error(`Cashfree authorize failed: ${json.message ?? res.status}`);
  }

  _cachedToken = json.data.token;
  _tokenExpiresAt = json.data.expiry ? new Date(json.data.expiry) : new Date(Date.now() + 23 * 3600_000);

  return _cachedToken;
}

async function cfFetch<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${cfBaseUrl()}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const json = await res.json() as T & { status?: string; subCode?: string; message?: string };
  const status = (json as { status?: string }).status;
  const subCode = (json as { subCode?: string }).subCode;
  const message = (json as { message?: string }).message;

  if (!res.ok || (status && status !== "SUCCESS" && subCode !== "200")) {
    throw new Error(message ?? `Cashfree error ${res.status} on ${path}`);
  }

  return json;
}

interface CfBeneficiary {
  beneId: string;
}

interface CfTransfer {
  referenceId: string;
  status: string;
  utr?: string;
}

export async function getOrCreateBeneficiary(user: User): Promise<string> {
  if (user.cashfreeBeneId) return user.cashfreeBeneId;

  const beneId = `apotsa_${user.id}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50);

  let beneBody: Record<string, unknown>;

  if (user.upiId) {
    beneBody = {
      beneId,
      name: user.name.slice(0, 50),
      email: user.email,
      phone: "9999999999",
      vpa: user.upiId,
    };
  } else if (user.bankAccountNumber && user.bankIfsc && user.accountHolderName) {
    beneBody = {
      beneId,
      name: user.accountHolderName.slice(0, 50),
      email: user.email,
      phone: "9999999999",
      bankAccount: user.bankAccountNumber,
      ifsc: user.bankIfsc,
    };
  } else {
    throw new Error(
      "Employee has no UPI ID or bank account on file. Ask them to add payment details in Settings → Payment details."
    );
  }

  await cfFetch<CfBeneficiary>("/payout/v1/addBeneficiary", beneBody);

  await db
    .update(users)
    .set({ cashfreeBeneId: beneId, updatedAt: new Date() })
    .where(eq(users.id, user.id));

  return beneId;
}

interface CreateTransferInput {
  beneId: string;
  amountPaise: number;
  transferId: string;
  remarks: string;
  mode?: "UPI" | "NEFT" | "IMPS";
}

export async function createTransfer(input: CreateTransferInput): Promise<{ transferId: string; status: string }> {
  const amountRupees = (input.amountPaise / 100).toFixed(2);

  const result = await cfFetch<CfTransfer>("/payout/v1/requestTransfer", {
    beneId: input.beneId,
    amount: amountRupees,
    transferId: input.transferId,
    remarks: input.remarks.slice(0, 70),
    transferMode: input.mode ?? "IMPS",
  });

  return {
    transferId: result.referenceId ?? input.transferId,
    status: result.status ?? "processing",
  };
}

export function verifyCashfreeWebhook(rawBody: string, signature: string, timestamp: string): boolean {
  const secret = process.env.CASHFREE_WEBHOOK_SECRET;
  if (!secret) throw new Error("CASHFREE_WEBHOOK_SECRET not set");
  if (!signature) return false;

  // Sanity window against ancient/forged timestamps. The header may be epoch
  // seconds or milliseconds. Replay of a *valid* event is rendered harmless by
  // the handler's idempotency, so the window is generous to tolerate retries.
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;
  const tsMs = tsNum < 1e12 ? tsNum * 1000 : tsNum;
  if (Math.abs(Date.now() - tsMs) > 24 * 60 * 60 * 1000) return false;

  const expected = createHmac("sha256", secret)
    .update(timestamp + rawBody)
    .digest("base64");

  // Constant-time comparison to avoid signature timing leaks.
  const expectedBuf = Buffer.from(expected);
  const signatureBuf = Buffer.from(signature);
  if (expectedBuf.length !== signatureBuf.length) return false;
  return timingSafeEqual(expectedBuf, signatureBuf);
}
