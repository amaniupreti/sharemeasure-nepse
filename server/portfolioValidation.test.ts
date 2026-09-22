import { describe, expect, it } from "vitest";
import { formatQuantityDraft, formatRupeeDraft, rupeesToPaisa, validatePortfolioDraft } from "../shared/portfolio";

const validDraft = {
  symbol: "NABIL",
  quantity: "100",
  buyPrice: "1,650",
  purchaseDate: "2026-08-12",
  fees: "125",
  targetPrice: "1,900",
  stopLoss: "1,450",
  notes: "Core holding",
};

describe("portfolio form validation", () => {
  it("converts rupees to paisa and formats drafts", () => {
    expect(rupeesToPaisa("1,650.50")).toBe(165050);
    expect(formatRupeeDraft("1650")).toBe("1650.00");
    expect(formatQuantityDraft("100.9")).toBe("100");
  });

  it("returns a normalized payload for a valid holding", () => {
    const result = validatePortfolioDraft(validDraft);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload).toMatchObject({ symbol: "NABIL", quantity: 100, buyPrice: 165000, fees: 12500, targetPrice: 190000, stopLoss: 145000 });
    }
  });

  it("rejects a non-positive quantity", () => {
    const result = validatePortfolioDraft({ ...validDraft, quantity: "0" });
    expect(result).toEqual({ ok: false, error: "Quantity must be a whole number greater than zero" });
  });

  it("requires target to be above entry and stop-loss below entry", () => {
    expect(validatePortfolioDraft({ ...validDraft, targetPrice: "1,600" }).ok).toBe(false);
    expect(validatePortfolioDraft({ ...validDraft, stopLoss: "1,700" }).ok).toBe(false);
  });

  it("allows optional risk-plan fields to remain blank", () => {
    const result = validatePortfolioDraft({ ...validDraft, targetPrice: "", stopLoss: "", fees: "" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.payload).toMatchObject({ fees: 0, targetPrice: undefined, stopLoss: undefined });
  });

  it("allows a holding without a known purchase date", () => {
    const result = validatePortfolioDraft({ ...validDraft, purchaseDate: "" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.payload.purchaseDate).toBeUndefined();
  });
});
