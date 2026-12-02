export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

export const NAVIGATION_ITEMS = [
  { label: "Overview", href: "/" },
  { label: "Monitoring", href: "/monitoring" },
  { label: "Analytics", href: "/analytics" },
  { label: "Reports", href: "/reports" },
  { label: "Cameras", href: "/cameras" },
] as const;
