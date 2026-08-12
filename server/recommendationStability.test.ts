import { describe, expect, it } from "vitest";
import { calculateAllSignals } from "./algorithms";
import { generateStableMockPriceHistory } from "./mockData";
import { getRecommendationSnapshotExpiry, isRecommendationSnapshotFresh, RECOMMENDATION_SNAPSHOT_TTL_MS } from "@shared/recommendationSnapshot";

describe("stable recommendation fallback history", () => {
  it("returns identical candles for the same symbol and market day", () => {
    const first = generateStableMockPriceHistory("NABIL", 60, new Date("2026-08-12T09:00:00.000Z"));
    const second = generateStableMockPriceHistory("NABIL", 60, new Date("2026-08-12T15:00:00.000Z"));

    expect(first).toEqual(second);
  });

  it("returns identical signals for repeated calculations", () => {
    const firstSignals = calculateAllSignals(
      generateStableMockPriceHistory("NABIL", 60, new Date("2026-08-12T09:00:00.000Z")),
    );
    const secondSignals = calculateAllSignals(
      generateStableMockPriceHistory("NABIL", 60, new Date("2026-08-12T15:00:00.000Z")),
    );

    expect(secondSignals).toEqual(firstSignals);
  });

  it("keeps different symbols independently seeded", () => {
    const nabil = generateStableMockPriceHistory("NABIL", 60, new Date("2026-08-12T09:00:00.000Z"));
    const scb = generateStableMockPriceHistory("SCB", 60, new Date("2026-08-12T09:00:00.000Z"));

    expect(scb).not.toEqual(nabil);
  });

  it("keeps a recommendation snapshot fresh for a full 24 hours", () => {
    const generatedAt = new Date("2026-08-12T09:00:00.000Z");
    const expiresAt = getRecommendationSnapshotExpiry(generatedAt);

    expect(RECOMMENDATION_SNAPSHOT_TTL_MS).toBe(24 * 60 * 60 * 1000);
    expect(expiresAt.toISOString()).toBe("2026-08-13T09:00:00.000Z");
    expect(isRecommendationSnapshotFresh(expiresAt, new Date("2026-08-13T08:59:59.999Z"))).toBe(true);
    expect(isRecommendationSnapshotFresh(expiresAt, new Date("2026-08-13T09:00:00.000Z"))).toBe(false);
  });
});
