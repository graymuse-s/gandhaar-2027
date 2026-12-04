import React, { useRef, useState } from 'react';

export default function FilmstripRow({ chapter, onRegister }) {
    const trackRef = useRef(null);
    const [isGridView, setIsGridView] = useState(false);

    const scrollTrack = (dir) => {
        if (!trackRef.current) return;
        trackRef.current.scrollBy({
            left: dir * 340,
            behavior: 'smooth',
        });
    };

    return (
        <div style={styles.filmWrapper}>
            <div style={styles.chapterHeader}>
                <div>
                    <span style={{ ...styles.dayBadge, color: chapter.accent }}>
                        {chapter.dayLabel}
                    </span>
                    <h2 style={styles.chapterTitle}>{chapter.title}</h2>
                    <span style={styles.chapterSub}>{chapter.subtitle}</span>
                </div>

                <div style={styles.chapterControls}>
                    <span style={styles.eventCount}>{chapter.events.length} Events</span>

                    <button
                        type="button"
                        onClick={() => setIsGridView((prev) => !prev)}
                        style={{
                            ...styles.modeBtn,
                            borderColor: isGridView ? chapter.accent : 'rgba(255,255,255,0.2)',
                            color: isGridView ? chapter.accent : '#f4f1ea',
                        }}
                    >
                        {isGridView ? '⇆ Reel View' : '⊞ Grid View'}
                    </button>
                </div>
            </div>

            <div style={styles.filmStripBody}>
                <div style={styles.sprocketBar}>
                    <span style={styles.filmStamp}>{chapter.filmCode}</span>
                    <div style={styles.sprocketRow}>
                        {Array.from({ length: 28 }).map((_, idx) => (
                            <span key={idx} style={styles.sprocketHole} />
                        ))}
                    </div>
                    <span style={styles.filmStamp}>FRAME 01 — {chapter.events.length}</span>
                </div>

                {!isGridView && (
                    <>
                        <button
                            type="button"
                            onClick={() => scrollTrack(-1)}
                            style={{ ...styles.arrowBtn, left: '8px' }}
                            aria-label="Scroll Left"
                        >
                            ‹
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollTrack(1)}
                            style={{ ...styles.arrowBtn, right: '8px' }}
                            aria-label="Scroll Right"
                        >
                            ›
                        </button>
                    </>
                )}

                <div
                    ref={trackRef}
                    style={isGridView ? styles.verticalGrid : styles.horizontalTrack}
                >
                    {chapter.events.map((ev) => (
                        <article
                            key={ev.id}
                            style={{
                                ...styles.card,
                                borderColor: `${chapter.accent}66`,
                                minWidth: isGridView ? 'unset' : '295px',
                                maxWidth: isGridView ? 'unset' : '295px',
                            }}
                        >
                            <div style={styles.cardTop}>
                                <span style={{ ...styles.sceneTag, color: chapter.accent }}>
                                    SCENE {ev.id}
                                </span>
                                <span style={styles.categoryPill}>{ev.category}</span>
                            </div>

                            <div style={styles.imageFrame}>
                                <img src={ev.image} alt={ev.title} style={styles.cardImage} />
                                <div style={styles.dateOverlay}>
                                    {ev.date} • {ev.time}
                                </div>
                            </div>

                            <div style={styles.cardBody}>
                                <h3 style={styles.eventTitle}>{ev.title}</h3>

                                <div style={styles.metaList}>
                                    <div style={styles.metaItem}>
                                        <span style={styles.metaLabel}>Venue:</span> {ev.venue}
                                    </div>
                                    <div style={styles.metaRowSplit}>
                                        <span>
                                            <strong style={styles.metaLabel}>Team:</strong> {ev.teamSize}
                                        </span>
                                        <span>
                                            <strong style={styles.metaLabel}>Entry:</strong> {ev.participation}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onRegister(ev, chapter)}
                                    style={{
                                        ...styles.registerBtn,
                                        borderColor: chapter.accent,
                                        color: chapter.accent,
                                        boxShadow: `0 0 12px ${chapter.accent}25`,
                                    }}
                                >
                                    REGISTER NOW
                                </button>
                            </div>
                        </article>
                    ))}
                </div>

                <div style={styles.sprocketBar}>
                    <span style={styles.filmStamp}>▶ 35mm SAFETY FILM</span>
                    <div style={styles.sprocketRow}>
                        {Array.from({ length: 28 }).map((_, idx) => (
                            <span key={idx} style={styles.sprocketHole} />
                        ))}
                    </div>
                    <span style={styles.filmStamp}>GANDHAAR ARCHIVE</span>
                </div>
            </div>
        </div>
    );
}

const styles = {
    filmWrapper: {
        marginBottom: '28px',
    },
    chapterHeader: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '12px',
        marginBottom: '10px',
        padding: '0 4px',
    },
    dayBadge: {
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '0.16em',
        display: 'block',
    },
    chapterTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: '1.45rem',
        letterSpacing: '0.06em',
        color: '#ffffff',
    },
    chapterSub: {
        fontSize: '0.82rem',
        color: '#9da3ae',
    },
    chapterControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    eventCount: {
        fontSize: '0.78rem',
        color: '#9da3ae',
        background: 'rgba(255,255,255,0.05)',
        padding: '4px 10px',
        borderRadius: '999px',
    },
    modeBtn: {
        background: '#14161b',
        border: '1px solid',
        borderRadius: '6px',
        padding: '6px 12px',
        fontSize: '0.78rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    filmStripBody: {
        position: 'relative',
        background: 'linear-gradient(180deg, #121316 0%, #0a0b0d 100%)',
        borderTop: '2px solid #2c2f36',
        borderBottom: '2px solid #2c2f36',
        borderRadius: '8px',
        padding: '8px 0',
        boxShadow: '0 14px 32px rgba(0,0,0,0.75)',
    },
    sprocketBar: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 14px',
        gap: '12px',
        overflow: 'hidden',
    },
    filmStamp: {
        fontFamily: 'var(--font-display)',
        fontSize: '0.65rem',
        letterSpacing: '0.14em',
        color: '#c89b4b',
        whiteSpace: 'nowrap',
        opacity: 0.85,
    },
    sprocketRow: {
        display: 'flex',
        gap: '18px',
        overflow: 'hidden',
        flex: 1,
        justifyContent: 'center',
    },
    sprocketHole: {
        width: '13px',
        height: '18px',
        minWidth: '13px',
        borderRadius: '3px',
        backgroundColor: '#050607',
        border: '1px solid #262930',
        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.95)',
    },
    horizontalTrack: {
        display: 'flex',
        gap: '18px',
        overflowX: 'auto',
        scrollBehavior: 'smooth',
        padding: '14px 44px',
    },
    verticalGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))',
        gap: '18px',
        padding: '16px 20px',
    },
    arrowBtn: {
        position: 'absolute',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        width: '32px',
        height: '58px',
        borderRadius: '6px',
        background: 'rgba(12, 13, 16, 0.88)',
        border: '1px solid rgba(255, 190, 85, 0.45)',
        color: '#ffbe55',
        fontSize: '1.6rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 14px rgba(0,0,0,0.8)',
    },
    card: {
        background: 'linear-gradient(180deg, #191c22 0%, #101216 100%)',
        border: '1.5px solid',
        borderRadius: '10px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 20px rgba(0,0,0,0.65)',
    },
    cardTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 12px',
        background: 'rgba(0,0,0,0.35)',
    },
    sceneTag: {
        fontFamily: 'var(--font-display)',
        fontSize: '0.82rem',
        fontWeight: 700,
        letterSpacing: '0.12em',
    },
    categoryPill: {
        fontSize: '0.68rem',
        background: 'rgba(255,255,255,0.08)',
        padding: '2px 8px',
        borderRadius: '4px',
        color: '#d1d5db',
    },
    imageFrame: {
        position: 'relative',
        height: '142px',
        margin: '0 10px',
        borderRadius: '6px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.12)',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    dateOverlay: {
        position: 'absolute',
        bottom: '6px',
        left: '6px',
        right: '6px',
        background: 'rgba(5, 6, 8, 0.94)',
        border: '1px solid rgba(255, 190, 85, 0.35)',
        borderRadius: '4px',
        padding: '4px 8px',
        fontSize: '0.72rem',
        fontWeight: 600,
        color: '#ffbe55',
        textAlign: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.9)',
    },
    cardBody: {
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        gap: '8px',
    },
    eventTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: '1.15rem',
        letterSpacing: '0.04em',
        color: '#f8fafc',
    },
    metaList: {
        fontSize: '0.76rem',
        color: '#b0b7c3',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        flex: 1,
    },
    metaItem: {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    metaRowSplit: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '6px',
    },
    metaLabel: {
        color: '#e2e8f0',
        fontWeight: 600,
    },
    registerBtn: {
        marginTop: '4px',
        width: '100%',
        padding: '8px',
        background: 'rgba(0,0,0,0.45)',
        border: '1.5px solid',
        borderRadius: '6px',
        fontFamily: 'var(--font-display)',
        fontSize: '0.9rem',
        fontWeight: 600,
        letterSpacing: '0.12em',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
};