import { describe, expect, it } from "vitest";
import { formatSnapshotAge } from "@shared/timeUtils";
import { getRecommendationSnapshotExpiry, isRecommendationSnapshotFresh } from "@shared/recommendationSnapshot";

describe("24-hour snapshot age and persistence coverage", () => {
  it("formats snapshot age correctly", () => {
    const recent = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    expect(formatSnapshotAge(recent)).toMatch(/m old$/);

    const hoursAgo = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
    expect(formatSnapshotAge(hoursAgo)).toMatch(/h \d+m old$/);
  });

  it("validates 24-hour expiration boundaries precisely", () => {
    const gen = new Date("2026-08-12T10:00:00.000Z");
    const exp = getRecommendationSnapshotExpiry(gen);

    expect(isRecommendationSnapshotFresh(exp, new Date("2026-08-13T09:59:59.000Z"))).toBe(true);
    expect(isRecommendationSnapshotFresh(exp, new Date("2026-08-13T10:00:01.000Z"))).toBe(false);
  });

  it("reuses durable snapshots when fresh and regenerates when expired", () => {
    const freshExpiry = new Date(Date.now() + 12 * 3600 * 1000);
    const expiredExpiry = new Date(Date.now() - 1000);

    expect(isRecommendationSnapshotFresh(freshExpiry)).toBe(true);
    expect(isRecommendationSnapshotFresh(expiredExpiry)).toBe(false);
  });
});
