import React, { useEffect, useRef, useState } from 'react';

const VELVET_REEL_CSS = `
@keyframes vrCardEnter {
  0%   { opacity: 0; transform: translateY(14px) scale(0.985); }
  100% { opacity: 1; transform: translateY(0)    scale(1); }
}
@keyframes vrBulbPulse {
  0%, 100% { opacity: 0.95; transform: scale(1); }
  50%      { opacity: 0.45; transform: scale(0.82); }
}

.vr-track {
  scrollbar-width: thin;
  scrollbar-color: #d9af60 rgba(7, 22, 36, 0.7);
  scroll-snap-type: x proximity;
}
.vr-track::-webkit-scrollbar { height: 7px; }
.vr-track::-webkit-scrollbar-thumb {
  background: linear-gradient(90deg, #856433, #f7da92);
  border-radius: 999px;
}

.vr-card {
  scroll-snap-align: start;
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.24s ease, box-shadow 0.24s ease;
}
.vr-card:hover {
  transform: translateY(-5px);
  border-color: #f7da92 !important;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.72), 0 0 22px rgba(217, 175, 96, 0.22) !important;
}
.vr-card:hover .vr-poster-img {
  transform: scale(1.05);
}
.vr-poster-img {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.vr-cta {
  position: relative;
  overflow: hidden;
  transition: transform 0.18s ease, box-shadow 0.2s ease, filter 0.2s ease;
}
.vr-cta:hover {
  transform: translateY(-1px);
  filter: brightness(1.08);
  box-shadow: 0 0 18px rgba(255, 59, 92, 0.35), 0 6px 16px rgba(0, 0, 0, 0.55);
}
.vr-arrow:hover {
  background: rgba(217, 175, 96, 0.22) !important;
  color: #fff0bc !important;
}

.vr-mobile-nav {
  display: none;
}

@media (max-width: 650px) {
  .vr-arrow-desktop {
    display: none !important;
  }

  .vr-track {
    display: flex !important;
    flex-direction: row !important;
    align-items: stretch !important;
    padding: 12px 16px 14px !important;
    gap: 16px !important;
    scroll-padding-inline: 16px !important;
    scroll-snap-type: x mandatory !important;
    overflow-x: auto !important;
  }

  .vr-track:not(.is-grid) .vr-card {
    flex: 0 0 calc(100% - 8px) !important;
    width: calc(100% - 8px) !important;
    min-width: calc(100% - 8px) !important;
    max-width: calc(100% - 8px) !important;
    margin: 0 auto !important;
    scroll-snap-align: center !important;
  }

  .vr-mobile-nav {
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    align-items: center !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding: 4px 12px 6px !important;
    margin: 0 !important;
  }

  .vr-mobile-nav .vr-arrow {
    display: inline-flex !important;
    position: static !important;
    transform: none !important;
    width: 44px !important;
    height: 34px !important;
    font-size: 1.35rem !important;
    line-height: 1 !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: 6px !important;
    background: rgba(7, 22, 36, 0.92) !important;
    border: 1px solid rgba(247, 218, 146, 0.55) !important;
    color: #f7da92 !important;
    cursor: pointer !important;
    backdrop-filter: none !important;
    flex: 0 0 auto !important;
  }

  .vr-track.is-grid {
    display: grid !important;
    grid-template-columns: 1fr !important;
    padding: 12px 12px 14px !important;
    gap: 14px !important;
  }

  .vr-track.is-grid .vr-card {
    flex: initial !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
  }

  .vr-cta {
    padding: 11px 12px !important;
    font-size: 0.88rem !important;
  }
}

@media (min-width: 651px) {
  .vr-mobile-nav {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vr-track, .vr-card, .vr-poster-img, .vr-cta {
    animation: none !important;
    transition: none !important;
  }
}
`;

function MarqueeBulbStrip({ count = 28 }) {
    return (
        <div style={styles.bulbStrip} aria-hidden="true">
            {Array.from({ length: count }).map((_, i) => (
                <span
                    key={i}
                    style={{
                        ...styles.bulb,
                        animation: `vrBulbPulse 2.2s ease-in-out ${(i % 6) * 0.25}s infinite`,
                    }}
                />
            ))}
        </div>
    );
}

function SprocketRow({ shiftPx, reverse = false }) {
    return (
        <div
            style={{
                ...styles.sprocketRow,
                transform: `translateX(${reverse ? -shiftPx : shiftPx}px)`,
                transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            {Array.from({ length: 26 }).map((_, idx) => (
                <span key={idx} style={styles.sprocketHole} />
            ))}
        </div>
    );
}

export default function FilmstripRow({ chapter, viewMode = 'reel', onRegister }) {
    const shellRef = useRef(null);
    const trackRef = useRef(null);

    const [revealed, setRevealed] = useState(false);
    const [shiftDir, setShiftDir] = useState(0); // -1 left, 1 right

    const isGridView = viewMode === 'grid';
    const accent = chapter.accent || '#d9af60';

    useEffect(() => {
        const el = shellRef.current;
        if (!el) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setRevealed(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const scrollTrack = (dir) => {
        const el = trackRef.current;
        if (!el) return;
        const step = Math.max(300, Math.round(el.clientWidth * 0.75));
        setShiftDir(dir);
        el.scrollBy({ left: dir * step, behavior: 'smooth' });
        window.setTimeout(() => setShiftDir(0), 340);
    };

    return (
        <section
            ref={shellRef}
            data-chapter-id={chapter.id}
            style={{
                ...styles.shell,
                opacity: revealed ? 1 : 0,
                transform: revealed ? 'translateY(0)' : 'translateY(28px)',
                transition: 'opacity 0.6s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
        >
            <style>{VELVET_REEL_CSS}</style>

            <MarqueeBulbStrip count={30} />

            <div style={styles.surface}>
                <header style={styles.header}>
                    <div style={styles.headerCopy}>
                        <div style={styles.eyebrowRow}>
                            <span style={{ ...styles.dayTag, color: accent }}>
                                {chapter.dayLabel}
                            </span>
                            <span style={styles.codeTag}>{chapter.filmCode || '35MM REEL'}</span>
                        </div>
                        <h2 style={styles.title}>{chapter.title}</h2>
                        {chapter.subtitle && <p style={styles.subtitle}>{chapter.subtitle}</p>}
                    </div>

                    <div style={styles.actions}>
                        <span style={styles.countPill}>{chapter.events.length} Scenes</span>
                    </div>
                </header>

                <div style={styles.reelFrame}>
                    <div style={styles.sprocketBar}>
                        <span style={styles.stamp}>▶ GATE A</span>
                        <SprocketRow shiftPx={shiftDir * -18} />
                        <span style={styles.stamp}>01—{String(chapter.events.length).padStart(2, '0')}</span>
                    </div>

                    {!isGridView && (
                        <div className="vr-mobile-nav">
                            <button
                                type="button"
                                className="vr-arrow"
                                onClick={() => scrollTrack(-1)}
                                aria-label="Scroll filmstrip left"
                            >
                                ‹
                            </button>
                            <button
                                type="button"
                                className="vr-arrow"
                                onClick={() => scrollTrack(1)}
                                aria-label="Scroll filmstrip right"
                            >
                                ›
                            </button>
                        </div>
                    )}

                    {!isGridView && (
                        <>
                            <button
                                type="button"
                                className="vr-arrow vr-arrow-desktop"
                                onClick={() => scrollTrack(-1)}
                                style={{ ...styles.arrowBtn, left: '10px' }}
                                aria-label="Scroll filmstrip left"
                            >
                                ‹
                            </button>
                            <button
                                type="button"
                                className="vr-arrow vr-arrow-desktop"
                                onClick={() => scrollTrack(1)}
                                style={{ ...styles.arrowBtn, right: '10px' }}
                                aria-label="Scroll filmstrip right"
                            >
                                ›
                            </button>
                        </>
                    )}

                    <div
                        ref={trackRef}
                        className={`vr-track ${isGridView ? 'is-grid' : ''}`}
                        style={isGridView ? styles.gridTrack : styles.reelTrack}
                    >
                        {chapter.events.map((ev, idx) => (
                            <article
                                key={ev.id}
                                className={`vr-card ${isGridView ? 'is-grid' : ''}`}
                                style={{
                                    ...styles.card,
                                    width: isGridView ? 'auto' : '296px',
                                    minWidth: isGridView ? '0' : '296px',
                                    borderColor: `${accent}66`,
                                    animation: `vrCardEnter 0.42s cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(idx * 45, 220)}ms both`,
                                }}
                            >
                                <div style={styles.cardHeader}>
                                    <span style={{ ...styles.sceneCode, color: accent }}>
                                        SCENE {ev.id}
                                    </span>
                                    <span style={styles.categoryBadge}>{ev.category}</span>
                                </div>

                                <div style={styles.posterBox}>
                                    <img
                                        src={ev.image}
                                        alt={ev.title}
                                        className="vr-poster-img"
                                        style={styles.posterImg}
                                    />
                                    <div style={styles.posterScrim} />
                                </div>

                                <div style={styles.scheduleBar}>
                                    <span>{ev.date}</span>
                                    <span>•</span>
                                    <span>{ev.time}</span>
                                </div>

                                <div style={styles.cardBody}>
                                    <h3 style={styles.eventTitle}>{ev.title}</h3>

                                    <dl style={styles.metaGrid}>
                                        <div style={styles.metaFull}>
                                            <dt style={styles.metaKey}>Venue</dt>
                                            <dd style={styles.metaVal}>{ev.venue}</dd>
                                        </div>
                                        <div>
                                            <dt style={styles.metaKey}>Team</dt>
                                            <dd style={styles.metaVal}>{ev.teamSize}</dd>
                                        </div>
                                        <div>
                                            <dt style={styles.metaKey}>Entry</dt>
                                            <dd style={styles.metaVal}>{ev.participation}</dd>
                                        </div>
                                    </dl>

                                    <button
                                        type="button"
                                        className="vr-cta"
                                        onClick={() => onRegister(ev, chapter)}
                                        style={{
                                            ...styles.ctaBtn,
                                            borderColor: accent,
                                        }}
                                    >
                                        REGISTER NOW
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div style={styles.sprocketBar}>
                        <span style={styles.stamp}>GANDHAAR &apos;27</span>
                        <SprocketRow shiftPx={shiftDir * -18} reverse />
                        <span style={styles.stamp}>24 FPS</span>
                    </div>
                </div>
            </div>

            <MarqueeBulbStrip count={30} />
        </section>
    );
}

const styles = {
    shell: {
        position: 'relative',
        borderRadius: '14px',
        padding: '8px 10px',
        background:
            'linear-gradient(145deg, #2b0d14 0%, #120b16 48%, #091726 100%)',
        border: '1.5px solid rgba(217, 175, 96, 0.55)',
        boxShadow:
            '0 22px 50px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(247, 218, 146, 0.22)',
        overflow: 'hidden',
    },
    bulbStrip: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '4px 10px',
        gap: '6px',
    },
    bulb: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        background: '#ffe69c',
        boxShadow: '0 0 8px rgba(255, 214, 118, 0.9)',
        flexShrink: 0,
    },
    surface: {
        borderRadius: '10px',
        padding: '18px 16px 14px',
        background:
            'radial-gradient(circle at 15% 0%, rgba(255, 59, 92, 0.14), transparent 45%), radial-gradient(circle at 88% 0%, rgba(217, 175, 96, 0.14), transparent 48%), linear-gradient(180deg, rgba(11, 22, 36, 0.96) 0%, rgba(6, 12, 21, 0.98) 100%)',
        border: '1px solid rgba(247, 218, 146, 0.24)',
    },
    header: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '14px',
        marginBottom: '14px',
        paddingBottom: '12px',
        borderBottom: '1px solid rgba(217, 175, 96, 0.24)',
    },
    headerCopy: { minWidth: 0 },
    eyebrowRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '4px',
    },
    dayTag: {
        fontSize: '0.76rem',
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
    },
    codeTag: {
        fontSize: '0.68rem',
        letterSpacing: '0.14em',
        color: '#b8a37b',
        padding: '2px 7px',
        borderRadius: '4px',
        border: '1px solid rgba(217, 175, 96, 0.25)',
    },
    title: {
        margin: 0,
        fontFamily: "'Oswald', sans-serif",
        fontSize: 'clamp(1.35rem, 2.4vw, 1.85rem)',
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: '#fff2cf',
    },
    subtitle: {
        margin: '4px 0 0',
        fontSize: '0.84rem',
        color: '#c2ae88',
    },
    actions: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    countPill: {
        fontSize: '0.76rem',
        color: '#f7da92',
        background: 'rgba(217, 175, 96, 0.12)',
        border: '1px solid rgba(217, 175, 96, 0.35)',
        padding: '5px 11px',
        borderRadius: '999px',
    },
    reelFrame: {
        position: 'relative',
        borderRadius: '8px',
        background: 'rgba(4, 9, 16, 0.88)',
        border: '1px solid rgba(217, 175, 96, 0.22)',
        padding: '6px 0',
    },
    sprocketBar: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '4px 14px',
        overflow: 'hidden',
    },
    stamp: {
        fontSize: '0.64rem',
        letterSpacing: '0.16em',
        color: '#d9af60',
        whiteSpace: 'nowrap',
        opacity: 0.85,
    },
    sprocketRow: {
        display: 'flex',
        gap: '12px',
        flex: 1,
        justifyContent: 'center',
        overflow: 'hidden',
    },
    sprocketHole: {
        width: '12px',
        height: '14px',
        minWidth: '12px',
        borderRadius: '2px',
        background: '#09111c',
        border: '1px solid rgba(217, 175, 96, 0.38)',
    },
    arrowBtn: {
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 12,
        width: '36px',
        height: '66px',
        borderRadius: '8px',
        background: 'rgba(7, 22, 36, 0.92)',
        border: '1px solid rgba(247, 218, 146, 0.55)',
        color: '#f7da92',
        fontSize: '1.75rem',
        lineHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        backdropFilter: 'blur(4px)',
    },
    reelTrack: {
        display: 'flex',
        gap: '18px',
        overflowX: 'auto',
        scrollBehavior: 'smooth',
        padding: '14px 48px 16px',
    },
    gridTrack: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(268px, 1fr))',
        gap: '18px',
        padding: '14px 16px 16px',
    },
    card: {
        flexShrink: 0,
        borderRadius: '10px',
        border: '1.5px solid',
        background: 'linear-gradient(180deg, #132236 0%, #09111d 100%)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 10px 24px rgba(0, 0, 0, 0.55)',
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        background: 'rgba(4, 9, 16, 0.65)',
        borderBottom: '1px solid rgba(217, 175, 96, 0.16)',
    },
    sceneCode: {
        fontSize: '0.76rem',
        fontWeight: 700,
        letterSpacing: '0.14em',
    },
    categoryBadge: {
        fontSize: '0.68rem',
        color: '#e6dcc6',
        background: 'rgba(255, 255, 255, 0.08)',
        padding: '2px 8px',
        borderRadius: '4px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '150px',
    },
    posterBox: {
        position: 'relative',
        height: '152px',
        overflow: 'hidden',
        background: '#060c14',
    },
    posterImg: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
    },
    posterScrim: {
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, transparent 52%, rgba(6, 12, 20, 0.78) 100%)',
        pointerEvents: 'none',
    },
    scheduleBar: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 10px',
        fontSize: '0.72rem',
        fontWeight: 600,
        color: '#1b1205',
        background: 'linear-gradient(90deg, #c9943b, #f7da92, #c9943b)',
    },
    cardBody: {
        padding: '13px 14px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        flex: 1,
    },
    eventTitle: {
        margin: 0,
        fontFamily: "'Oswald', sans-serif",
        fontSize: '1.16rem',
        letterSpacing: '0.04em',
        color: '#fff6e0',
    },
    metaGrid: {
        margin: 0,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '8px 10px',
        fontSize: '0.75rem',
        flex: 1,
    },
    metaFull: { gridColumn: '1 / -1' },
    metaKey: {
        fontSize: '0.64rem',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        color: '#b8a37b',
    },
    metaVal: {
        margin: '1px 0 0',
        color: '#efe7d6',
        lineHeight: 1.35,
    },
    ctaBtn: {
        marginTop: 'auto',
        width: '100%',
        padding: '9px 12px',
        borderRadius: '6px',
        border: '1px solid',
        background: 'linear-gradient(180deg, #8b1d35 0%, #4e0f1e 100%)',
        color: '#fff0c2',
        fontFamily: "'Oswald', sans-serif",
        fontSize: '0.9rem',
        fontWeight: 600,
        letterSpacing: '0.14em',
        cursor: 'pointer',
    },
};