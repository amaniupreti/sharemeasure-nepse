/**
 * Technical Analysis Algorithms for NEPSE Stock Analysis
 * Implements RSI, MACD, and Bollinger Bands
 */

export interface PriceData {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type SignalCalculationOptions = {
  historySource?: "live" | "stable-fallback";
  includeValidation?: boolean;
};

export interface SignalResult {
  rsiValue: number;
  rsiSignal: "BUY" | "SELL" | "HOLD";
  macdValue: number;
  macdSignalValue: number;
  macdHistogram: number;
  macdSignal: "BUY" | "SELL" | "HOLD";
  bbUpperBand: number;
  bbMiddleBand: number;
  bbLowerBand: number;
  bbSignal: "BUY" | "SELL" | "HOLD";
  consensusSignal: "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";
  trendSignal: "BUY" | "SELL" | "HOLD";
  trendStrength: number;
  marketRegime: "Bullish trend" | "Bearish trend" | "Range-bound" | "Insufficient data";
  volatilityPercent: number;
  averageTrueRange: number;
  volumeRatio: number;
  dataQualityScore: number;
  dataQualityLabel: "Good" | "Watch" | "Insufficient";
  decisionScore: number;
  dailyDecision: "BUY" | "ACCUMULATE" | "HOLD" | "REDUCE" | "SELL" | "WAIT";
  riskLevel: "Low" | "Moderate" | "High" | "Avoid";
  positionSizePct: number;
  suggestedEntry: number | null;
  suggestedStop: number | null;
  suggestedTarget: number | null;
  rewardRiskRatio: number | null;
  actionPlan: string;
  reasons: string[];
  validationSamples: number;
  historicalHitRate: number | null;
  contradictionPenalty: number;
  reliabilityScore: number;
  reliabilityLabel: "Validated" | "Usable" | "Watch" | "Not validated";
  reliabilityNote: string;
}

/**
 * Calculate Relative Strength Index (RSI)
 * 14-period RSI with thresholds: BUY < 30, SELL > 70, HOLD otherwise
 */
export function calculateRSI(prices: number[], period: number = 14): { value: number; signal: "BUY" | "SELL" | "HOLD" } {
  if (prices.length < period + 1) {
    return { value: 50, signal: "HOLD" };
  }

  // Calculate gains and losses
  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  // Calculate average gains and losses
  let sumGains = 0;
  let sumLosses = 0;

  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      sumGains += changes[i];
    } else {
      sumLosses += Math.abs(changes[i]);
    }
  }

  let avgGain = sumGains / period;
  let avgLoss = sumLosses / period;

  // Smooth the averages for remaining data
  for (let i = period; i < changes.length; i++) {
    avgGain = (avgGain * (period - 1) + (changes[i] > 0 ? changes[i] : 0)) / period;
    avgLoss = (avgLoss * (period - 1) + (changes[i] < 0 ? Math.abs(changes[i]) : 0)) / period;
  }

  // Calculate RSI
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  // Determine signal
  let signal: "BUY" | "SELL" | "HOLD" = "HOLD";
  if (rsi < 30) signal = "BUY";
  else if (rsi > 70) signal = "SELL";

  return { value: Math.round(rsi * 100) / 100, signal };
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
function calculateEMA(prices: number[], period: number): number[] {
  if (prices.length === 0) return [];

  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // First EMA is the SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  ema[period - 1] = sum / period;

  // Calculate EMA for remaining prices
  for (let i = period; i < prices.length; i++) {
    ema[i] = prices[i] * multiplier + ema[i - 1] * (1 - multiplier);
  }

  return ema;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 * 12/26 EMA with 9-period signal line
 * BUY: MACD crosses above signal line
 * SELL: MACD crosses below signal line
 * HOLD: Otherwise
 */
export function calculateMACD(
  prices: number[]
): {
  macdValue: number;
  signalValue: number;
  histogram: number;
  signal: "BUY" | "SELL" | "HOLD";
} {
  if (prices.length < 26) {
    return { macdValue: 0, signalValue: 0, histogram: 0, signal: "HOLD" };
  }

  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);

  // Calculate MACD line (EMA12 - EMA26)
  const macdLine: number[] = [];
  for (let i = 25; i < prices.length; i++) {
    macdLine.push((ema12[i] || 0) - (ema26[i] || 0));
  }

  if (macdLine.length < 9) {
    return { macdValue: 0, signalValue: 0, histogram: 0, signal: "HOLD" };
  }

  // Calculate signal line (9-period EMA of MACD)
  const signalLine = calculateEMA(macdLine, 9);
  const lastSignalIndex = signalLine.length - 1;

  const currentMACD = macdLine[macdLine.length - 1];
  const currentSignal = signalLine[lastSignalIndex];
  const histogram = currentMACD - currentSignal;

  // Determine signal based on crossover
  let signal: "BUY" | "SELL" | "HOLD" = "HOLD";

  if (macdLine.length >= 2) {
    const prevMACD = macdLine[macdLine.length - 2];
    const prevSignal = signalLine[lastSignalIndex - 1] || currentSignal;

    // MACD crosses above signal line = BUY
    if (prevMACD <= prevSignal && currentMACD > currentSignal) {
      signal = "BUY";
    }
    // MACD crosses below signal line = SELL
    else if (prevMACD >= prevSignal && currentMACD < currentSignal) {
      signal = "SELL";
    }
  }

  return {
    macdValue: Math.round(currentMACD * 10000) / 10000,
    signalValue: Math.round(currentSignal * 10000) / 10000,
    histogram: Math.round(histogram * 10000) / 10000,
    signal,
  };
}

/**
 * Calculate Simple Moving Average (SMA)
 */
function calculateSMA(prices: number[], period: number): number[] {
  const sma: number[] = [];

  for (let i = period - 1; i < prices.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += prices[j];
    }
    sma.push(sum / period);
  }

  return sma;
}

/**
 * Calculate Standard Deviation
 */
function calculateStdDev(prices: number[], period: number): number[] {
  const stdDev: number[] = [];

  for (let i = period - 1; i < prices.length; i++) {
    const slice = prices.slice(i - period + 1, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / period;
    stdDev.push(Math.sqrt(variance));
  }

  return stdDev;
}

/**
 * Calculate Bollinger Bands
 * 20-period SMA with ±2 standard deviations
 * BUY: Price near lower band
 * SELL: Price near upper band
 * HOLD: Otherwise
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20
): {
  upperBand: number;
  middleBand: number;
  lowerBand: number;
  signal: "BUY" | "SELL" | "HOLD";
} {
  if (prices.length < period) {
    return { upperBand: 0, middleBand: 0, lowerBand: 0, signal: "HOLD" };
  }

  const sma = calculateSMA(prices, period);
  const stdDev = calculateStdDev(prices, period);

  if (sma.length === 0 || stdDev.length === 0) {
    return { upperBand: 0, middleBand: 0, lowerBand: 0, signal: "HOLD" };
  }

  const currentSMA = sma[sma.length - 1];
  const currentStdDev = stdDev[stdDev.length - 1];
  const currentPrice = prices[prices.length - 1];

  const upperBand = currentSMA + 2 * currentStdDev;
  const lowerBand = currentSMA - 2 * currentStdDev;

  // Determine signal based on price position relative to bands
  let signal: "BUY" | "SELL" | "HOLD" = "HOLD";

  const bandWidth = upperBand - lowerBand;
  const pricePosition = (currentPrice - lowerBand) / bandWidth; // 0 = at lower, 1 = at upper

  // BUY if price is in lower 30% of bands
  if (pricePosition < 0.3) {
    signal = "BUY";
  }
  // SELL if price is in upper 30% of bands
  else if (pricePosition > 0.7) {
    signal = "SELL";
  }

  return {
    upperBand: Math.round(upperBand * 100) / 100,
    middleBand: Math.round(currentSMA * 100) / 100,
    lowerBand: Math.round(lowerBand * 100) / 100,
    signal,
  };
}

/**
 * Calculate consensus signal from all three algorithms
 * Strong Buy: All three algorithms suggest BUY
 * Buy: Two algorithms suggest BUY
 * Hold: Mixed signals
 * Sell: Two algorithms suggest SELL
 * Strong Sell: All three algorithms suggest SELL
 */
export function calculateConsensusSignal(
  rsiSignal: "BUY" | "SELL" | "HOLD",
  macdSignal: "BUY" | "SELL" | "HOLD",
  bbSignal: "BUY" | "SELL" | "HOLD"
): "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell" {
  const signals = [rsiSignal, macdSignal, bbSignal];
  const buyCount = signals.filter((s) => s === "BUY").length;
  const sellCount = signals.filter((s) => s === "SELL").length;

  if (buyCount === 3) return "Strong Buy";
  if (buyCount === 2) return "Buy";
  if (sellCount === 3) return "Strong Sell";
  if (sellCount === 2) return "Sell";
  return "Hold";
}

/**
 * Practical daily decision layer.
 *
 * The original indicators are deliberately kept intact. This layer adds the
 * safeguards that make a signal usable in a daily routine: trend confirmation,
 * ATR-based volatility, liquidity confirmation, history sufficiency, and a
 * bounded decision score. It is not a promise of profit and returns WAIT when
 * the input is not reliable enough to act on.
 */
export function calculatePracticalDecision(
  priceData: PriceData[],
  indicators: Pick<SignalResult, "rsiValue" | "rsiSignal" | "macdSignal" | "bbSignal">,
  options: SignalCalculationOptions = {},
): Pick<SignalResult, "trendSignal" | "trendStrength" | "marketRegime" | "volatilityPercent" | "averageTrueRange" | "volumeRatio" | "dataQualityScore" | "dataQualityLabel" | "decisionScore" | "dailyDecision" | "riskLevel" | "positionSizePct" | "suggestedEntry" | "suggestedStop" | "suggestedTarget" | "rewardRiskRatio" | "actionPlan" | "reasons" | "validationSamples" | "historicalHitRate" | "contradictionPenalty" | "reliabilityScore" | "reliabilityLabel" | "reliabilityNote"> {
  const valid = priceData.filter((point) =>
    point.date instanceof Date && Number.isFinite(point.date.getTime()) &&
    Number.isFinite(point.close) && point.close > 0 &&
    Number.isFinite(point.high) && point.high >= point.close &&
    Number.isFinite(point.low) && point.low > 0 && point.low <= point.close &&
    Number.isFinite(point.volume) && point.volume >= 0,
  );
  const closes = valid.map((point) => point.close);
  const currentPrice = closes.at(-1) ?? 0;
  const expectedHistory = 60;
  const completenessScore = Math.min(100, (valid.length / expectedHistory) * 100);
  const volumeCoverage = valid.filter((point) => point.volume > 0).length / Math.max(1, expectedHistory);
  const sourceFactor = options.historySource === "stable-fallback" ? 0.7 : 1;
  const dataQualityScore = Math.round(Math.max(0, Math.min(100, (completenessScore * 0.7 + volumeCoverage * 100 * 0.3) * sourceFactor)));
  const dataQualityLabel: "Good" | "Watch" | "Insufficient" = dataQualityScore >= 90 ? "Good" : dataQualityScore >= 60 ? "Watch" : "Insufficient";

  if (valid.length < 30 || currentPrice <= 0) {
    return {
      trendSignal: "HOLD",
      trendStrength: 0,
      marketRegime: "Insufficient data",
      volatilityPercent: 0,
      averageTrueRange: 0,
      volumeRatio: 0,
      dataQualityScore,
      dataQualityLabel,
      decisionScore: 0,
      dailyDecision: "WAIT",
      riskLevel: "Avoid",
      positionSizePct: 0,
      suggestedEntry: null,
      suggestedStop: null,
      suggestedTarget: null,
      rewardRiskRatio: null,
      actionPlan: "Wait for at least 30 valid daily candles before acting on a technical signal.",
      reasons: ["History is too short for a dependable daily decision."],
      validationSamples: 0,
      historicalHitRate: null,
      contradictionPenalty: 0,
      reliabilityScore: 0,
      reliabilityLabel: "Not validated",
      reliabilityNote: "No reliable history is available for walk-forward validation.",
    };
  }

  const ema = (values: number[], period: number): number => {
    if (values.length < period) return values.at(-1) ?? 0;
    const multiplier = 2 / (period + 1);
    let value = values.slice(0, period).reduce((sum, item) => sum + item, 0) / period;
    for (const item of values.slice(period)) value = item * multiplier + value * (1 - multiplier);
    return value;
  };
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const previousEma20 = ema(closes.slice(0, -1), 20);
  const trendGapPercent = currentPrice > 0 ? ((ema20 - ema50) / currentPrice) * 100 : 0;
  const trendSlopePercent = currentPrice > 0 ? ((ema20 - previousEma20) / currentPrice) * 100 : 0;
  const trendStrength = Math.round(Math.min(100, Math.abs(trendGapPercent) * 18 + Math.abs(trendSlopePercent) * 45));
  const rawTrendSignal: "BUY" | "SELL" | "HOLD" = currentPrice > ema20 && ema20 > ema50 ? "BUY" : currentPrice < ema20 && ema20 < ema50 ? "SELL" : "HOLD";
  const trendSignal: "BUY" | "SELL" | "HOLD" = trendStrength >= 20 ? rawTrendSignal : "HOLD";
  const marketRegime: "Bullish trend" | "Bearish trend" | "Range-bound" | "Insufficient data" = trendSignal === "BUY" ? "Bullish trend" : trendSignal === "SELL" ? "Bearish trend" : "Range-bound";

  const trueRanges: number[] = [];
  for (let index = 0; index < valid.length; index += 1) {
    const point = valid[index];
    const previousClose = valid[index - 1]?.close ?? point.close;
    trueRanges.push(Math.max(point.high - point.low, Math.abs(point.high - previousClose), Math.abs(point.low - previousClose)));
  }
  const atrWindow = trueRanges.slice(-14);
  const averageTrueRange = atrWindow.reduce((sum, value) => sum + value, 0) / Math.max(1, atrWindow.length);
  const volatilityPercent = currentPrice > 0 ? Math.round((averageTrueRange / currentPrice) * 10000) / 100 : 0;
  const recentVolume = valid.at(-1)?.volume ?? 0;
  const averageVolume = valid.slice(-21, -1).reduce((sum, point) => sum + point.volume, 0) / Math.max(1, valid.slice(-21, -1).length);
  const volumeRatio = averageVolume > 0 ? Math.round((recentVolume / averageVolume) * 100) / 100 : 1;
  const fiveDayChange = closes.length >= 6 ? ((currentPrice - closes.at(-6)!) / closes.at(-6)!) * 100 : 0;

  const directionValue = (signal: "BUY" | "SELL" | "HOLD") => signal === "BUY" ? 1 : signal === "SELL" ? -1 : 0;
  const buyCount = [indicators.rsiSignal, indicators.macdSignal, indicators.bbSignal].filter((signal) => signal === "BUY").length;
  const sellCount = [indicators.rsiSignal, indicators.macdSignal, indicators.bbSignal].filter((signal) => signal === "SELL").length;
  const contradictionPenalty = buyCount > 0 && sellCount > 0 ? 18 : buyCount + sellCount === 1 ? 6 : 0;

  // Walk-forward validation: each signal is calculated only from candles available
  // before the forecast window, then scored against the next five closes.
  let validationWins = 0;
  let validationSamples = 0;
  if (options.includeValidation !== false) {
    const horizon = 5;
    for (let index = 35; index + horizon < closes.length; index += 1) {
      const training = closes.slice(0, index);
      const validationRsi = calculateRSI(training, 14);
      const validationMacd = calculateMACD(training);
      const validationBb = calculateBollingerBands(training, 20);
      const validationConsensus = calculateConsensusSignal(validationRsi.signal, validationMacd.signal, validationBb.signal);
      const predictedDirection = validationConsensus.includes("Buy") ? 1 : validationConsensus.includes("Sell") ? -1 : 0;
      if (predictedDirection === 0) continue;
      const forwardReturn = (closes[index + horizon] - closes[index - 1]) / closes[index - 1];
      validationSamples += 1;
      if ((predictedDirection > 0 && forwardReturn > 0) || (predictedDirection < 0 && forwardReturn < 0)) validationWins += 1;
    }
  }
  const historicalHitRate = validationSamples >= 5 ? Math.round((validationWins / validationSamples) * 100) : null;
  const validationComponent = historicalHitRate === null ? 35 : historicalHitRate;
  const rawScore =
    directionValue(indicators.rsiSignal) * 18 +
    directionValue(indicators.macdSignal) * 18 +
    directionValue(indicators.bbSignal) * 12 +
    directionValue(trendSignal) * 24 +
    (fiveDayChange >= 2 ? 10 : fiveDayChange <= -2 ? -10 : 0) +
    (volumeRatio >= 1.2 ? directionValue(trendSignal) * 8 : volumeRatio < 0.6 ? -directionValue(trendSignal) * 4 : 0) -
    (buyCount > sellCount ? contradictionPenalty : sellCount > buyCount ? -contradictionPenalty : 0);
  const decisionScore = Math.max(-100, Math.min(100, Math.round(rawScore * (dataQualityScore / 100))));
  const agreementScore = Math.round((Math.max(buyCount, sellCount) / 3) * 100);
  const fallbackCap = options.historySource === "stable-fallback" ? 49 : 100;
  const reliabilityScore = Math.min(fallbackCap, Math.max(0, Math.round(dataQualityScore * 0.45 + validationComponent * 0.35 + agreementScore * 0.2 - contradictionPenalty)));
  const reliabilityLabel: "Validated" | "Usable" | "Watch" | "Not validated" = reliabilityScore >= 75 && historicalHitRate !== null ? "Validated" : reliabilityScore >= 60 ? "Usable" : reliabilityScore >= 40 ? "Watch" : "Not validated";
  const reliabilityNote = historicalHitRate === null ? "Not enough independent walk-forward outcomes; treat this as a watch signal." : `${validationSamples} walk-forward samples produced a ${historicalHitRate}% directional hit rate; this is historical evidence, not a forecast guarantee.`;
  const reliableEnough = reliabilityScore >= 60 && historicalHitRate !== null && dataQualityScore >= 60 && contradictionPenalty < 18 && marketRegime !== "Range-bound";

  const riskLevel: "Low" | "Moderate" | "High" | "Avoid" = !reliableEnough ? "Avoid" : volatilityPercent >= 5 || volumeRatio < 0.45 ? "High" : volatilityPercent >= 3.5 || volumeRatio < 0.7 ? "Moderate" : "Low";
  const dailyDecision: "BUY" | "ACCUMULATE" | "HOLD" | "REDUCE" | "SELL" | "WAIT" = !reliableEnough ? "WAIT" : decisionScore >= 60 ? "BUY" : decisionScore >= 35 ? "ACCUMULATE" : decisionScore <= -60 ? "SELL" : decisionScore <= -35 ? "REDUCE" : "HOLD";
  const isBuyPlan = dailyDecision === "BUY" || dailyDecision === "ACCUMULATE";
  const isSellPlan = dailyDecision === "SELL" || dailyDecision === "REDUCE";
  const stopDistance = averageTrueRange * 1.5;
  const targetDistance = averageTrueRange * 3;
  const suggestedEntry = isBuyPlan ? Math.round(currentPrice * 100) / 100 : null;
  const suggestedStop = isBuyPlan ? Math.round(Math.max(0, currentPrice - stopDistance) * 100) / 100 : isSellPlan ? Math.round((currentPrice + stopDistance) * 100) / 100 : null;
  const suggestedTarget = isBuyPlan ? Math.round((currentPrice + targetDistance) * 100) / 100 : isSellPlan ? Math.round(Math.max(0, currentPrice - targetDistance) * 100) / 100 : null;
  const rewardRiskRatio = isBuyPlan || isSellPlan ? 2 : null;
  const basePosition = riskLevel === "Low" ? 10 : riskLevel === "Moderate" ? 5 : 2;
  const positionSizePct = isBuyPlan ? basePosition : 0;
  const actionPlan = dailyDecision === "BUY" ? "Enter only in small tranches; keep the ATR stop and do not chase a gap-up." : dailyDecision === "ACCUMULATE" ? "Accumulate gradually on confirmation or pullbacks; keep total exposure capped." : dailyDecision === "SELL" ? "Reduce or exit according to your plan; protect capital before seeking a re-entry." : dailyDecision === "REDUCE" ? "Trim exposure and review the thesis; avoid adding until trend and volume improve." : dailyDecision === "WAIT" ? "Do not open a new position until data quality improves." : "Hold and review at the next daily close; do not add without fresh confirmation.";
  const reasons = [
    `Trend: ${marketRegime.toLowerCase()} (${trendStrength}% strength).`,
    `Technical vote: RSI ${indicators.rsiSignal}, MACD ${indicators.macdSignal}, Bollinger Bands ${indicators.bbSignal}.`,
    `Risk: ${volatilityPercent.toFixed(2)}% ATR volatility with ${volumeRatio.toFixed(2)}x recent volume versus its 20-day average.`,
    `Reliability: ${reliabilityLabel.toLowerCase()} at ${reliabilityScore}% with ${validationSamples} walk-forward samples.`,
    ...(contradictionPenalty > 0 ? [`Conflict penalty: ${contradictionPenalty} points because indicators do not fully agree.`] : []),
  ];

  return {
    trendSignal,
    trendStrength,
    marketRegime,
    volatilityPercent,
    averageTrueRange: Math.round(averageTrueRange * 100) / 100,
    volumeRatio,
    dataQualityScore,
    dataQualityLabel,
    decisionScore,
    dailyDecision,
    riskLevel,
    positionSizePct,
    suggestedEntry,
    suggestedStop,
    suggestedTarget,
    rewardRiskRatio,
    actionPlan: reliableEnough ? actionPlan : "No new position: evidence is not reliable enough. Wait for stronger agreement, better data, and a confirmed trend.",
    reasons,
    validationSamples,
    historicalHitRate,
    contradictionPenalty,
    reliabilityScore,
    reliabilityLabel,
    reliabilityNote,
  };
}

/**
 * Calculate all signals for a given set of price data
 */
export function calculateAllSignals(priceData: PriceData[], options: SignalCalculationOptions = {}): SignalResult {
  if (priceData.length === 0) {
    return {
      rsiValue: 0,
      rsiSignal: "HOLD",
      macdValue: 0,
      macdSignalValue: 0,
      macdHistogram: 0,
      macdSignal: "HOLD",
      bbUpperBand: 0,
      bbMiddleBand: 0,
      bbLowerBand: 0,
      bbSignal: "HOLD",
      consensusSignal: "Hold",
      trendSignal: "HOLD",
      trendStrength: 0,
      marketRegime: "Insufficient data",
      volatilityPercent: 0,
      averageTrueRange: 0,
      volumeRatio: 0,
      dataQualityScore: 0,
      dataQualityLabel: "Insufficient",
      decisionScore: 0,
      dailyDecision: "WAIT",
      riskLevel: "Avoid",
      positionSizePct: 0,
      suggestedEntry: null,
      suggestedStop: null,
      suggestedTarget: null,
      rewardRiskRatio: null,
      actionPlan: "Wait for enough valid price and volume history before making a decision.",
      reasons: ["Insufficient price history for a reliable daily decision."],
      validationSamples: 0,
      historicalHitRate: null,
      contradictionPenalty: 0,
      reliabilityScore: 0,
      reliabilityLabel: "Not validated",
      reliabilityNote: "No reliable history is available for walk-forward validation.",
    };
  }

  // Extract closing prices
  const closePrices = priceData.map((p) => p.close);

  // Calculate each algorithm
  const rsi = calculateRSI(closePrices, 14);
  const macd = calculateMACD(closePrices);
  const bb = calculateBollingerBands(closePrices, 20);

  // Calculate consensus and the practical daily decision layer.
  const consensus = calculateConsensusSignal(rsi.signal, macd.signal, bb.signal);
  const practical = calculatePracticalDecision(priceData, {
    rsiValue: rsi.value,
    rsiSignal: rsi.signal,
    macdSignal: macd.signal,
    bbSignal: bb.signal,
  }, options);

  return {
    rsiValue: rsi.value,
    rsiSignal: rsi.signal,
    macdValue: macd.macdValue,
    macdSignalValue: macd.signalValue,
    macdHistogram: macd.histogram,
    macdSignal: macd.signal,
    bbUpperBand: bb.upperBand,
    bbMiddleBand: bb.middleBand,
    bbLowerBand: bb.lowerBand,
    bbSignal: bb.signal,
    consensusSignal: consensus,
    ...practical,
  };
}
