import React, { useState, useEffect, useRef } from 'react';
import { cinemaAudio } from '../services/cinemaSound';

const CYCLE_MS = 2200;

export default function ProjectorSidebar({
    items,
    activeTab,
    onSelectTab,
    isLoading = false,
}) {
    const [spinMode, setSpinMode] = useState('resting'); // 'resting' | 'once' | 'loop'
    const [spinKey, setSpinKey] = useState(0);
    const isFirstRender = useRef(true);

    const triggerSingleCycle = (playSound = true) => {
        setSpinKey((k) => k + 1);
        setSpinMode('once');
        if (playSound) {
            cinemaAudio.playPremiereFlourish();
        }
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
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
        if (spinMode !== 'once') return;
        const timer = setTimeout(() => {
            setSpinMode((curr) => (curr === 'once' ? 'resting' : curr));
        }, CYCLE_MS);
        return () => clearTimeout(timer);
    }, [spinMode, spinKey]);

    const handleLeverClick = (id) => {
        if (id === activeTab) {
            if (!isLoading) {
                triggerSingleCycle(true);
            }
        } else {
            onSelectTab(id);
        }
    };

    const beamClass =
        spinMode === 'loop'
            ? 'spotlight-spin-loop'
            : spinMode === 'once'
                ? 'spotlight-spin-once'
                : 'spotlight-resting';

    const isSpinning = spinMode === 'once' || spinMode === 'loop';

    return (
        <aside style={styles.sidebar}>
            <div
                key={`${spinMode}-${spinKey}`}
                className={beamClass}
                style={styles.projectorBeam}
                aria-hidden="true"
            />

            <div style={styles.projectorHead}>
                <svg viewBox="0 0 260 155" style={styles.projectorSvg} aria-label="Vintage Film Projector">
                    <defs>
                        <radialGradient id="metalGrad" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#4c515c" />
                            <stop offset="70%" stopColor="#262930" />
                            <stop offset="100%" stopColor="#121418" />
                        </radialGradient>
                        <radialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#fff8dc" />
                            <stop offset="45%" stopColor="#ffbe55" />
                            <stop offset="100%" stopColor="rgba(255,170,40,0)" />
                        </radialGradient>
                    </defs>

                    <g
                        style={{ transformOrigin: '62px 52px' }}
                        className={isSpinning ? 'reel-spin-fast' : 'reel-spin-idle'}
                    >
                        <circle cx="62" cy="52" r="40" fill="url(#metalGrad)" stroke="#686e7a" strokeWidth="2.5" />
                        <circle cx="62" cy="52" r="33" fill="none" stroke="#14161a" strokeWidth="2" />
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                            <circle
                                key={deg}
                                cx={62 + 20 * Math.cos((deg * Math.PI) / 180)}
                                cy={52 + 20 * Math.sin((deg * Math.PI) / 180)}
                                r="7.5"
                                fill="#0b0c0e"
                                stroke="#525763"
                                strokeWidth="1.2"
                            />
                        ))}
                        <circle cx="62" cy="52" r="8" fill="#8b929e" stroke="#1b1d22" strokeWidth="2" />
                    </g>

                    <g
                        style={{ transformOrigin: '148px 42px' }}
                        className={isSpinning ? 'reel-spin-fast' : 'reel-spin-idle'}
                    >
                        <circle cx="148" cy="42" r="35" fill="url(#metalGrad)" stroke="#686e7a" strokeWidth="2.5" />
                        <circle cx="148" cy="42" r="28" fill="none" stroke="#14161a" strokeWidth="2" />
                        {[30, 90, 150, 210, 270, 330].map((deg) => (
                            <circle
                                key={deg}
                                cx={148 + 17 * Math.cos((deg * Math.PI) / 180)}
                                cy={42 + 17 * Math.sin((deg * Math.PI) / 180)}
                                r="6.5"
                                fill="#0b0c0e"
                                stroke="#525763"
                                strokeWidth="1.2"
                            />
                        ))}
                        <circle cx="148" cy="42" r="7" fill="#8b929e" stroke="#1b1d22" strokeWidth="2" />
                    </g>

                    <rect x="58" y="84" width="96" height="58" rx="6" fill="url(#metalGrad)" stroke="#555b66" strokeWidth="2" />
                    <rect x="68" y="93" width="44" height="40" rx="3" fill="#181a1f" stroke="#424752" strokeWidth="1.5" />
                    <circle cx="90" cy="113" r="13" fill="#2c3038" stroke="#858c99" strokeWidth="2" strokeDasharray="4 2" />
                    <circle cx="90" cy="113" r="5" fill="#c89b4b" />

                    <polygon points="154,96 196,88 196,126 154,118" fill="url(#metalGrad)" stroke="#686e7a" strokeWidth="2" />
                    <rect x="196" y="85" width="10" height="44" rx="2" fill="#9da4b0" />
                    <ellipse cx="207" cy="107" rx="7" ry="18" fill="url(#lensGlow)" />
                </svg>
            </div>

            <div style={styles.switchboard}>
                <span style={{ ...styles.rivet, top: 10, left: 10 }} />
                <span style={{ ...styles.rivet, top: 10, right: 10 }} />
                <span style={{ ...styles.rivet, bottom: 10, left: 10 }} />
                <span style={{ ...styles.rivet, bottom: 10, right: 10 }} />

                <div style={styles.brandTag}>GANDHAAR • 2027</div>

                <nav style={styles.navList} aria-label="Main Navigation">
                    {items.map((item) => {
                        const isActive = item.id === activeTab;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleLeverClick(item.id)}
                                style={{
                                    ...styles.navRow,
                                    background: isActive
                                        ? 'linear-gradient(90deg, rgba(255,190,85,0.12), rgba(255,190,85,0.02))'
                                        : 'transparent',
                                }}
                            >
                                <span
                                    style={{
                                        ...styles.navLabel,
                                        color: isActive ? '#fff3d1' : '#8d939e',
                                        textShadow: isActive
                                            ? '0 0 10px rgba(255,190,85,0.75)'
                                            : '0 1px 1px rgba(0,0,0,0.9)',
                                    }}
                                >
                                    {item.label}
                                </span>

                                <div style={styles.switchCluster}>
                                    <div style={styles.toggleSocket}>
                                        <div
                                            style={{
                                                ...styles.toggleLever,
                                                transform: isActive
                                                    ? 'translateY(-5px) rotate(-12deg)'
                                                    : 'translateY(5px) rotate(12deg)',
                                                background: isActive
                                                    ? 'linear-gradient(180deg, #f3d08a, #9a7432)'
                                                    : 'linear-gradient(180deg, #8b929e, #3a3e47)',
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
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #121418 0%, #0b0c0f 100%)',
        borderRight: '2px solid #2b2f38',
        boxShadow: '6px 0 28px rgba(0,0,0,0.85)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '14px 14px 20px',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 50,
    },
    projectorBeam: {
        position: 'fixed',
        top: '3px',
        left: '215px',
        width: '1250px',
        height: '220px',
        transformOrigin: '0% 50%',
        background:
            'linear-gradient(90deg, rgba(255, 214, 135, 0.42) 0%, rgba(255, 190, 85, 0.14) 45%, rgba(255, 190, 85, 0) 100%)',
        clipPath: 'polygon(0 44%, 100% 0%, 100% 100%, 0 56%)',
        pointerEvents: 'none',
        zIndex: 40,
    },
    projectorHead: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '6px',
        position: 'relative',
        zIndex: 2,
    },
    projectorSvg: {
        width: '235px',
        height: '140px',
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.85))',
    },
    switchboard: {
        width: '100%',
        flex: 1,
        position: 'relative',
        borderRadius: '10px',
        padding: '18px 14px',
        background:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, #23262e 0%, #15171c 100%)',
        border: '1.5px solid #3c414d',
        boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.85), 0 8px 20px rgba(0,0,0,0.7)',
        display: 'flex',
        flexDirection: 'column',
    },
    rivet: {
        position: 'absolute',
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: 'radial-gradient(circle at 30% 30%, #e0b96d, #6e501b)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.9)',
    },
    brandTag: {
        textAlign: 'center',
        fontFamily: 'var(--font-serif)',
        fontSize: '0.72rem',
        letterSpacing: '0.2em',
        color: '#c89b4b',
        borderBottom: '1px solid rgba(200,155,75,0.25)',
        paddingBottom: '8px',
        marginBottom: '10px',
    },
    navList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        flex: 1,
        justifyContent: 'space-evenly',
    },
    navRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 10px',
        border: '1px solid rgba(255,255,255,0.04)',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    navLabel: {
        fontFamily: 'var(--font-display)',
        fontSize: '1.08rem',
        fontWeight: 600,
        letterSpacing: '0.09em',
        transition: 'all 0.25s ease',
    },
    switchCluster: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
    },
    toggleSocket: {
        width: '26px',
        height: '26px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, #0d0e12 40%, #3b404c 100%)',
        border: '1.5px solid #596070',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.9)',
    },
    toggleLever: {
        width: '7px',
        height: '18px',
        borderRadius: '4px',
        transition: 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.22s ease',
        boxShadow: '0 2px 4px rgba(0,0,0,0.8)',
    },
    indicatorLamp: {
        width: '14px',
        height: '14px',
        borderRadius: '50%',
        border: '1.5px solid',
        transition: 'all 0.25s ease',
    },
};