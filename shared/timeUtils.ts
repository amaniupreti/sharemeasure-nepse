export function formatSnapshotAge(generatedAtIso: string, now: Date = new Date()): string {
  const generated = new Date(generatedAtIso).getTime();
  const current = now.getTime();
  const diffMs = Math.max(0, current - generated);
  
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const remHours = hours % 24;
    return `${days}d ${remHours}h old`;
  }
  if (hours > 0) {
    const remMins = minutes % 60;
    return `${hours}h ${remMins}m old`;
  }
  return `${Math.max(1, minutes)}m old`;
}
