import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getRecommendationSnapshot: vi.fn(),
  upsertRecommendationSnapshot: vi.fn(),
}));

vi.mock("./nepse", () => ({
  getNepseCompanies: vi.fn(() => {
    throw new Error("Recommendation rebuild should not run when a fresh durable snapshot exists");
  }),
  getTodaysPrices: vi.fn(() => {
    throw new Error("Recommendation rebuild should not run when a fresh durable snapshot exists");
  }),
}));

import { getRecommendationSnapshot, upsertRecommendationSnapshot } from "./db";
import { appRouter, recommendationResolver } from "./routers";

function createPublicContext(): TrpcContext {
  return {
    user: undefined,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("analysis.getRecommendations durable monthly snapshot", () => {
  beforeEach(() => {
    recommendationResolver.clearMemoryCache();
    vi.clearAllMocks();
  });

  it("returns the same persisted snapshot after a cache reset without rebuilding", async () => {
    const generatedAt = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const expiresAt = new Date(Date.now() + 29 * 24 * 60 * 60 * 1000);
    const recommendations = [
      { symbol: "NABIL", signal: "Hold", rsi: 51.2, macd: 0.42, rsiSignal: "HOLD", macdSignal: "HOLD", bbSignal: "HOLD" },
    ];

    vi.mocked(getRecommendationSnapshot).mockResolvedValue({
      id: 1,
      cacheKey: "recommendations-all-30d",
      generatedAt,
      expiresAt,
      dataSource: "stable-fallback",
      methodology: "RSI 14, MACD 12/26/9, and Bollinger Bands 20/2 consensus",
      recommendationsJson: JSON.stringify(recommendations),
      createdAt: generatedAt,
      updatedAt: generatedAt,
    });
    vi.mocked(upsertRecommendationSnapshot).mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createPublicContext());
    const first = await caller.analysis.getRecommendations();
    recommendationResolver.clearMemoryCache();
    const afterRestart = await caller.analysis.getRecommendations();

    expect(first.cached).toBe(true);
    expect(afterRestart.cached).toBe(true);
    expect(afterRestart.recommendations).toEqual(recommendations);
    expect(afterRestart.generatedAt).toBe(first.generatedAt);
    expect(afterRestart.nextRefreshAt).toBe(expiresAt.toISOString());
    expect(upsertRecommendationSnapshot).not.toHaveBeenCalled();
    expect(getRecommendationSnapshot).toHaveBeenCalledTimes(2);
  });
});
