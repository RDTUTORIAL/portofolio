import { createContext, useContext } from 'react';

export const AchievementsContext = createContext();

export const ACHIEVEMENTS = {
    corridor_enter: { id: 'corridor_enter', label: 'Click a door to enter', title: 'Explorer' },
    corridor_explore: { id: 'corridor_explore', label: 'Scroll to explore the corridor', title: 'Wanderer' },
    about_fly: { id: 'about_fly', label: 'Scroll to fly through my story', title: 'Sky Walker' },
    studio_interact: { id: 'studio_interact', label: 'Drag to rotate and browse', title: 'Director' },
    gallery_inspect: { id: 'gallery_inspect', label: 'Click project to inspect', title: 'Art Critic' },
    contact_choose: { id: 'contact_choose', label: 'Find a contact method', title: 'Sociable' },
    secret_hunter: { id: 'secret_hunter', label: 'Find your first secret clue', title: 'Curiosity Spark' },
    blueprint_unlocked: { id: 'blueprint_unlocked', label: 'Find enough clues to unlock Blueprint Mode', title: 'Blueprint Vision' },
    draft_room: { id: 'draft_room', label: 'Open the full hidden archive', title: 'Draft Room Archivist' }
};

export const useAchievements = () => useContext(AchievementsContext);
