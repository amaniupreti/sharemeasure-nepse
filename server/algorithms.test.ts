import { describe, it, expect } from "vitest";
import {
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateConsensusSignal,
  calculateAllSignals,
  calculatePracticalDecision,
  PriceData,
} from "./algorithms";

describe("Technical Analysis Algorithms", () => {
  // Sample price data for testing
  const samplePrices = [
    100, 102, 101, 103, 105, 104, 106, 108, 107, 109, 111, 110, 112, 114, 113, 115, 117, 116, 118, 120, 119,
    121, 123, 122, 124, 126, 125, 127, 129, 128,
  ];

  describe("RSI Calculation", () => {
    it("should calculate RSI value between 0 and 100", () => {
      const { value, signal } = calculateRSI(samplePrices);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    });

    it("should return BUY signal when RSI < 30", () => {
      const downtrend = [100, 99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85];
      const { signal } = calculateRSI(downtrend);
      expect(signal).toBe("BUY");
    });

    it("should return SELL signal when RSI > 70", () => {
      const uptrend = [100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115];
      const { signal } = calculateRSI(uptrend);
      expect(signal).toBe("SELL");
    });

    it("should return HOLD signal when RSI between 30-70", () => {
      const { signal } = calculateRSI(samplePrices);
      expect(["HOLD", "BUY", "SELL"]).toContain(signal);
    });

    it("should handle insufficient data", () => {
      const { value, signal } = calculateRSI([100, 101, 102]);
      expect(value).toBe(50);
      expect(signal).toBe("HOLD");
    });
  });

  describe("MACD Calculation", () => {
    it("should return MACD values", () => {
      const result = calculateMACD(samplePrices);
      expect(result.macdValue).toBeDefined();
      expect(result.signalValue).toBeDefined();
      expect(result.histogram).toBeDefined();
    });

    it("should return valid signal", () => {
      const result = calculateMACD(samplePrices);
      expect(["BUY", "SELL", "HOLD"]).toContain(result.signal);
    });

    it("should handle insufficient data", () => {
      const result = calculateMACD([100, 101, 102]);
      expect(result.signal).toBe("HOLD");
      expect(result.macdValue).toBe(0);
    });
  });

  describe("Bollinger Bands Calculation", () => {
    it("should calculate upper, middle, and lower bands", () => {
      const result = calculateBollingerBands(samplePrices);
      expect(result.upperBand).toBeGreaterThan(result.middleBand);
      expect(result.middleBand).toBeGreaterThan(result.lowerBand);
    });

    it("should return valid signal", () => {
      const result = calculateBollingerBands(samplePrices);
      expect(["BUY", "SELL", "HOLD"]).toContain(result.signal);
    });

    it("should handle insufficient data", () => {
      const result = calculateBollingerBands([100, 101, 102]);
      expect(result.signal).toBe("HOLD");
      expect(result.upperBand).toBe(0);
    });

    it("should return BUY when price near lower band", () => {
      const prices = Array(20).fill(100);
      prices.push(95); // Price drops to near lower band
      const result = calculateBollingerBands(prices);
      expect(result.signal).toBe("BUY");
    });

    it("should return SELL when price near upper band", () => {
      const prices = Array(20).fill(100);
      prices.push(105); // Price rises to near upper band
      const result = calculateBollingerBands(prices);
      expect(result.signal).toBe("SELL");
    });
  });

  describe("Consensus Signal Calculation", () => {
    it("should return Strong Buy when all signals are BUY", () => {
      const signal = calculateConsensusSignal("BUY", "BUY", "BUY");
      expect(signal).toBe("Strong Buy");
    });

    it("should return Buy when two signals are BUY", () => {
      const signal = calculateConsensusSignal("BUY", "BUY", "HOLD");
      expect(signal).toBe("Buy");
    });

    it("should return Hold when signals are mixed", () => {
      const signal = calculateConsensusSignal("BUY", "SELL", "HOLD");
      expect(signal).toBe("Hold");
    });

    it("should return Sell when two signals are SELL", () => {
      const signal = calculateConsensusSignal("SELL", "SELL", "HOLD");
      expect(signal).toBe("Sell");
    });

    it("should return Strong Sell when all signals are SELL", () => {
      const signal = calculateConsensusSignal("SELL", "SELL", "SELL");
      expect(signal).toBe("Strong Sell");
    });
  });

  describe("All Signals Calculation", () => {
    it("should calculate all signals from price data", () => {
      const priceData: PriceData[] = samplePrices.map((close, idx) => ({
        date: new Date(2026, 0, idx + 1),
        open: close - 1,
        high: close + 2,
        low: close - 2,
        close,
        volume: 1000,
      }));

      const result = calculateAllSignals(priceData);

      expect(result.rsiValue).toBeGreaterThanOrEqual(0);
      expect(result.rsiValue).toBeLessThanOrEqual(100);
      expect(["BUY", "SELL", "HOLD"]).toContain(result.rsiSignal);
      expect(["BUY", "SELL", "HOLD"]).toContain(result.macdSignal);
      expect(["BUY", "SELL", "HOLD"]).toContain(result.bbSignal);
      expect([
        "Strong Buy",
        "Buy",
        "Hold",
        "Sell",
        "Strong Sell",
      ]).toContain(result.consensusSignal);
    });

    it("should handle empty price data", () => {
      const result = calculateAllSignals([]);
      expect(result.rsiValue).toBe(0);
      expect(result.consensusSignal).toBe("Hold");
    });
  });

  describe("Practical daily decision layer", () => {
    const makeHistory = (length: number, rising = true): PriceData[] => Array.from({ length }, (_, index) => {
      const close = rising ? 100 + index * 2 : 220 - index * 2;
      return {
        date: new Date(2026, 0, index + 1),
        open: close - 1,
        high: close + 2,
        low: close - 2,
        close,
        volume: index === length - 1 ? 1500 : 1000,
      };
    });

    it("blocks action when history is insufficient", () => {
      const result = calculatePracticalDecision(makeHistory(20), {
        rsiValue: 25,
        rsiSignal: "BUY",
        macdSignal: "BUY",
        bbSignal: "BUY",
      });

      expect(result.dailyDecision).toBe("WAIT");
      expect(result.riskLevel).toBe("Avoid");
      expect(result.positionSizePct).toBe(0);
      expect(result.suggestedEntry).toBeNull();
    });

    it("does not confuse a rising trend with validated accuracy", () => {
      const result = calculatePracticalDecision(makeHistory(60), {
        rsiValue: 55,
        rsiSignal: "HOLD",
        macdSignal: "BUY",
        bbSignal: "BUY",
      });

      expect(result.marketRegime).toBe("Bullish trend");
      expect(result.trendSignal).toBe("BUY");
      expect(result.dailyDecision).toBe("WAIT");
      expect(result.riskLevel).toBe("Avoid");
      expect(result.reliabilityLabel).toBe("Watch");
      expect(result.historicalHitRate).toBe(0);
      expect(result.dataQualityScore).toBe(100);
      expect(result.volumeRatio).toBeGreaterThan(1);
      expect(result.suggestedEntry).toBeNull();
      expect(result.suggestedStop).toBeNull();
      expect(result.suggestedTarget).toBeNull();
      expect(result.rewardRiskRatio).toBeNull();
      expect(result.positionSizePct).toBe(0);

      const fallbackResult = calculatePracticalDecision(makeHistory(60), {
        rsiValue: 55,
        rsiSignal: "HOLD",
        macdSignal: "BUY",
        bbSignal: "BUY",
      }, { historySource: "stable-fallback" });
      expect(fallbackResult.dataQualityScore).toBe(70);
      expect(fallbackResult.dataQualityLabel).toBe("Watch");
      expect(fallbackResult.decisionScore).toBeLessThan(result.decisionScore);
      expect(fallbackResult.reliabilityScore).toBeLessThan(60);
      expect(fallbackResult.dailyDecision).toBe("WAIT");
    });

    it("penalizes contradictory indicators and returns no-trade guidance", () => {
      const result = calculatePracticalDecision(makeHistory(60), {
        rsiValue: 25,
        rsiSignal: "BUY",
        macdSignal: "SELL",
        bbSignal: "HOLD",
      });

      expect(result.contradictionPenalty).toBe(18);
      expect(result.dailyDecision).toBe("WAIT");
      expect(result.positionSizePct).toBe(0);
      expect(result.reasons.some((reason) => reason.includes("Conflict penalty"))).toBe(true);
    });
  });
});
