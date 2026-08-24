import { describe, expect, it } from "vitest";
import { calculateRecommendationConfidence } from "@shared/recommendationConfidence";
import {
  getRecommendationSnapshotDaysRemaining,
  getRecommendationSnapshotExpiryRisk,
} from "@shared/recommendationSnapshot";
import {
  createRecommendationSnapshotResolver,
  RecommendationRefreshRateLimitError,
} from "./recommendationSnapshotStore";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("recommendation confidence", () => {
  it("reports high confidence when all indicators agree", () => {
    const result = calculateRecommendationConfidence(["BUY", "BUY", "BUY"]);
    expect(result).toMatchObject({ score: 100, label: "High", alignedIndicators: 3, direction: "bullish" });
  });

  it("reports moderate confidence for two-of-three agreement", () => {
    const result = calculateRecommendationConfidence(["SELL", "SELL", "HOLD"]);
    expect(result).toMatchObject({ score: 67, label: "Moderate", alignedIndicators: 2, direction: "bearish" });
  });

  it("reports low confidence when all indicators disagree", () => {
    const result = calculateRecommendationConfidence(["BUY", "SELL", "HOLD"]);
    expect(result).toMatchObject({ score: 33, label: "Low", alignedIndicators: 1, direction: "bullish" });
  });
});

describe("recommendation expiry risk", () => {
  const now = new Date("2026-08-24T10:00:00.000Z");

  it("classifies the monthly refresh window", () => {
    expect(getRecommendationSnapshotExpiryRisk(new Date(now.getTime() + 10 * DAY_MS), now)).toBe("normal");
    expect(getRecommendationSnapshotExpiryRisk(new Date(now.getTime() + 5 * DAY_MS), now)).toBe("attention");
    expect(getRecommendationSnapshotExpiryRisk(new Date(now.getTime() + 2 * DAY_MS), now)).toBe("urgent");
    expect(getRecommendationSnapshotExpiryRisk(new Date(now.getTime() - 1), now)).toBe("expired");
    expect(getRecommendationSnapshotDaysRemaining(new Date(now.getTime() + 2 * DAY_MS + 1), now)).toBe(3);
  });
});

describe("manual recommendation refresh", () => {
  it("refreshes once and blocks an immediate second refresh", async () => {
    const now = new Date("2026-08-24T10:00:00.000Z");
    let persisted: any;
    let builds = 0;
    const resolver = createRecommendationSnapshotResolver({
      now: () => now,
      read: async () => persisted,
      write: async (snapshot) => { persisted = snapshot; },
      build: async () => {
        builds += 1;
        return {
          recommendations: [{ symbol: "NABIL", signal: "Hold", confidenceScore: 100 }],
          dataSource: "stable-fallback" as const,
          methodology: "test methodology",
        };
      },
    });

    await resolver.refresh();
    await expect(resolver.refresh()).rejects.toBeInstanceOf(RecommendationRefreshRateLimitError);
    expect(builds).toBe(1);
  });
});
