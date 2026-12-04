import React, { useState } from 'react';
import ProjectorSidebar from './ProjectorSidebar';
import { NAV_ITEMS } from '../assets/data/navItems';
import { cinemaAudio } from '../services/cinemaSound';

export default function Layout({ activeTab, onSelectTab, children }) {
    const [isMuted, setIsMuted] = useState(false);
    const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[1];

    const toggleMute = () => {
        const nextMuted = !isMuted;
        setIsMuted(nextMuted);
        cinemaAudio.setMuted(nextMuted);
    };

    return (
        <div style={styles.appShell}>
            <ProjectorSidebar
                items={NAV_ITEMS}
                activeTab={activeTab}
                onSelectTab={onSelectTab}
            />

            <main style={styles.mainStage}>
                <header style={styles.header}>
                    <div style={styles.titleArea}>
                        <span style={styles.kicker}>THE CINEMA CHRONICLES</span>
                        <h1 key={currentNav.id} className="illuminated-title" style={styles.pageTitle}>
                            {currentNav.pageTitle}
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={toggleMute}
                        style={styles.soundBtn}
                        title={isMuted ? 'Unmute Projector Audio' : 'Mute Projector Audio'}
                    >
                        {isMuted ? '🔇 Sound Off' : '🔊 Cinema Audio'}
                    </button>
                </header>

                <section style={styles.contentContainer}>{children}</section>
            </main>
        </div>
    );
}

const styles = {
    appShell: {
        display: 'flex',
        minHeight: '100vh',
        background:
            'radial-gradient(circle at 24% 12%, rgba(255, 190, 85, 0.08) 0%, #08090b 52%)',
    },
    mainStage: {
        marginLeft: 'var(--sidebar-width)',
        width: 'calc(100% - var(--sidebar-width))',
        minHeight: '100vh',
        padding: '28px 32px 48px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 2,
    },
    header: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        paddingBottom: '20px',
        marginBottom: '20px',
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
        fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
        fontWeight: 700,
        lineHeight: 1.1,
    },
    soundBtn: {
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
};