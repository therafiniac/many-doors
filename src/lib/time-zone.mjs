export const zoneCities = {
  UTC: 'UTC', 'Asia/Kolkata': 'Kolkata', 'Asia/Dubai': 'Dubai', 'Europe/London': 'London', 'Europe/Paris': 'Paris',
  'America/New_York': 'New York', 'America/Los_Angeles': 'Los Angeles', 'Asia/Singapore': 'Singapore',
  'Asia/Tokyo': 'Tokyo', 'Australia/Sydney': 'Sydney',
};
export const zoneDateOptions = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
const zoneWallFormatters = new Map();
export const zoneDisplayFormatters = new Map();
const hourMs = 3_600_000;
export function wallStamp(timestamp, tz) {
  if (!zoneWallFormatters.has(tz)) zoneWallFormatters.set(tz, new Intl.DateTimeFormat('en', { ...zoneDateOptions, timeZone: tz }));
  const parts = Object.fromEntries(zoneWallFormatters.get(tz).formatToParts(timestamp).map(part => [part.type, Number(part.value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
}
export function zoneCandidates(value, zone) {
  const stamp = Date.parse(value + ':00Z');
  if (!Number.isFinite(stamp)) return [];
  const offsets = new Set();
  // Sample either side of the date to capture both offsets at a clock change.
  for (let hours = -36; hours <= 36; hours += 6) {
    const probe = stamp + hours * hourMs;
    offsets.add(wallStamp(probe, zone) - probe);
  }
  return [...offsets].map(offset => stamp - offset).filter(epoch => wallStamp(epoch, zone) === stamp).sort((a, b) => a - b);
}
