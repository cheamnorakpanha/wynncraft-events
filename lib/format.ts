/** 65000 -> "1:05", 3665000 -> "1:01:05" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

/** "MEDIUM" -> "Medium" */
export function formatLabel(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase();
}
