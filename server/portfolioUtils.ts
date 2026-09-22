export type PortfolioSignal = "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";

export function getHoldingStatus(
  signal: PortfolioSignal,
  currentPrice: number,
  targetPrice: number | null | undefined,
  stopLoss: number | null | undefined,
): string {
  if (targetPrice && currentPrice >= targetPrice) return "Target reached";
  if (stopLoss && currentPrice <= stopLoss) return "Stop-loss triggered";
  if (signal.includes("Sell")) return "Review selling";
  if (signal.includes("Buy")) return "Consider adding";
  return "Hold / monitor";
}

export function getPortfolioRecommendation(signals: PortfolioSignal[]): PortfolioSignal {
  if (signals.length === 0) return "Hold";
  const buyCount = signals.filter((signal) => signal.includes("Buy")).length;
  const sellCount = signals.filter((signal) => signal.includes("Sell")).length;
  if (buyCount === signals.length) return "Strong Buy";
  if (sellCount === signals.length) return "Strong Sell";
  if (buyCount > sellCount && buyCount >= Math.ceil(signals.length / 2)) return "Buy";
  if (sellCount > buyCount && sellCount >= Math.ceil(signals.length / 2)) return "Sell";
  return "Hold";
}
