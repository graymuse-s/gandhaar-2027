/** All fest times are IST, wherever the visitor's device is. */
export const toInstant = (date, clock) => (clock ? Date.parse(`${date}T${clock}:00+05:30`) : null);

export const todayIST = (now) => new Date(now + 330 * 60000).toISOString().slice(0, 10);

export function format12h(clock) {
    const [h, m] = clock.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function statusOf(event, date, now) {
    const start = toInstant(date, event.start);
    const end = toInstant(date, event.end);
    if (start === null || end === null) return "tba";
    if (now >= end) return "over";
    if (now >= start) return "live";
    return "upcoming";
}

/** Testing helper: add ?now=2027-01-28T10:15 to the URL (dev server only). */
export function readNow() {
    if (import.meta.env?.DEV) {
        const fake = new URLSearchParams(window.location.search).get("now");
        const ms = fake ? Date.parse(`${fake}:00+05:30`) : NaN;
        if (!Number.isNaN(ms)) return ms;
    }
    return Date.now();
}
