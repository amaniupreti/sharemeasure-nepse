export type IndicatorSignal = "BUY" | "SELL" | "HOLD";
export type ConfidenceLabel = "High" | "Moderate" | "Low";

export type RecommendationConfidence = {
  score: number;
  label: ConfidenceLabel;
  alignedIndicators: number;
  totalIndicators: number;
  direction: "bullish" | "bearish" | "neutral";
  agreement: string;
};

export function calculateRecommendationConfidence(signals: IndicatorSignal[]): RecommendationConfidence {
  const normalized = signals.filter((signal): signal is IndicatorSignal =>
    signal === "BUY" || signal === "SELL" || signal === "HOLD",
  );
  const totalIndicators = normalized.length;
  if (totalIndicators === 0) {
    return {
      score: 0,
      label: "Low",
      alignedIndicators: 0,
      totalIndicators: 0,
      direction: "neutral",
      agreement: "No indicator data available",
    };
  }

  const counts = normalized.reduce<Record<IndicatorSignal, number>>(
    (acc, signal) => ({ ...acc, [signal]: acc[signal] + 1 }),
    { BUY: 0, SELL: 0, HOLD: 0 },
  );
  const dominant = (Object.entries(counts) as Array<[IndicatorSignal, number]>).sort(
    (a, b) => b[1] - a[1] || ["BUY", "HOLD", "SELL"].indexOf(a[0]) - ["BUY", "HOLD", "SELL"].indexOf(b[0]),
  )[0];
  const alignedIndicators = dominant?.[1] ?? 0;
  const score = Math.round((alignedIndicators / totalIndicators) * 100);
  const label: ConfidenceLabel = score >= 100 ? "High" : score >= 67 ? "Moderate" : "Low";
  const direction = dominant?.[0] === "BUY" ? "bullish" : dominant?.[0] === "SELL" ? "bearish" : "neutral";
  const agreement = `${alignedIndicators} of ${totalIndicators} indicators align ${direction}`;

  return { score, label, alignedIndicators, totalIndicators, direction, agreement };
}
