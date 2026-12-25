import React, { useState, useEffect, useRef } from 'react';
import ProjectorSidebar from './ProjectorSidebar';
import ProjectorBeamChoreo from './ProjectorBeamChoreo';
import { NAV_ITEMS } from '../assets/data/navItems';
import { cinemaAudio } from '../services/cinemaSound';

export default function Layout({ activeTab, onSelectTab, isLoading = false, children }) {
    const [isAudioMuted, setIsAudioMuted] = useState(false);
    const [beamsEnabled, setBeamsEnabled] = useState(true);
    const [beamTriggerKey, setBeamTriggerKey] = useState(1);
    const hasPlayedInitialRef = useRef(false);
    const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[1];

    useEffect(() => {
        cinemaAudio.setMuted(isAudioMuted);
        if (isAudioMuted) {
            cinemaAudio.stopLoadingLoop();
        } else if (isLoading) {
            cinemaAudio.startLoadingLoop();
        }
    }, [isAudioMuted, isLoading]);

    useEffect(() => {
        if (hasPlayedInitialRef.current || isAudioMuted) return;

        const tryInitialFlourish = () => {
            if (hasPlayedInitialRef.current) return;
            try {
                cinemaAudio.setMuted(false);
                cinemaAudio.playPremiereFlourish();
                if (cinemaAudio?.ctx?.state === 'running') {
                    hasPlayedInitialRef.current = true;
                }
            } catch {
                // Wait for first gesture if AudioContext is suspended
            }
        };

        tryInitialFlourish();

        const unlockOnGesture = () => {
            tryInitialFlourish();
            hasPlayedInitialRef.current = true;
            window.removeEventListener('pointerdown', unlockOnGesture);
            window.removeEventListener('keydown', unlockOnGesture);
        };

        if (!hasPlayedInitialRef.current) {
            window.addEventListener('pointerdown', unlockOnGesture, { once: true });
            window.addEventListener('keydown', unlockOnGesture, { once: true });
        }

        return () => {
            window.removeEventListener('pointerdown', unlockOnGesture);
            window.removeEventListener('keydown', unlockOnGesture);
        };
    }, [isAudioMuted]);

    const toggleAudioMute = () => {
        setIsAudioMuted((prev) => !prev);
    };

    const toggleBeams = () => {
        setBeamsEnabled((prev) => {
            const next = !prev;
            if (next) {
                setBeamTriggerKey((k) => k + 1);
            }
            return next;
        });
    };

    const triggerLeverFlourish = () => {
        if (beamsEnabled) {
            setBeamTriggerKey((k) => k + 1);
        }
        if (!isLoading && !isAudioMuted) {
            cinemaAudio.playPremiereFlourish();
        }
    };

    const handleSelectTabWithBeam = (id) => {
        triggerLeverFlourish();
        onSelectTab(id);
    };

    return (
        <div style={styles.appShell}>
            <ProjectorBeamChoreo
                active={beamsEnabled}
                isLoading={isLoading}
                triggerKey={beamTriggerKey}
                lensAngleDeg={-9}
                lensRatioX={0.76}
                lensRatioY={0.66}
            />

            <ProjectorSidebar
                items={NAV_ITEMS}
                activeTab={activeTab}
                onSelectTab={handleSelectTabWithBeam}
                onLeverTriggered={triggerLeverFlourish}
                isLoading={isLoading}
            />

            <main style={styles.mainStage}>
                <header style={styles.header}>
                    <div style={styles.titleArea}>
                        <span style={styles.kicker}>THE CINEMA CHRONICLES</span>
                        <h1 key={currentNav.id} className="illuminated-title" style={styles.pageTitle}>
                            {currentNav.pageTitle}
                        </h1>
                    </div>

                    <div style={styles.controlsGroup}>
                        <button
                            type="button"
                            onClick={toggleAudioMute}
                            style={{
                                ...styles.controlBtn,
                                opacity: isAudioMuted ? 0.72 : 1,
                            }}
                            title={isAudioMuted ? 'Unmute Projector Audio' : 'Mute Projector Audio (Beams Stay On)'}
                        >
                            {isAudioMuted ? '🔇 Audio Off' : '🔊 Audio On'}
                        </button>

                        <button
                            type="button"
                            onClick={toggleBeams}
                            style={{
                                ...styles.controlBtn,
                                opacity: beamsEnabled ? 1 : 0.72,
                            }}
                            title={beamsEnabled ? 'Turn Off Projector Beams' : 'Turn On Projector Beams'}
                        >
                            {beamsEnabled ? '📽️ Beams On' : '📽️ Beams Off'}
                        </button>
                    </div>
                </header>

                <section style={styles.contentContainer}>{children}</section>

                <footer style={styles.footer}>
                    <span>Gandhaar 2027</span>
                    <span>•</span>
                    <span>MKSSS&apos;s Cummins College of Engineering for Women (CCOEW)</span>
                </footer>
            </main>
        </div>
    );
}

const styles = {
    appShell: {
        position: 'relative',
        display: 'flex',
        minHeight: '100vh',
        background:
            'radial-gradient(ellipse 75% 60% at 32% 16%, rgba(36, 56, 74, 0.42) 0%, rgba(10, 14, 20, 0.96) 58%, #06080b 100%)',
        color: '#f4f1ea',
        overflowX: 'hidden',
    },
    mainStage: {
        position: 'relative',
        zIndex: 2,
        marginLeft: 'var(--sidebar-width)',
        width: 'calc(100% - var(--sidebar-width))',
        minHeight: '100vh',
        padding: '28px 34px 28px',
        display: 'flex',
        flexDirection: 'column',
    },
    header: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        paddingBottom: '18px',
        marginBottom: '22px',
        borderBottom: '1px solid rgba(255, 190, 85, 0.16)',
    },
    titleArea: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    kicker: {
        fontSize: '0.72rem',
        letterSpacing: '0.28em',
        color: '#c89b4b',
        fontWeight: 600,
    },
    pageTitle: {
        margin: 0,
        fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
        fontWeight: 700,
        lineHeight: 1.1,
    },
    controlsGroup: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
    },
    controlBtn: {
        background: '#14161c',
        border: '1px solid rgba(255, 190, 85, 0.35)',
        color: '#f3d08a',
        padding: '6px 12px',
        borderRadius: '999px',
        fontSize: '0.76rem',
        fontWeight: 600,
        cursor: 'pointer',
    },
    contentContainer: {
        width: '100%',
        flex: 1,
    },
    footer: {
        marginTop: '36px',
        paddingTop: '14px',
        borderTop: '1px solid rgba(255, 190, 85, 0.12)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '8px',
        fontSize: '0.74rem',
        letterSpacing: '0.08em',
        color: '#95a0ae',
    },
};