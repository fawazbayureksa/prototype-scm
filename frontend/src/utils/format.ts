export function formatTimeShort(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatConfidence(confidence: number | null | undefined): string | null {
  if (typeof confidence !== "number") return null;
  return `${Math.round(confidence * 100)}%`;
}
