// One scene instance per visit. Distance is measured along the corridor in world units.
export const START_DISTANCE = 5.5;

// Recycle one greeting at the midpoint between two passes, well outside the fog.
export function greetingZ(cameraZ, segmentLength) {
    const first = 11 - START_DISTANCE;
    return first + Math.round((cameraZ - first) / segmentLength) * segmentLength;
}

// The glasses adjustment starts at takeoff. Danis finishes his wave just
// after the cat lands. Repeated drawings hold a gesture for an extra beat.
const GREETING = [2, 3, 3, 4, 5, 6, 6, 5, 5, 6, 6, 5];
const WAVE = [5, 5, 6, 6, 5, 5, 6, 6, 5];
const FPS = 12;
const END = GREETING.length / FPS;

export function newStory({ fromBehind = false } = {}) {
    return {
        fromBehind, previousDistance: fromBehind ? 0 : START_DISTANCE,
        idle: 0, wait: 0,
        fold: 0, sinceTakeoff: 0, step: 0, closest: Infinity,
        get jump() {
            return Math.min(1, this.sinceTakeoff / 0.64);
        },
        get frame() {
            if (this.fold < 1) return this.fold > 0.09 ? 1 : 0;
            if (this.sinceTakeoff < END) return GREETING[Math.floor(this.sinceTakeoff * FPS)];
            return WAVE[Math.floor((this.idle - 3.2) * FPS)] ?? 7;
        },
    };
}

export function advanceStory(story, distance, seconds, { skip, paused, still, autoplay } = {}) {
    // Visiting a room can move the camera into the next loop without
    // showing it. Only finish a greeting that was already underway.
    if (paused && skip && !story.fold) return;
    if (story.fromBehind && !paused && !still && !skip) {
        const backingUp = distance > story.previousDistance + 0.0001;
        story.previousDistance = distance;
        if (backingUp && distance < START_DISTANCE - 0.05) return;
        story.fromBehind = false;
    }

    const missedLanding = !paused && story.jump < 1 && distance <= 1.6;
    if (skip || still || missedLanding) {
        story.fold = story.step = 1;
        story.sinceTakeoff = END;
        story.idle = 0;
        return;
    }
    if (paused) return;

    if (story.jump === 0) {
        // Walking can speed up the fold or pull the receipt back. At rest
        // the printer finishes by itself, including on touch-only screens.
        const progress = Math.max(0, (START_DISTANCE - distance) / 1.18);
        const retreat = distance > story.previousDistance + 0.0001;
        story.previousDistance = distance;
        story.wait = retreat ? 0 : story.wait + seconds;
        const automatic = autoplay && story.wait > 0.32 ? story.fold + seconds / 1.5 : 0;
        story.fold = Math.min(1, Math.max(progress, automatic));
        if (story.fold < 1) return;
    }

    // Once airborne, the cat always lands before it can react to a retreat.
    story.sinceTakeoff = Math.min(END, story.sinceTakeoff + seconds);
    if (autoplay && story.sinceTakeoff === END) story.idle = (story.idle + seconds) % 5.2;
    if (story.jump === 1 && story.step < 1) {
        story.closest = Math.min(distance, story.closest);
        // A visitor can walk several segments away. Save the reaction until
        // the cat is in view again, even if the direction changed far away.
        const returning = distance >= 3.25 && distance > story.closest + 0.2;
        if (story.step > 0 || returning) {
            story.step = Math.min(1, story.step + seconds / 0.34);
        }
    }
}

export function catFrame({ fold, jump, step, idle = 0 }) {
    if (jump >= 1) {
        const lookingBack = step >= 0.5;
        const glance = idle > 0.8 && idle < 2.4;
        return lookingBack !== glance ? 7 : 6;
    }
    if (jump > 0) return jump < 0.8 ? 4 : 5;
    if (fold >= 0.86) return 3;
    if (fold >= 0.48) return 2;
    return fold >= 0.18 ? 1 : 0;
}

// Markers in the 320px master cells, shared with the downsampled sheet.
export const CAT_SIZE = 1.64;
const BASELINE = [258, 258, 256, 256, 247, 261, 262, 262];
const TAIL = [[22, 205], [21, 205], [30, 201], [29, 202]];
export const CAT_POSES = BASELINE.map((ground, frame) => ({
    center: (ground / 320 - 0.5) * CAT_SIZE,
    tail: TAIL[frame] && [
        (TAIL[frame][0] / 320 - 0.5) * CAT_SIZE,
        (ground - TAIL[frame][1]) / 320 * CAT_SIZE,
    ],
}));
