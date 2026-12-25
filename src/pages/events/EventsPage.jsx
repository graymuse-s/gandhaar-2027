import React, { useState, useEffect, useMemo, useRef } from 'react';
import { fetchChaptersFromSheet } from '../../services/googlesheets';
import { FALLBACK_CHAPTERS } from '../../assets/data/fallbackChapters';
import FilmstripRow from './FilmstripRow';
import EventDetailPage from './EventDetailPage';
import './EventsPage.css';


// Drop ONLY Rewind Day; keep Gupshup and all other active reels intact.
function filterActiveDays(list = []) {
    return list.filter((ch) => {
        const id = String(ch?.id || '').toLowerCase();
        const label = String(ch?.dayLabel || '').toLowerCase();
        const isRewind = id.includes('rewind') || label.includes('rewind');
        return !isRewind;
    });
}

function ReelScrollSlide({ index, children }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const directionClass = index % 2 === 0 ? 'reel-slide-left' : 'reel-slide-right';

    return (
        <div
            ref={ref}
            className={`reel-scroll-wrapper ${directionClass} ${visible ? 'is-visible' : ''}`}
            style={{ transitionDelay: `${Math.min(index * 75, 225)}ms` }}
        >
            <div className="reel-edge-meta" aria-hidden="true">
                <span>REEL 0{index + 1}</span>
                <span className="reel-sprocket-rail" />
                <span>24 FPS</span>
            </div>
            <div className="reel-body-slot">{children}</div>
            <div className="reel-edge-meta bottom" aria-hidden="true">
                <span className="reel-sprocket-rail" />
            </div>
        </div>
    );
}

export default function EventsPage({ onLoadingChange }) {
    const [chapters, setChapters] = useState(() => filterActiveDays(FALLBACK_CHAPTERS));
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('reel');
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [scrollProgress, setScrollProgress] = useState(0);
    const shellRef = useRef(null);
    const rowTrackRefs = useRef({});

    useEffect(() => {
        onLoadingChange?.(loading);
    }, [loading, onLoadingChange]);

    useEffect(() => {
        let active = true;
        setLoading(true);

        fetchChaptersFromSheet().then(({ chapters: loaded }) => {
            if (active) {
                setChapters(filterActiveDays(loaded));
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const updateProgress = () => {
            const el = shellRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const total = Math.max(el.offsetHeight - window.innerHeight, 1);
            const raw = (-rect.top / total) * 100;
            setScrollProgress(Math.min(100, Math.max(0, raw)));
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);
        return () => {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
        };
    }, [loading, selectedDay, searchQuery, viewMode]);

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

    const totalVisibleEvents = useMemo(
        () => visibleChapters.reduce((sum, ch) => sum + ch.events.length, 0),
        [visibleChapters]
    );

    const scrollChapterTrack = (chapterId, direction) => {
        const el = rowTrackRefs.current[chapterId];
        if (!el) return;
        const delta = Math.max(320, Math.floor(el.clientWidth * 0.78));
        el.scrollBy({
            left: direction === 'left' ? -delta : delta,
            behavior: 'smooth',
        });
    };

    if (selectedEvent?.ev) {
        return (
            <div key={selectedEvent.ev.id ?? selectedEvent.ev.title} className="scene-cut-enter">
                <EventDetailPage
                    event={selectedEvent.ev}
                    chapter={selectedEvent.ch}
                    onBack={() => {
                        setSelectedEvent(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                />
            </div>
        );
    }

    return (
        <section ref={shellRef} className="events-cinema-shell">
            {/* Film-strip progress gauge */}
            <div className="events-reel-progress" aria-hidden="true">
                <div
                    className="events-reel-progress-fill"
                    style={{ width: `${scrollProgress}%` }}
                />
            </div>

            <div className="events-marquee-bar">
                <div className="events-header-row">
                    <div className="events-live-badge">
                        <span className="events-live-dot" />
                        NOW SCREENING
                    </div>
                    {/* <div className="events-count-pill">
                        {totalVisibleEvents} {totalVisibleEvents === 1 ? 'EVENT' : 'EVENTS'} IN FRAME
                    </div>*/}

                    <div className="events-pill-group">
                        <button
                            type="button"
                            onClick={() => setViewMode((prev) => (prev === 'grid' ? 'reel' : 'grid'))}
                            className={`events-filter-pill ${viewMode === 'grid' ? 'is-active' : ''}`}
                        >
                            {viewMode === 'grid' ? '⇆ Reel View' : '⊞ Grid View'}
                        </button>
                    </div>
                </div>

                <div className="events-controls-row">
                    <div className="events-pill-group">
                        <button
                            type="button"
                            onClick={() => setSelectedDay('all')}
                            className={`events-filter-pill ${selectedDay === 'all' ? 'is-active' : ''}`}
                        >
                            All Shows
                        </button>

                        {chapters.map((ch) => (
                            <button
                                key={ch.id}
                                type="button"
                                onClick={() => setSelectedDay(ch.id)}
                                className={`events-filter-pill ${selectedDay === ch.id ? 'is-active' : ''}`}
                            >
                                {ch.dayLabel}
                            </button>
                        ))}
                    </div>


                    <div className="events-search-wrap">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search event, venue, reel..."
                            className="events-search-input"
                            aria-label="Search event or venue"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className="events-clear-btn"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="events-empty-state">
                    <span className="events-loader-dot" />
                    Threading projector reels...
                </div>
            ) : visibleChapters.length === 0 ? (
                <div className="events-empty-state">
                    No events match &ldquo;{searchQuery}&rdquo;.
                    {searchQuery && (
                        <button
                            type="button"
                            className="events-reset-link"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedDay('all');
                            }}
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="events-reels-stack">
                    {visibleChapters.map((chapter, idx) => (
                        <ReelScrollSlide key={chapter.id} index={idx}>
                            <FilmstripRow
                                chapter={chapter}
                                viewMode={viewMode}
                                onRegister={(ev, ch) => {
                                    setSelectedEvent({ ev, ch });
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            />
                        </ReelScrollSlide>
                    ))}
                </div>
            )}

        </section>
    );
}