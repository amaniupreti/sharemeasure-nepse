import { describe, expect, it } from "vitest";
import { formatSnapshotAge } from "@shared/timeUtils";
import { getRecommendationSnapshotExpiry, isRecommendationSnapshotFresh } from "@shared/recommendationSnapshot";
import { createRecommendationSnapshotResolver, type PersistedRecommendationSnapshot } from "./recommendationSnapshotStore";

describe("30-day snapshot age and persistence coverage", () => {
  it("formats snapshot age correctly", () => {
    const recent = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    expect(formatSnapshotAge(recent)).toMatch(/m old$/);

    const hoursAgo = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
    expect(formatSnapshotAge(hoursAgo)).toMatch(/h \d+m old$/);
  });

  it("validates 30-day expiration boundaries precisely", () => {
    const gen = new Date("2026-08-12T10:00:00.000Z");
    const exp = getRecommendationSnapshotExpiry(gen);

    expect(isRecommendationSnapshotFresh(exp, new Date("2026-09-11T09:59:59.000Z"))).toBe(true);
    expect(isRecommendationSnapshotFresh(exp, new Date("2026-09-11T10:00:01.000Z"))).toBe(false);
  });

  it("reuses durable snapshots when fresh and regenerates when expired", () => {
    const freshExpiry = new Date(Date.now() + 12 * 3600 * 1000);
    const expiredExpiry = new Date(Date.now() - 1000);

    expect(isRecommendationSnapshotFresh(freshExpiry)).toBe(true);
    expect(isRecommendationSnapshotFresh(expiredExpiry)).toBe(false);
  });

  it("reuses the persisted monthly snapshot after an in-memory cache reset", async () => {
    const now = new Date("2026-08-13T10:00:00.000Z");
    const cache = new Map<string, any>();
    let persisted: PersistedRecommendationSnapshot | undefined;
    let builds = 0;

    const createResolver = () => createRecommendationSnapshotResolver({
      cache,
      now: () => now,
      read: async () => persisted,
      write: async (snapshot) => {
        persisted = snapshot;
      },
      build: async () => {
        builds += 1;
        return {
          recommendations: [{ symbol: "NABIL", signal: "Hold" }],
          dataSource: "stable-fallback" as const,
          methodology: "test methodology",
        };
      },
    });

    const first = await createResolver().get();
    expect(first.cached).toBe(false);
    expect(builds).toBe(1);
    expect(persisted?.expiresAt.toISOString()).toBe("2026-09-12T10:00:00.000Z");

    cache.clear();
    const afterRestart = await createResolver().get();
    expect(afterRestart.cached).toBe(true);
    expect(afterRestart.recommendations).toEqual(first.recommendations);
    expect(afterRestart.generatedAt).toBe(first.generatedAt);
    expect(builds).toBe(1);
  });
});
