import { AchievementsContext, ACHIEVEMENTS } from './AchievementsContext';
import { useState, useEffect, useCallback, useRef } from 'react';

// Analytics is optional. Loading it must never block navigation or the WebGL scene.
const key = import.meta.env.VITE_POSTHOG_KEY;
const analytics = key && import('posthog-js')
    .then(({ default: posthog }) => {
        posthog.init(key, {
            api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com',
            person_profiles: 'identified_only',
        });
        return posthog;
    })
    .catch(() => null);

const STORAGE_KEY = 'danis_achievements';

export const AchievementsProvider = ({ children }) => {
    // Load completed achievements from local storage
    const [completed, setCompleted] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Wrzucamy do pule, ale ignorujemy 'corridor_enter' żeby tooltip wejściowy zawsze się pojawiał
                return parsed.filter(id => id !== 'corridor_enter');
            }
            return [];
        } catch {
            return [];
        }
    });

    // The ref prevents duplicate unlocks between renders during continuous scrolling.
    const completedRef = useRef(completed);

    // Currently displayed popup
    // Structure: { id: 'corridor_enter', status: 'pending' | 'completed' | 'hiding' }
    const [activePopup, setActivePopup] = useState(null);

    // Save to localStorage when completed changes
    useEffect(() => {
        const toSave = completed.filter(id => id !== 'corridor_enter');
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        } catch {
            // Achievements remain usable in this session if storage is blocked.
        }
    }, [completed]);

    const showTutorial = useCallback((id) => {
        // Only show if it's a valid achievement, not already completed, and no popup currently active
        // Also ensure we're not currently hiding another popup
        if (ACHIEVEMENTS[id] && !completed.includes(id) && (!activePopup || activePopup.status === 'hiding')) {
            // Slight delay to ensure previous hiding finished
            setTimeout(() => {
                setActivePopup({ id, status: 'pending' });
            }, 50);
        }
    }, [completed, activePopup]);

    const unlockAchievement = useCallback((id) => {
        // Use synchronous ref check to avoid 100x fires during continuous scroll events
        if (!completedRef.current.includes(id)) {
            completedRef.current = [...completedRef.current, id];

            setCompleted(completedRef.current);

            // Send event to PostHog
            const achievementData = ACHIEVEMENTS[id];
            if (achievementData && analytics) {
                analytics.then(client => client?.capture('achievement_unlocked', {
                    achievement_id: id,
                    achievement_title: achievementData.title,
                }));
            }

            setActivePopup(prev => {
                // If this is the current active popup, transition it to 'completed' then hide
                if (prev && prev.id === id) {
                    // Start timeouts for the hiding animations
                    setTimeout(() => {
                        setActivePopup(p => p && p.id === id ? { ...p, status: 'hiding' } : p);
                        setTimeout(() => {
                            setActivePopup(p => p && p.id === id ? null : p);
                        }, 500);
                    }, 2000);
                    return { ...prev, status: 'completed' };
                } else {
                    // Set as completed immediately to show unexpected unlock
                    setTimeout(() => {
                        setActivePopup(p => p && p.id === id ? { ...p, status: 'hiding' } : p);
                        setTimeout(() => {
                            setActivePopup(p => p && p.id === id ? null : p);
                        }, 500);
                    }, 3000);
                    return { id, status: 'completed' };
                }
            });
        }
    }, []);

    const hidePopup = useCallback(() => {
        if (activePopup && activePopup.status !== 'hiding') {
            setActivePopup(prev => prev ? { ...prev, status: 'hiding' } : null);
            setTimeout(() => {
                setActivePopup(null);
            }, 500);
        }
    }, [activePopup]);

    return (
        <AchievementsContext.Provider value={{
            completed,
            activePopup,
            showTutorial,
            unlockAchievement,
            hidePopup
        }}>
            {children}
        </AchievementsContext.Provider>
    );
};
