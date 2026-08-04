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
 * Calculate all signals for a given set of price data
 */
export function calculateAllSignals(priceData: PriceData[]): SignalResult {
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
    };
  }

  // Extract closing prices
  const closePrices = priceData.map((p) => p.close);

  // Calculate each algorithm
  const rsi = calculateRSI(closePrices, 14);
  const macd = calculateMACD(closePrices);
  const bb = calculateBollingerBands(closePrices, 20);

  // Calculate consensus
  const consensus = calculateConsensusSignal(rsi.signal, macd.signal, bb.signal);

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
  };
}
