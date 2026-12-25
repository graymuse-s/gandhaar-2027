/**
 * Gandhaar schedule data is loaded from a published Google Sheet.
 * Set VITE_SCHEDULE_CSV_URL in your .env file (see README.md).
 * Never put a Google service-account key or other secret in frontend code.
 */
export const FEST_NAME = "Gandhaar";
export const IS_TENTATIVE_DEFAULT = true;
export const eventHref = (id) => `/events/${id}`;

const REQUIRED_COLUMNS = [
    "Day Key", "Date", "Act", "Day Name", "Day Tagline", "Accent",
    "Event ID", "Category", "Event Name", "Start Time", "End Time", "Venue",
];

// Basic RFC-4180-style CSV parser (handles commas, quotes and line breaks in cells).
function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
            else if (ch === '"') quoted = false;
            else cell += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(cell); cell = ""; }
        else if (ch === '\n') { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
        else cell += ch;
    }
    if (cell.length || row.length) { row.push(cell.replace(/\r$/, "")); rows.push(row); }
    return rows;
}

const clean = (value) => String(value ?? "").trim();

function parseClock(value) {
    const v = clean(value);
    if (!v) return "";
    // Accept 24-hour HH:MM or spreadsheet time values such as 10:30 AM.
    const twelve = v.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (twelve) {
        let h = Number(twelve[1]) % 12;
        if (twelve[3].toUpperCase() === "PM") h += 12;
        return `${String(h).padStart(2, "0")}:${twelve[2]}`;
    }
    const twentyFour = v.match(/^(\d{1,2}):(\d{2})$/);
    if (twentyFour) return `${String(Number(twentyFour[1])).padStart(2, "0")}:${twentyFour[2]}`;
    throw new Error(`Invalid time "${v}". Use HH:MM (24-hour), e.g. 14:30.`);
}

export async function loadScheduleData() {
    const url = import.meta.env.VITE_SCHEDULE_CSV_URL;
    if (!url || url.includes("PASTE_YOUR")) {
        throw new Error("Google Sheets is not connected yet. Add VITE_SCHEDULE_CSV_URL to your .env file. See README.md for setup instructions.");
    }

    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`Google Sheets returned HTTP ${response.status}. Check that the sheet is published and the CSV URL is correct.`);
    const csv = await response.text();
    const rows = parseCSV(csv);
    if (rows.length < 2) throw new Error("The Google Sheet is empty. Add the header row and at least one event.");

    const headers = rows[0].map(clean);
    const missing = REQUIRED_COLUMNS.filter((name) => !headers.includes(name));
    if (missing.length) throw new Error(`Missing Google Sheet column(s): ${missing.join(", ")}. Use the supplied template without changing its header names.`);

    const records = rows.slice(1).filter((r) => r.some((v) => clean(v)));
    const objects = records.map((r) => Object.fromEntries(headers.map((h, i) => [h, clean(r[i])] )));
    const dayMap = new Map();
    const events = [];
    const ids = new Set();

    for (const record of objects) {
        const key = record["Day Key"];
        if (!key) continue;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(record.Date)) throw new Error(`Invalid date for day ${key}. Use YYYY-MM-DD, e.g. 2027-01-28.`);
        if (!dayMap.has(key)) dayMap.set(key, {
            key, date: record.Date, act: record.Act, name: record["Day Name"],
            line: record["Day Tagline"], accent: record.Accent || "#e4572e",
        });

        const id = record["Event ID"];
        if (!id) continue; // Allows a day row with no event yet.
        if (ids.has(id)) throw new Error(`Duplicate Event ID "${id}". Every event ID must be unique.`);
        ids.add(id);
        events.push({
            id, day: key, category: record.Category, title: record["Event Name"],
            start: parseClock(record["Start Time"]), end: parseClock(record["End Time"]), venue: record.Venue,
        });
    }

    const days = [...dayMap.values()].sort((a, b) => a.date.localeCompare(b.date));
    if (!days.length) throw new Error("No valid schedule days found. Check the Day Key and Date columns.");
    const dayKeys = new Set(days.map((d) => d.key));
    const invalidEvent = events.find((ev) => !dayKeys.has(ev.day));
    if (invalidEvent) throw new Error(`Event "${invalidEvent.title}" refers to unknown day key "${invalidEvent.day}".`);

    const categories = ["All", ...new Set(events.map((ev) => ev.category).filter(Boolean))];
    const first = objects[0] || {};
    return {
        FEST_NAME: first["Festival Name"] || FEST_NAME,
        IS_TENTATIVE: first.Tentative ? !["false", "no", "0", "final"].includes(first.Tentative.toLowerCase()) : IS_TENTATIVE_DEFAULT,
        DAYS: days,
        CATEGORIES: categories,
        EVENTS: events,
    };
}
