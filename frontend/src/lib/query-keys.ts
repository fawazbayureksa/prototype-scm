export const QUERY_KEYS = {
  health: ["health"] as const,
  cameras: ["cameras"] as const,
  monitoring: {
    all: ["monitoring"] as const,
    status: ["monitoring", "status"] as const,
    statistics: ["monitoring", "statistics"] as const,
    events: (limit?: number) =>
      limit !== undefined
        ? (["monitoring", "events", limit] as const)
        : (["monitoring", "events"] as const),
  },
} as const;
