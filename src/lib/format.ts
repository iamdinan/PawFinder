/**
 * Small display helpers shared by pet cards, the detail view, and the user menu.
 */

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

/**
 * "today", "yesterday", "3 days ago", "2 weeks ago"...
 * Only call from Server Components (it depends on the current time).
 */
export function formatRelativeDate(date: Date | string): string {
  const days = Math.round(
    (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  if (Math.abs(days) < 7) return relativeFormatter.format(days, "day");
  if (Math.abs(days) < 30)
    return relativeFormatter.format(Math.round(days / 7), "week");
  if (Math.abs(days) < 365)
    return relativeFormatter.format(Math.round(days / 30), "month");
  return relativeFormatter.format(Math.round(days / 365), "year");
}
