import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CinemaControlsContext = createContext(null);

export function CinemaControlsProvider({ children }) {
    const [isAudioMuted, setIsAudioMuted] = useState(false);
    const [beamsEnabled, setBeamsEnabled] = useState(true);

    useEffect(() => {
        window.__GANDHAAR_AUDIO_MUTED__ = isAudioMuted;
        window.dispatchEvent(
            new CustomEvent('gandhaar:audio-mute', { detail: { muted: isAudioMuted } })
        );
    }, [isAudioMuted]);

    useEffect(() => {
        window.__GANDHAAR_BEAMS_ENABLED__ = beamsEnabled;
        window.dispatchEvent(
            new CustomEvent('gandhaar:beams-toggle', { detail: { enabled: beamsEnabled } })
        );
    }, [beamsEnabled]);

    const toggleAudio = useCallback(() => {
        setIsAudioMuted((prev) => !prev);
    }, []);

    const toggleBeams = useCallback(() => {
        setBeamsEnabled((prev) => !prev);
    }, []);

    const value = useMemo(
        () => ({
            isAudioMuted,
            beamsEnabled,
            setIsAudioMuted,
            setBeamsEnabled,
            toggleAudio,
            toggleBeams,
        }),
        [isAudioMuted, beamsEnabled, toggleAudio, toggleBeams]
    );

    return (
        <CinemaControlsContext.Provider value={value}>
            {children}
        </CinemaControlsContext.Provider>
    );
}

export function useCinemaControls() {
    const ctx = useContext(CinemaControlsContext);
    if (!ctx) {
        throw new Error('useCinemaControls must be used inside CinemaControlsProvider');
    }
    return ctx;
}