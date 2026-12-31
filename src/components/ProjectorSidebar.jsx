import React, { useState, useEffect, useRef } from 'react';
import { cinemaAudio } from '../services/cinemaSound';

const CYCLE_MS = 2200;
const PROJECTOR_IMG = '/assets/projector-rig.png';
const SWITCHBOARD_IMG = '/assets/switchboard-plate.jpg';

const ROW_TOPS = [
    '14%',
    '24.1%',
    '34.2%',
    '44.3%',
    '54.4%',
    '64.5%',
    '74.6%',
    '84.8%',
];

export default function ProjectorSidebar({
    items = [],
    activeTab,
    onSelectTab,
    onLeverTriggered,
    isLoading = false,
}) {
    const [, setSpinMode] = useState('resting');
    const [spinKey, setSpinKey] = useState(0);
    const [projectorFailed, setProjectorFailed] = useState(false);
    const [plateFailed, setPlateFailed] = useState(false);
    const isFirstRender = useRef(true);

    const triggerSingleCycle = (playSound = true) => {
        setSpinKey((k) => k + 1);
        setSpinMode('once');
        if (playSound && !window.__GANDHAAR_INTRO_ACTIVE__ && !cinemaAudio.isMuted()) {
            cinemaAudio.playPremiereFlourish();
        }
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        if (window.__GANDHAAR_INTRO_ACTIVE__ || cinemaAudio.isMuted()) {
            cinemaAudio.stopLoadingLoop();
            return;
        }

        if (isLoading) {
            setSpinKey((k) => k + 1);
            setSpinMode('loop');
            cinemaAudio.startLoadingLoop();
        } else {
            cinemaAudio.stopLoadingLoop();
            triggerSingleCycle(true);
        }

        return () => {
            cinemaAudio.stopLoadingLoop();
        };
    }, [activeTab, isLoading]);

    useEffect(() => {
        setSpinKey((k) => k + 1);
    }, [CYCLE_MS]);

    const handleLeverClick = (id) => {
        onLeverTriggered?.();
        if (id === activeTab) {
            if (!isLoading) {
                triggerSingleCycle(true);
            }
        } else {
            onSelectTab(id);
        }
    };

    return (
        <aside className="gandhaar-sidebar" style={styles.sidebar}>
            <div style={styles.projectorHead}>
                {!projectorFailed ? (
                    <img
                        src={PROJECTOR_IMG}
                        alt="Vintage Film Projector"
                        className="gandhaar-projector-lens"
                        style={styles.projectorImg}
                        onError={() => setProjectorFailed(true)}
                    />
                ) : (
                    <div style={styles.fallbackPlate}>PROJECTOR RIG</div>
                )}
            </div>

            <div className="gandhaar-switchboard" style={styles.switchboard}>
                {!plateFailed && (
                    <img
                        src={SWITCHBOARD_IMG}
                        alt=""
                        aria-hidden="true"
                        style={styles.plateBgImg}
                        onError={() => setPlateFailed(true)}
                    />
                )}

                <nav style={styles.navOverlay} aria-label="Main Navigation">
                    {items.map((item, idx) => {
                        const isActive = item.id === activeTab;
                        const top = ROW_TOPS[idx] ?? `${14 + idx * 11.8}%`;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleLeverClick(item.id)}
                                style={{
                                    ...styles.navRow,
                                    top,
                                }}
                            >
                                <span
                                    className="gandhaar-nav-label"
                                    style={{
                                        ...styles.navLabel,
                                        color: isActive ? '#fff3d1' : '#c6ccd8',
                                        textShadow: isActive
                                            ? '0 0 10px rgba(255,190,85,0.75)'
                                            : '0 2px 3px rgba(0,0,0,0.98)',
                                    }}
                                >
                                    {item.label}
                                </span>

                                <div style={styles.hardwarePair}>
                                    <div style={styles.toggleSocket}>
                                        <div
                                            style={{
                                                ...styles.toggleLever,
                                                transform: isActive
                                                    ? 'translateY(-4px) rotate(-18deg)'
                                                    : 'translateY(4px) rotate(18deg)',
                                                background: isActive
                                                    ? 'linear-gradient(180deg, #ffe3a3, #9a7432)'
                                                    : 'linear-gradient(180deg, #aeb6c2, #3a3e47)',
                                            }}
                                        />
                                    </div>

                                    <span
                                        style={{
                                            ...styles.indicatorLamp,
                                            background: isActive
                                                ? 'radial-gradient(circle, #ffffff 15%, #ffbe55 55%, #d97706 100%)'
                                                : 'radial-gradient(circle, #383c45 20%, #181a1f 100%)',
                                            boxShadow: isActive
                                                ? '0 0 10px #ffbe55, 0 0 22px rgba(255,175,45,0.85)'
                                                : 'inset 0 1px 3px rgba(0,0,0,0.9)',
                                            borderColor: isActive ? '#ffe4a3' : '#434854',
                                        }}
                                    />
                                </div>
                            </button>
                        );
                    })}
                </nav>
            </div>
        </aside>
    );
}

const styles = {
    sidebar: {
        width: 'var(--sidebar-width)',
        minHeight: '100dvh',
        background: 'linear-gradient(180deg, #0b0d10 0%, #07080a 100%)',
        borderRight: '2px solid #2b2f38',
        boxShadow: '6px 0 28px rgba(0,0,0,0.85)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'clamp(22px, 3.5vh, 44px) 6px 12px',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 50,
    },
    projectorHead: {
        width: '100%',
        height: 'clamp(195px, 32vh, 275px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '6px',
        overflow: 'visible',
        position: 'relative',
        zIndex: 3,
    },
    projectorImg: {
        width: '128%',
        height: '116%',
        maxWidth: 'none',
        objectFit: 'contain',
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.85))',
    },
    fallbackPlate: {
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        fontSize: '0.75rem',
        letterSpacing: '0.2em',
        color: '#c89b4b',
        border: '1px dashed rgba(200,155,75,0.35)',
        borderRadius: '8px',
    },
    switchboard: {
        width: '100%',
        flex: 1,
        aspectRatio: '3 / 4',
        maxHeight: 'calc(100dvh - clamp(220px, 31vh, 305px) - 36px)',
        position: 'relative',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: '#121418',
        zIndex: 3,
    },
    plateBgImg: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'fill',
        pointerEvents: 'none',
        zIndex: 0,
    },
    navOverlay: {
        position: 'relative',
        width: '100%',
        height: '100%',
        zIndex: 1,
    },
    navRow: {
        position: 'absolute',
        left: '20%',
        right: '20%',
        transform: 'translateY(-50%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'clamp(6px, 2.5cqi, 10px)',
        padding: '3px 2px',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        textAlign: 'left',
    },
    navLabel: {
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        letterSpacing: '0.07em',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease',
    },
    hardwarePair: {
        display: 'flex',
        alignItems: 'center',
        gap: 'clamp(4px, 2cqi, 7px)',
        marginLeft: 'auto',
        flexShrink: 0,
    },
    toggleSocket: {
        width: 'clamp(18px, 11cqi, 24px)',
        height: 'clamp(18px, 11cqi, 24px)',
        borderRadius: '50%',
        background: 'radial-gradient(circle, #0d0e12 45%, #3b404c 100%)',
        border: '1.5px solid #596070',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    toggleLever: {
        width: '4.5px',
        height: 'clamp(11px, 7.2cqi, 16px)',
        borderRadius: '4px',
        transition: 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.22s ease',
        boxShadow: '0 2px 4px rgba(0,0,0,0.85)',
    },
    indicatorLamp: {
        width: 'clamp(9px, 5.5cqi, 12px)',
        height: 'clamp(9px, 5.5cqi, 12px)',
        borderRadius: '50%',
        border: '1.5px solid',
        transition: 'all 0.25s ease',
    },
};