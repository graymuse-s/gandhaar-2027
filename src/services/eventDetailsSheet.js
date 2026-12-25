import { csvToRows, resolveEventImage } from './googlesheets';

export function normalizeEventId(id) {
    const raw = String(id ?? '').trim();
    return /^\d+$/.test(raw) ? String(Number(raw)) : raw.toLowerCase();
}

export const stripLabel = (text = '') => {
    const str = String(text).trim();
    return str.includes(':') ? str.split(':').slice(1).join(':').trim() : str;
};

// Case-insensitive column reader so "Event Code", "eventCode", or "event_code" all work
function pickField(row, ...keys) {
    if (!row) return '';
    const map = {};
    Object.keys(row).forEach((k) => {
        map[k.toLowerCase().replace(/[^a-z0-9]/g, '')] = row[k];
    });
    for (const key of keys) {
        const val = map[key.toLowerCase().replace(/[^a-z0-9]/g, '')];
        if (val !== undefined && String(val).trim() !== '') {
            return String(val).trim();
        }
    }
    return '';
}

// Parses both "1. Heading: subpoint | 2. Heading: subpoint" and multi-line "- bullet" formats
export function parseRules(rulesText = '') {
    const chunks = String(rulesText)
        .split(/\||\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    const sections = [];
    let current = null;

    chunks.forEach((chunk) => {
        // Matches "1. Registration: Final, no alterations."
        const inlineMatch = chunk.match(/^\d+\.\s*([^:]+):\s*(.+)$/);
        if (inlineMatch) {
            if (current && current.items.length) sections.push(current);
            const heading = inlineMatch[1].trim();
            const body = inlineMatch[2].trim();
            const items = body
                .split(/\s*;\s*/)
                .map((s) => s.trim())
                .filter(Boolean);
            sections.push({ title: heading, items });
            current = null;
            return;
        }

        // Matches standalone numbered heading "1. Registration & Eligibility"
        if (/^\d+\.\s+/.test(chunk) && !chunk.startsWith('-')) {
            if (current && current.items.length) sections.push(current);
            current = {
                title: chunk.replace(/^\d+\.\s+/, '').replace(/:$/, '').trim(),
                items: [],
            };
            return;
        }

        // Bullet/sub-point line
        const cleaned = chunk.replace(/^[-•*]\s+/, '').trim();
        if (!cleaned) return;
        if (!current) current = { title: 'General Guidelines', items: [] };
        current.items.push(cleaned);
    });

    if (current && current.items.length) sections.push(current);
    return sections;
}

function buildGenericFallback(ev = null, eventId = '') {
    return {
        id: String(ev?.id || eventId || 'TBA'),
        eventCode: ev?.category || 'GANDHAAR FEATURED EVENT',
        title: ev?.title || 'Event Title To Be Declared',
        tagline: 'LIGHTS. CAMERA. ACTION!',
        description:
            'Official event synopsis will be announced soon. Please check back closer to the screening date for full details.',
        venue: ev?.venue || 'Venue To Be Declared',
        day: ev?.day || 'Day TBA',
        date: ev?.date || 'Date TBA',
        time: ev?.time || 'Time TBA',
        participation: ev?.participation || 'To Be Declared',
        teamSize: ev?.teamSize || 'TBA',
        coordinators: '',
        rules: '1. Registration & Eligibility: Official guidelines to be declared soon. | 2. Decorum: Valid college ID is mandatory; judges’ decision will be final.',
        registerLink: ev?.registerLink || '',
        image: ev?.image || '',
    };
}

function normalizeDetailRow(row, fallbackEvent = null) {
    return {
        id: pickField(row, 'ID', 'id') || fallbackEvent?.id || '',
        eventCode: pickField(row, 'Event Code', 'eventCode', 'category') || fallbackEvent?.category || 'GANDHAAR 2027',
        title: pickField(row, 'Title', 'title') || fallbackEvent?.title || 'Event Title To Be Declared',
        tagline: pickField(row, 'Tagline', 'tagline') || 'LIGHTS. CAMERA. ACTION!',
        description:
            pickField(row, 'Description', 'description') ||
            'Official event synopsis will be announced soon.',
        venue: pickField(row, 'Venue', 'venue') || fallbackEvent?.venue || 'Venue To Be Declared',
        day: pickField(row, 'Day', 'day') || fallbackEvent?.day || 'Day TBA',
        date: pickField(row, 'Date', 'date') || fallbackEvent?.date || 'Date TBA',
        time: pickField(row, 'Time', 'time') || fallbackEvent?.time || 'Time TBA',
        participation:
            pickField(row, 'Participation', 'participation', 'perClass') ||
            fallbackEvent?.participation ||
            'To Be Declared',
        teamSize:
            pickField(row, 'Team Size', 'teamSize', 'teams') ||
            fallbackEvent?.teamSize ||
            'TBA',
        coordinators: pickField(row, 'Coordinators', 'coordinators') || '',
        rules:
            pickField(row, 'Rules', 'rules') ||
            '1. General Guidelines: Official regulations to be declared soon.',
        registerLink: pickField(row, 'Register Link', 'registerLink', 'register_url') || '',
        image: resolveEventImage(pickField(row, 'Image', 'image', 'hero_image'), fallbackEvent?.image || ''),
    };
}

export async function fetchEventDetailById(eventId, basicEvent = null) {
    const key = normalizeEventId(eventId);
    const sheetUrl = import.meta.env.VITE_EVENT_DETAILS_SHEET_CSV_URL;

    if (!sheetUrl) {
        return buildGenericFallback(basicEvent, eventId);
    }

    try {
        const res = await fetch(sheetUrl);
        if (!res.ok) throw new Error(`Details Sheet HTTP ${res.status}`);

        const csvText = await res.text();
        const rows = csvToRows(csvText);
        const match = rows.find((r) => normalizeEventId(pickField(r, 'ID', 'id')) === key);

        if (!match) {
            return buildGenericFallback(basicEvent, eventId);
        }

        return normalizeDetailRow(match, basicEvent);
    } catch (err) {
        console.warn('Event details sheet fetch failed, using generic fallback:', err);
        return buildGenericFallback(basicEvent, eventId);
    }
}