// Six exposures per second. Holds give each gesture its own rhythm.
const poses = {
    gallery: [0, 0, 1, 2, 3, 3, 2, 1, 2, 3, 2, 1],
    studio:  [0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 3, 2, 1],
    about:   [0, 0, 1, 2, 2, 3, 3, 2, 1],
    contact: [0, 0, 0, 1, 2, 2, 3, 3, 3, 2, 1, 0],
};

export function roomCatFrame(room, seconds, reducedMotion) {
    if (reducedMotion) return 0;
    return poses[room][Math.floor((seconds % 3) * 6)] ?? 0;
}
