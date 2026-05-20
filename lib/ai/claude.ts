import Anthropic from "@anthropic-ai/sdk";

export type ReceiptCategory = "Travel" | "Food" | "Office" | "Software" | "Other";

export interface ReceiptExtraction {
  vendor: string | null;
  gstin: string | null;
  invoiceDate: string | null;
  totalAmountPaise: number | null;
  gstAmountPaise: number | null;
  category: ReceiptCategory;
  confidence: "high" | "medium" | "low";
  rawText: string | null;
}

const EMPTY: ReceiptExtraction = {
  vendor: null,
  gstin: null,
  invoiceDate: null,
  totalAmountPaise: null,
  gstAmountPaise: null,
  category: "Other",
  confidence: "low",
  rawText: null,
};

const SYSTEM_PROMPT = `You are an OCR engine that extracts structured data from Indian business receipts and invoices. The input is an image of a printed receipt, tax invoice, or bill (Swiggy, Zomato, Uber, hotel bills, restaurant invoices, software SaaS receipts, etc.).

Output ONLY a single JSON object — no preamble, no markdown fences, no explanation. The JSON must match this exact schema:

{
  "vendor": string | null,
  "gstin": string | null,
  "invoiceDate": string | null,
  "totalAmountPaise": number | null,
  "gstAmountPaise": number | null,
  "category": "Travel" | "Food" | "Office" | "Software" | "Other",
  "confidence": "high" | "medium" | "low",
  "rawText": string | null
}

Rules:
- All currency values are in Indian Rupees (₹, Rs., INR). Convert to paise (integer × 100).
- For Indian dates assume DD/MM/YYYY by default unless the format is unambiguously different.
- Categorize: rideshare/cabs/flights/hotels/trains → Travel; food/restaurants/groceries → Food; stationery/printer/office supplies → Office; SaaS/subscriptions/cloud bills → Software; everything else → Other.
- If you can't read a field, set it to null. NEVER hallucinate values.
- Never wrap output in markdown. Pure JSON only.`;

export async function extractReceiptData(imageUrl: string): Promise<ReceiptExtraction> {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("[claude] ANTHROPIC_API_KEY not set; returning empty extraction");
    return EMPTY;
  }

  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.error("[claude] failed to fetch image", res.status);
      return EMPTY;
    }
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    if (contentType.startsWith("application/pdf")) {
      return { ...EMPTY, rawText: "PDF receipts must be entered manually" };
    }

    const mediaType = (
      contentType.startsWith("image/png") ? "image/png" :
      contentType.startsWith("image/webp") ? "image/webp" :
      contentType.startsWith("image/gif") ? "image/gif" :
      "image/jpeg"
    ) as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: "Extract the receipt data and return only the JSON object.",
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") return EMPTY;

    const raw = textBlock.text.trim();
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    let parsed: Partial<ReceiptExtraction>;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("[claude] failed to parse JSON response", raw.slice(0, 200));
      return EMPTY;
    }

    return {
      vendor: typeof parsed.vendor === "string" ? parsed.vendor : null,
      gstin: typeof parsed.gstin === "string" ? parsed.gstin : null,
      invoiceDate:
        typeof parsed.invoiceDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.invoiceDate)
          ? parsed.invoiceDate
          : null,
      totalAmountPaise:
        typeof parsed.totalAmountPaise === "number" && parsed.totalAmountPaise > 0
          ? Math.round(parsed.totalAmountPaise)
          : null,
      gstAmountPaise:
        typeof parsed.gstAmountPaise === "number" && parsed.gstAmountPaise >= 0
          ? Math.round(parsed.gstAmountPaise)
          : null,
      category:
        parsed.category === "Travel" || parsed.category === "Food" ||
        parsed.category === "Office" || parsed.category === "Software"
          ? parsed.category
          : "Other",
      confidence:
        parsed.confidence === "high" || parsed.confidence === "medium"
          ? parsed.confidence
          : "low",
      rawText: typeof parsed.rawText === "string" ? parsed.rawText.slice(0, 500) : null,
    };
  } catch (err) {
    console.error("[claude] extractReceiptData error", err);
    return EMPTY;
  }
}
