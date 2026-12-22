const london = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function civilDate(now = new Date()) {
  const fields = Object.fromEntries(
    london.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return [fields.year, fields.month, fields.day].join("-");
}
// London midnight falls at 23:00 UTC during BST and 00:00 UTC during GMT.
// Test the target date, since the offset can change during the current day.
export function untilMidnight(now = new Date()) {
  const today = civilDate(now);
  const utc = Date.parse(today + "T00:00:00Z");
  const summer = utc + 23 * 3600000;
  const next =
    civilDate(new Date(summer)) === today ? summer + 3600000 : summer;
  return next - now.getTime();
}

export function activePacks(packs, date, preview) {
  const selected = packs.filter((pack) => {
    if (preview) return pack.id === preview;
    return pack.windows.some(([start, end = start]) => {
      const today = start.length === 5 ? date.slice(5) : date;
      return start <= end
        ? today >= start && today <= end
        : today >= start || today <= end;
    });
  });
  return selected.sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.id.localeCompare(b.id),
  );
}
export const passportKey = "little-world.passport.v1";
export function readPassport(storage) {
  try {
    const data = JSON.parse(storage.getItem(passportKey));
    if (
      data?.version === 1 &&
      data.events &&
      typeof data.events === "object" &&
      !Array.isArray(data.events)
    )
      return data.events;
  } catch {
    /* Private browsing or a damaged save. */
  }
  return {};
}
export function savePassport(storage, events) {
  storage.setItem(passportKey, JSON.stringify({ version: 1, events }));
}
