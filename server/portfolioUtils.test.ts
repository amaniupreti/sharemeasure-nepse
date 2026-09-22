import { describe, expect, it } from "vitest";
import { getHoldingStatus, getPortfolioRecommendation } from "./portfolioUtils";

describe("portfolio recommendation helpers", () => {
  it("prioritizes a reached target over the technical signal", () => {
    expect(getHoldingStatus("Buy", 12000, 11500, null)).toBe("Target reached");
  });

  it("flags a stop-loss before returning a sell review", () => {
    expect(getHoldingStatus("Hold", 9000, null, 9500)).toBe("Stop-loss triggered");
  });

  it("returns Strong Buy when every holding is bullish", () => {
    expect(getPortfolioRecommendation(["Buy", "Strong Buy"])).toBe("Strong Buy");
  });

  it("returns Sell when sell signals form a clear majority", () => {
    expect(getPortfolioRecommendation(["Sell", "Strong Sell", "Hold"])).toBe("Sell");
  });

  it("returns Hold for a balanced signal set", () => {
    expect(getPortfolioRecommendation(["Buy", "Sell", "Hold"])).toBe("Hold");
  });
});
