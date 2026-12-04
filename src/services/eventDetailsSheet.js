// Shared CSV parser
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

// Normalizes "1" and "001" so IDs from EventsPage always match detail rows
export function normalizeEventId(id) {
    const raw = String(id ?? '').trim();
    return /^\d+$/.test(raw) ? String(Number(raw)) : raw.toLowerCase();
}

export const stripLabel = (text = '') => {
    const str = String(text).trim();
    return str.includes(':') ? str.split(':').slice(1).join(':').trim() : str;
};

export function parseRules(rulesText = '') {
    const lines = String(rulesText)
        .split(/\||\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    const sections = [];
    let currentSection = { title: 'General Regulations', items: [] };

    lines.forEach((line) => {
        if (/^\d+\.\s+/.test(line) && !line.startsWith('-')) {
            if (currentSection.items.length) sections.push(currentSection);
            currentSection = {
                title: line.replace(/^\d+\.\s+/, ''),
                items: [],
            };
        } else {
            currentSection.items.push(line.replace(/^[-•*]\s+/, ''));
        }
    });

    if (currentSection.items.length) sections.push(currentSection);
    return sections;
}

const FALLBACK_DETAILS = {
    '1': {
        id: '001',
        eventCode: 'ANTAKSHARI PREMIERE LEAGUE',
        title: 'DEPARTMENT ANTAKSHARI',
        tagline: 'LIGHTS. CAMERA. MUSIC!',
        quote: '"Rules are good. Rules help control the fun" - Monica Geller.',
        description:
            'Get ready to step into a world where melodies meet madness! Department Antakshari brings you a fun-filled musical showdown in a high-energy finale.',
        venue: 'Main Building Quadrangle',
        day: 'Sunday',
        date: '15 February 2026',
        time: '12:00 PM - 2:00 PM',
        perClass: 'Dept Wise',
        teams: '6 members',
        coordinators:
            'Jui Khambe - 8379008...\nSaniya Patel - 724908...\nSakshi Shinde - 9518...',
        rules:
            '1. Registration & Eligibility | - Upon completion of registration, it is considered final and no alterations will be accommodated. | - Previously in Department Antakshari teams were formed department-wise. This year, the format has been revised. | 2. Team Formation (Important) | - Teams will NOT be formed department-wise. | - Team formation will be done ON THE SPOT by the event coordinators through a random draw system. | - Names of all registered participants will be included in the draw. | - Teams will be formed by randomly drawing names until each team has 6 members. | - Each team will consist of a mix of students and faculty.',
        registerLink: '',
    },
};

export async function fetchEventDetailById(eventId, basicEvent = null) {
    const key = normalizeEventId(eventId);
    const sheetUrl = import.meta.env.VITE_EVENT_DETAILS_SHEET_CSV_URL;

    if (!sheetUrl) {
        if (FALLBACK_DETAILS[key]) return FALLBACK_DETAILS[key];
        return buildFromBasicEvent(basicEvent);
    }

    try {
        const res = await fetch(sheetUrl);
        if (!res.ok) throw new Error(`Details Sheet HTTP ${res.status}`);

        const csvText = await res.text();
        const rows = csvToRows(csvText);
        const match = rows.find((r) => normalizeEventId(r.id) === key);

        if (match) return match;
        return FALLBACK_DETAILS[key] || buildFromBasicEvent(basicEvent);
    } catch (err) {
        console.warn('Event details sheet fetch failed, using fallback:', err);
        return FALLBACK_DETAILS[key] || buildFromBasicEvent(basicEvent);
    }
}

function buildFromBasicEvent(ev) {
    if (!ev) return null;
    return {
        id: ev.id,
        eventCode: ev.category || 'FEATURED SCREENING',
        title: ev.title || 'EVENT BROADCAST',
        tagline: 'LIGHTS. CAMERA. ACTION!',
        quote: '"Rules are good. Rules help control the fun" - Monica Geller.',
        description: `Step into the spotlight for ${ev.title}. Check the schedule, team requirements, and program regulations below before securing your pass.`,
        venue: ev.venue || 'Campus Venue',
        day: ev.day || 'Festival Day',
        date: ev.date || 'TBA',
        time: ev.time || 'TBA',
        perClass: ev.participation || 'Open to All',
        teams: ev.teamSize || '1 Member',
        coordinators: 'Event Committee • Details updating soon',
        rules:
            '1. General Regulations | - Participants must report at the venue 15 minutes prior to the scheduled time. | - Valid college ID card is mandatory for entry and participation.',
        registerLink: ev.registerLink || '',
    };
}