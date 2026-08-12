export const RECOMMENDATION_SNAPSHOT_KEY = "all-24h";
export const RECOMMENDATION_SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;

export function getRecommendationSnapshotExpiry(generatedAt: Date): Date {
  return new Date(generatedAt.getTime() + RECOMMENDATION_SNAPSHOT_TTL_MS);
}

export function isRecommendationSnapshotFresh(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() > now.getTime();
}
