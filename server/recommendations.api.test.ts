import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getRecommendationSnapshot: vi.fn(),
  upsertRecommendationSnapshot: vi.fn(),
}));

vi.mock("./nepse", () => ({
  getNepseCompanies: vi.fn(),
  getTodaysPrices: vi.fn(),
  getNepseDataStatus: vi.fn(() => ({
    source: "stable-fallback",
    liveQuotes: false,
    liveCompanyList: false,
    lastLiveSuccessAt: null,
    lastFallbackAt: new Date().toISOString(),
    lastFallbackReason: "test fallback",
    message: "Fallback data is active.",
  })),
}));

import { getRecommendationSnapshot, upsertRecommendationSnapshot } from "./db";
import { getNepseCompanies, getTodaysPrices, getNepseDataStatus } from "./nepse";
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
    vi.mocked(getNepseDataStatus).mockReturnValue({
      source: "stable-fallback",
      liveQuotes: false,
      liveCompanyList: false,
      lastLiveSuccessAt: null,
      lastFallbackAt: new Date().toISOString(),
      lastFallbackReason: "test fallback",
      message: "Fallback data is active.",
    });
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
    expect(getNepseCompanies).not.toHaveBeenCalled();
    expect(getTodaysPrices).not.toHaveBeenCalled();
  });

  it("reports fallback source status explicitly", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const status = await caller.stocks.getSourceStatus();
    expect(status.source).toBe("stable-fallback");
    expect(status.liveQuotes).toBe(false);
    expect(status.message).toContain("Fallback");
    expect(getNepseDataStatus).toHaveBeenCalled();
  });

  it("reports live source status with the last successful fetch", async () => {
    vi.mocked(getNepseDataStatus).mockReturnValue({
      source: "nepse-data-api",
      liveQuotes: true,
      liveCompanyList: true,
      lastLiveSuccessAt: "2026-09-11T08:02:17.347Z",
      lastFallbackAt: null,
      lastFallbackReason: null,
      message: "Live NEPSE company and quote data is available.",
    });
    const caller = appRouter.createCaller(createPublicContext());
    const status = await caller.stocks.getSourceStatus();
    expect(status.source).toBe("nepse-data-api");
    expect(status.liveQuotes).toBe(true);
    expect(status.lastLiveSuccessAt).toBe("2026-09-11T08:02:17.347Z");
    expect(status.lastFallbackAt).toBeNull();
  });

  it("refreshes through the API, persists confidence fields, and enforces cooldown", async () => {
    let durableSnapshot: any;
    vi.mocked(getRecommendationSnapshot).mockImplementation(async () => durableSnapshot);
    vi.mocked(upsertRecommendationSnapshot).mockImplementation(async (snapshot: any) => {
      durableSnapshot = { ...snapshot, id: 2, createdAt: snapshot.generatedAt, updatedAt: snapshot.generatedAt };
    });
    vi.mocked(getNepseCompanies).mockResolvedValue([
      { symbol: "NABIL", companyName: "Nabil Bank Limited", securityId: 1 },
    ]);
    vi.mocked(getTodaysPrices).mockResolvedValue([
      { symbol: "NABIL", lastTradedPrice: 165000, percentageChange: 1.25 },
    ]);

    const caller = appRouter.createCaller(createPublicContext());
    const refreshed = await caller.analysis.refreshRecommendations();

    expect(refreshed.cached).toBe(false);
    expect(refreshed.recommendations[0]).toMatchObject({
      symbol: "NABIL",
      confidenceScore: expect.any(Number),
      confidenceLabel: expect.any(String),
      alignedIndicators: expect.any(Number),
      reliabilityScore: expect.any(Number),
      reliabilityLabel: expect.any(String),
      validationSamples: expect.any(Number),
    });
    expect(upsertRecommendationSnapshot).toHaveBeenCalledWith(expect.objectContaining({
      cacheKey: "all-30d-reliability-v3",
      dataSource: "stable-fallback",
    }));

    await expect(caller.analysis.refreshRecommendations()).rejects.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
    expect(getNepseCompanies).toHaveBeenCalledTimes(1);
  });
});
