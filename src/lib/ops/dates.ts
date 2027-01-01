// Day boundaries for the operations room. The business runs on Dubai time
// (UTC+4, no daylight saving), so "today" and "yesterday" follow it.
const ZONE = process.env.TRENDS_TIMEZONE?.trim() || "Asia/Dubai";
const OFFSET = "+04:00";

export function dayInZone(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return d.toLocaleDateString("en-CA", { timeZone: ZONE });
}

export function dayStart(day: string): string {
  return `${day}T00:00:00${OFFSET}`;
}
