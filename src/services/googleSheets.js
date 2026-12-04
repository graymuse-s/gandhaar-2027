import { FALLBACK_CHAPTERS } from '../assets/data/fallbackChapters';

const DEFAULT_FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=700&q=80';

// Bundled images from src/assets/images/events/
const eventImages = import.meta.glob('../assets/images/events/*.{png,jpg,jpeg,webp,svg}', {
    eager: true,
    import: 'default',
});

function resolveEventImage(rawPath, fallback = DEFAULT_FALLBACK_IMAGE) {
    if (!rawPath) return fallback;
    const trimmed = String(rawPath).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;

    // Extracts "sketching.png" whether the sheet has "/images/sketching.png" or "/src/assets/images/events/sketching.png"
    const fileName = trimmed.split('/').pop().toLowerCase();
    const matchedKey = Object.keys(eventImages).find((key) =>
        key.toLowerCase().endsWith(`/${fileName}`)
    );

    return matchedKey ? eventImages[matchedKey] : fallback;
}

// Simple CSV line splitter that respects quoted commas
function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

function csvToRows(csvText) {
    const lines = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    if (lines.length < 2) return [];
    const headers = parseCsvLine(lines[0]);

    return lines.slice(1).map((line) => {
        const values = parseCsvLine(line);
        return headers.reduce((obj, header, idx) => {
            obj[header] = values[idx] ?? '';
            return obj;
        }, {});
    });
}

export async function fetchChaptersFromSheet() {
    const sheetUrl = import.meta.env.VITE_EVENTS_SHEET_CSV_URL;

    if (!sheetUrl) {
        return { chapters: FALLBACK_CHAPTERS, source: 'fallback' };
    }

    try {
        const res = await fetch(sheetUrl);
        if (!res.ok) throw new Error(`Sheets HTTP ${res.status}`);

        const csvText = await res.text();
        const rows = csvToRows(csvText);

        if (!rows.length) {
            return { chapters: FALLBACK_CHAPTERS, source: 'fallback' };
        }

        // Group rows into the 4 chapters while preserving chapter metadata & order
        const chapterMap = new Map(
            FALLBACK_CHAPTERS.map((ch) => [ch.id, { ...ch, events: [] }])
        );

        rows.forEach((row, index) => {
            const chId = (row.chapter_id || 'day1').toLowerCase().trim();
            const targetChapter = chapterMap.get(chId);
            if (!targetChapter) return;

            targetChapter.events.push({
                id: row.id || String(index + 1).padStart(3, '0'),
                title: row.title || 'Untitled Event',
                category: row.category || 'General',
                date: row.date || 'TBA',
                time: row.time || 'TBA',
                venue: row.venue || 'Campus Venue',
                teamSize: row.teamSize || '1 Member',
                participation: row.participation || 'Open to All',
                image: resolveEventImage(row.image),
                logo: resolveEventImage(row.logo, ''),
            });
        });

        const populatedChapters = Array.from(chapterMap.values());
        const hasAnyEvents = populatedChapters.some((ch) => ch.events.length > 0);

        return {
            chapters: hasAnyEvents ? populatedChapters : FALLBACK_CHAPTERS,
            source: hasAnyEvents ? 'google-sheets' : 'fallback',
        };
    } catch (err) {
        console.warn('Google Sheets fetch failed, using fallback data:', err);
        return { chapters: FALLBACK_CHAPTERS, source: 'fallback' };
    }
}