import {
  getRecommendationSnapshotExpiry,
  isRecommendationSnapshotFresh,
  RECOMMENDATION_SNAPSHOT_KEY,
  RECOMMENDATION_SNAPSHOT_WINDOW_LABEL,
} from "@shared/recommendationSnapshot";

type SnapshotSource = "nepse-data-api" | "stable-fallback";

export type PersistedRecommendationSnapshot = {
  generatedAt: Date;
  expiresAt: Date;
  dataSource: string;
  methodology: string;
  recommendationsJson: string;
};

type BuiltRecommendationSnapshot = {
  recommendations: any[];
  dataSource: SnapshotSource;
  methodology: string;
};

type RecommendationSnapshotResponse = {
  recommendations: any[];
  generatedAt: string;
  nextRefreshAt: string;
  dataSource: SnapshotSource;
  cached: boolean;
  methodology: string;
  stabilityWindow: string;
};

type CacheEntry = RecommendationSnapshotResponse & { expiresAt: number };

type ResolverDependencies = {
  read: () => Promise<PersistedRecommendationSnapshot | undefined>;
  write: (snapshot: {
    cacheKey: string;
    generatedAt: Date;
    expiresAt: Date;
    dataSource: SnapshotSource;
    methodology: string;
    recommendationsJson: string;
  }) => Promise<void>;
  build: (generatedAt: Date) => Promise<BuiltRecommendationSnapshot>;
  cache?: Map<string, CacheEntry>;
  now?: () => Date;
  onPersistError?: (error: unknown) => void;
  refreshCooldownMs?: number;
};

export class RecommendationRefreshRateLimitError extends Error {
  constructor(public readonly retryAfterMs: number) {
    super("Recommendation refresh is temporarily rate limited");
    this.name = "RecommendationRefreshRateLimitError";
  }
}

export function createRecommendationSnapshotResolver(deps: ResolverDependencies) {
  const cache = deps.cache ?? new Map<string, CacheEntry>();
  const now = deps.now ?? (() => new Date());
  const refreshCooldownMs = deps.refreshCooldownMs ?? 15 * 60 * 1000;

  async function get(forceRefresh = false): Promise<RecommendationSnapshotResponse> {
    const current = now();
    const cached = cache.get(RECOMMENDATION_SNAPSHOT_KEY);
    if (!forceRefresh && cached && cached.expiresAt > current.getTime()) {
      return { ...cached, cached: true };
    }

    if (!forceRefresh) {
      const durableSnapshot = await deps.read();
      if (durableSnapshot && isRecommendationSnapshotFresh(durableSnapshot.expiresAt, current)) {
        try {
          const snapshot: RecommendationSnapshotResponse = {
            recommendations: JSON.parse(durableSnapshot.recommendationsJson),
            generatedAt: durableSnapshot.generatedAt.toISOString(),
            nextRefreshAt: durableSnapshot.expiresAt.toISOString(),
            dataSource: durableSnapshot.dataSource as SnapshotSource,
            cached: true,
            methodology: durableSnapshot.methodology,
            stabilityWindow: RECOMMENDATION_SNAPSHOT_WINDOW_LABEL,
          };
          cache.set(RECOMMENDATION_SNAPSHOT_KEY, { ...snapshot, expiresAt: durableSnapshot.expiresAt.getTime() });
          return snapshot;
        } catch (error) {
          deps.onPersistError?.(error);
        }
      }
    }

    const generatedAt = current;
    const expiresAt = getRecommendationSnapshotExpiry(generatedAt);
    const built = await deps.build(generatedAt);
    const result: RecommendationSnapshotResponse = {
      recommendations: built.recommendations,
      generatedAt: generatedAt.toISOString(),
      nextRefreshAt: expiresAt.toISOString(),
      dataSource: built.dataSource,
      cached: false,
      methodology: built.methodology,
      stabilityWindow: RECOMMENDATION_SNAPSHOT_WINDOW_LABEL,
    };
    cache.set(RECOMMENDATION_SNAPSHOT_KEY, { ...result, expiresAt: expiresAt.getTime() });

    try {
      await deps.write({
        cacheKey: RECOMMENDATION_SNAPSHOT_KEY,
        generatedAt,
        expiresAt,
        dataSource: built.dataSource,
        methodology: built.methodology,
        recommendationsJson: JSON.stringify(built.recommendations),
      });
    } catch (error) {
      deps.onPersistError?.(error);
    }
    return result;
  }

  return {
    clearMemoryCache() {
      cache.clear();
    },
    get() {
      return get(false);
    },
    async refresh() {
      const current = now();
      const durableSnapshot = await deps.read();
      const lastGeneratedAt = durableSnapshot?.generatedAt.getTime();
      if (lastGeneratedAt && current.getTime() - lastGeneratedAt < refreshCooldownMs) {
        throw new RecommendationRefreshRateLimitError(refreshCooldownMs - (current.getTime() - lastGeneratedAt));
      }
      cache.delete(RECOMMENDATION_SNAPSHOT_KEY);
      return get(true);
    },
  };
}
