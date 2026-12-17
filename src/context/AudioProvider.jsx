import { AudioContext } from './AudioManager';
import { useState, useEffect, useRef, useCallback } from 'react';

export const AudioProvider = ({ children }) => {
    // Persist mute preference
    const [isMuted, setIsMuted] = useState(() => {
        const saved = localStorage.getItem('audio_muted');
        return saved === 'true';
    });

    // Persist volume preference (0.0 to 1.0)
    const [globalVolume, setGlobalVolume] = useState(() => {
        const saved = localStorage.getItem('audio_volume');
        return saved !== null ? parseFloat(saved) : 0.5;
    });

    const tear = useRef(null);

    useEffect(() => () => tear.current?.audio.pause(), []);

    useEffect(() => {
        localStorage.setItem('audio_muted', isMuted);
        localStorage.setItem('audio_volume', globalVolume);

        if (tear.current) {
            const { audio, volume } = tear.current;
            audio.muted = isMuted;
            audio.volume = Math.max(0, Math.min(1, volume * globalVolume));
        }
    }, [isMuted, globalVolume]);

    const toggleMute = () => setIsMuted(prev => !prev);

    // Enhanced setter that auto-unmutes if user manually drags slider above 0
    const enhancedSetGlobalVolume = useCallback((vol) => {
        if (typeof vol === 'function') {
            setGlobalVolume(prev => {
                const newVol = vol(prev);
                if (newVol > 0) setIsMuted(false);
                return newVol;
            });
        } else {
            setGlobalVolume(vol);
            if (vol > 0) setIsMuted(false);
        }
    }, []);

    const playTear = useCallback((volume) => {
        if (isMuted || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;

        tear.current?.audio.pause();
        const audio = new Audio('/sounds/papersound.mp3');
        audio.volume = Math.max(0, Math.min(1, volume * globalVolume));
        tear.current = { audio, volume };
        audio.play().catch(error => {
            if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
                console.warn('Could not play paper sound', error);
            }
        });
    }, [isMuted, globalVolume]);

    return (
        <AudioContext.Provider value={{
            isMuted,
            toggleMute,
            globalVolume,
            setGlobalVolume: enhancedSetGlobalVolume,
            playTear
        }}>
            {children}
        </AudioContext.Provider>
    );
};
