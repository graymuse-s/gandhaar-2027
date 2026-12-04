import React, { useState, useEffect, useMemo } from 'react';
import { fetchChaptersFromSheet } from '../../services/googleSheets';
import { FALLBACK_CHAPTERS } from '../../assets/data/fallbackChapters';
import FilmstripRow from './FilmstripRow';
import EventDetailPage from './EventDetailPage';

export default function EventsPage({ onLoadingChange }) {
    const [chapters, setChapters] = useState(FALLBACK_CHAPTERS);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        onLoadingChange?.(loading);
    }, [loading, onLoadingChange]);

    useEffect(() => {
        let active = true;
        setLoading(true);

        fetchChaptersFromSheet().then(({ chapters: loaded }) => {
            if (active) {
                setChapters(loaded);
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, []);

    const visibleChapters = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return chapters
            .filter((ch) => selectedDay === 'all' || ch.id === selectedDay)
            .map((ch) => ({
                ...ch,
                events: ch.events.filter(
                    (ev) =>
                        !q ||
                        ev.title.toLowerCase().includes(q) ||
                        ev.category.toLowerCase().includes(q) ||
                        ev.venue.toLowerCase().includes(q)
                ),
            }))
            .filter((ch) => ch.events.length > 0);
    }, [chapters, selectedDay, searchQuery]);

    if (selectedEvent) {
        return (
            <EventDetailPage
                event={selectedEvent.ev}
                chapter={selectedEvent.ch}
                onBack={() => {
                    setSelectedEvent(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            />
        );
    }

    return (
        <div>
            <div style={styles.filterToolbar}>
                <div style={styles.pillGroup}>
                    <button
                        type="button"
                        onClick={() => setSelectedDay('all')}
                        style={{
                            ...styles.filterPill,
                            ...(selectedDay === 'all' ? styles.activePill : {}),
                        }}
                    >
                        All Shows (4 Reels)
                    </button>

                    {chapters.map((ch) => (
                        <button
                            key={ch.id}
                            type="button"
                            onClick={() => setSelectedDay(ch.id)}
                            style={{
                                ...styles.filterPill,
                                ...(selectedDay === ch.id ? styles.activePill : {}),
                            }}
                        >
                            {ch.dayLabel}
                        </button>
                    ))}
                </div>

                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search event or venue..."
                    style={styles.searchInput}
                />
            </div>

            {loading ? (
                <div style={styles.emptyState}>Loading reels...</div>
            ) : visibleChapters.length === 0 ? (
                <div style={styles.emptyState}>No events match "{searchQuery}".</div>
            ) : (
                visibleChapters.map((chapter) => (
                    <FilmstripRow
                        key={chapter.id}
                        chapter={chapter}
                        onRegister={(ev, ch) => {
                            setSelectedEvent({ ev, ch });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                ))
            )}
        </div>
    );
}

const styles = {
    filterToolbar: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '22px',
        background: 'rgba(20, 22, 28, 0.85)',
        padding: '10px 14px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.08)',
    },
    pillGroup: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
    },
    filterPill: {
        background: '#111318',
        color: '#b0b7c3',
        border: '1px solid rgba(255,255,255,0.12)',
        padding: '6px 13px',
        borderRadius: '6px',
        fontSize: '0.78rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    activePill: {
        background: 'linear-gradient(135deg, #ffbe55, #d98a1c)',
        color: '#0b0c0f',
        borderColor: '#ffe09e',
        boxShadow: '0 0 14px rgba(255, 190, 85, 0.45)',
    },
    searchInput: {
        background: '#0c0e12',
        border: '1px solid rgba(255,255,255,0.16)',
        borderRadius: '6px',
        padding: '6px 12px',
        color: '#f4f1ea',
        fontSize: '0.8rem',
        outline: 'none',
        width: '220px',
    },
    emptyState: {
        textAlign: 'center',
        padding: '48px',
        color: '#9da3ae',
    },
};