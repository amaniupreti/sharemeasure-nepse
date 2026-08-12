export type PortfolioFormDraft = {
  symbol: string;
  quantity: string;
  buyPrice: string;
  purchaseDate: string;
  fees: string;
  targetPrice: string;
  stopLoss: string;
  notes: string;
};

export type PortfolioPayload = {
  symbol: string;
  quantity: number;
  buyPrice: number;
  purchaseDate: Date;
  fees: number;
  targetPrice?: number;
  stopLoss?: number;
  notes?: string;
};

export function rupeesToPaisa(value: string, allowZero = false): number | undefined {
  const amount = Number(value.replace(/,/g, "").trim());
  if (!Number.isFinite(amount) || amount < (allowZero ? 0 : 0.01)) return undefined;
  return Math.round(amount * 100);
}

export function formatRupeeDraft(value: string): string {
  const amount = Number(value.replace(/,/g, "").trim());
  if (!value.trim() || !Number.isFinite(amount)) return value;
  return amount.toFixed(2);
}

export function formatQuantityDraft(value: string): string {
  const quantity = Number(value.replace(/,/g, "").trim());
  if (!value.trim() || !Number.isFinite(quantity)) return value;
  return String(Math.max(0, Math.trunc(quantity)));
}

export function validatePortfolioDraft(draft: PortfolioFormDraft): { ok: true; payload: PortfolioPayload } | { ok: false; error: string } {
  const quantity = Number(draft.quantity.replace(/,/g, "").trim());
  const buyPrice = rupeesToPaisa(draft.buyPrice);
  const fees = rupeesToPaisa(draft.fees || "0", true) ?? 0;
  const targetPrice = draft.targetPrice.trim() ? rupeesToPaisa(draft.targetPrice) : undefined;
  const stopLoss = draft.stopLoss.trim() ? rupeesToPaisa(draft.stopLoss) : undefined;

  if (!draft.symbol.trim()) return { ok: false, error: "Select a NEPSE-listed stock" };
  if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, error: "Quantity must be a whole number greater than zero" };
  if (!buyPrice) return { ok: false, error: "Enter a valid average buy price" };
  if (!draft.purchaseDate) return { ok: false, error: "Select the purchase date" };
  if (draft.fees.trim() && fees < 0) return { ok: false, error: "Fees cannot be negative" };
  if (draft.targetPrice.trim() && !targetPrice) return { ok: false, error: "Enter a valid target price" };
  if (draft.stopLoss.trim() && !stopLoss) return { ok: false, error: "Enter a valid stop-loss price" };
  if (targetPrice && targetPrice <= buyPrice) return { ok: false, error: "Target price should be above the average buy price" };
  if (stopLoss && stopLoss >= buyPrice) return { ok: false, error: "Stop-loss should be below the average buy price" };

  return {
    ok: true,
    payload: {
      symbol: draft.symbol.trim().toUpperCase(),
      quantity,
      buyPrice,
      purchaseDate: new Date(`${draft.purchaseDate}T00:00:00`),
      fees,
      targetPrice,
      stopLoss,
      notes: draft.notes.trim() || undefined,
    },
  };
}
