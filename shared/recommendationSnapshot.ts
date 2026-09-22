export const RECOMMENDATION_SNAPSHOT_KEY = "all-30d-reliability-v3";
export const RECOMMENDATION_SNAPSHOT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const RECOMMENDATION_SNAPSHOT_WINDOW_LABEL = "30 days";

export function getRecommendationSnapshotExpiry(generatedAt: Date): Date {
  return new Date(generatedAt.getTime() + RECOMMENDATION_SNAPSHOT_TTL_MS);
}

export function isRecommendationSnapshotFresh(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() > now.getTime();
}

export function getRecommendationSnapshotAgeDays(generatedAt: Date, now: Date = new Date()): number {
  const ageMs = Math.max(0, now.getTime() - generatedAt.getTime());
  return ageMs / (24 * 60 * 60 * 1000);
}

export function getRecommendationSnapshotFreshness(generatedAt: Date, now: Date = new Date()): "fresh" | "aging" | "old" {
  const ageDays = getRecommendationSnapshotAgeDays(generatedAt, now);
  if (ageDays >= 21) return "old";
  if (ageDays >= 7) return "aging";
  return "fresh";
}

export function getRecommendationSnapshotDaysRemaining(expiresAt: Date, now: Date = new Date()): number {
  const remainingMs = expiresAt.getTime() - now.getTime();
  return Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
}

export function getRecommendationSnapshotExpiryRisk(expiresAt: Date, now: Date = new Date()): "normal" | "attention" | "urgent" | "expired" {
  const daysRemaining = getRecommendationSnapshotDaysRemaining(expiresAt, now);
  if (daysRemaining <= 0) return "expired";
  if (daysRemaining <= 3) return "urgent";
  if (daysRemaining <= 7) return "attention";
  return "normal";
}
