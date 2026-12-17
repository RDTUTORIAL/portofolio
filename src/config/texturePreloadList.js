import { isTouchDevice } from '../utils/deviceDetect';
import { corridorFloor, entranceArt, getPrintArt, illustratedStories } from './sceneArt';

export const compactEntrance = isTouchDevice() || window.innerWidth < 1000;

export const printArt = getPrintArt(compactEntrance);
export const facade = printArt ? { ...entranceArt, ...printArt.gate, tree: printArt.tree } : entranceArt;
// Only the narrow edge and the back are visible as the entrance swings open.
export const doorBack = compactEntrance || printArt ? '/textures/doors/door_back.webp' : '/textures/doors/door_back_left_sketch.webp';
export const doorEdge = compactEntrance || printArt ? '/textures/doors/pien_sketch.webp' : '/textures/doors/pien.webp';

export const initialArtwork = printArt ? [
    facade.left, facade.right, ...Object.values(printArt.doors),
] : [];

// Entrance scene textures
const ENTRANCE_TEXTURES = [
    // Doors
    '/textures/doors/frame_sketch.webp',
    ...(printArt ? [facade.wall, facade.sign, facade.planter] : Object.values(facade)),
    '/textures/doors/handle_left_sketch.webp',
    '/textures/doors/handle_right_sketch.webp',
    ...(printArt ? [] : ['/textures/doors/handle_left_painted.webp', '/textures/doors/handle_right_painted.webp']),
    doorBack, doorEdge,
    // Environment
    '/textures/entrance/stone-path.webp',
    '/textures/entrance/belka.webp',
    // Characters/Objects
    ...(printArt ? [] : [
        '/textures/entrance/cat_front_body.webp',
        '/textures/entrance/window_sketch.webp',
        '/textures/entrance/avatar_window.webp',
        '/textures/entrance/mouse_hanging.webp',
        '/textures/entrance/bug_sketch.webp',
    ]),
    '/textures/entrance/speech_bubble.webp',
    // Images
    '/images/ink-splash.webp',
];

// Configure repeat wrapping and cropped UVs on the meshes before uploading
// these maps. Warming them with the default sampler would allocate a second copy.
const TILED_TEXTURES = [
    '/textures/entrance/floor_paper.webp',
    '/textures/corridor/wall_texture.webp',
    corridorFloor,
    '/textures/corridor/texturadoprogow.webp',
    '/textures/corridor/texturadrewnadonozekbiurka.webp',
    '/textures/corridor/ceiling_texture.webp',
];

const CORRIDOR_TEXTURES = [
    // Double doors (end of corridor)
    '/textures/corridor/doors/frame_sketch.webp',
    ...(printArt ? [] : ['/textures/corridor/doors/doorrleft.webp', '/textures/corridor/doors/dorright.webp']),
    '/textures/corridor/doors/handle_left_sketch.webp',
    '/textures/corridor/doors/handle_right_sketch.webp',
    '/textures/corridor/doors/pien.webp',
    // Single side doors
    '/textures/corridor/doors/ramkasingledoors.webp',
    '/textures/corridor/doors/klamkadodrzwi.webp',
    '/textures/corridor/doors/backsingledoors.webp',
    ...(printArt ? [] : [
        '/textures/corridor/doors/drzwiprojekty.webp',
        '/textures/corridor/doors/doorstudio.webp',
        '/textures/corridor/doors/drzwiabout.webp',
        '/textures/corridor/doors/drzwikontakt.webp',
        '/textures/corridor/doors/drzwiprojekty_painted.webp',
        '/textures/corridor/doors/doorstudio_painted.webp',
        '/textures/corridor/doors/drzwiabout_painted.webp',
        '/textures/corridor/doors/drzwikontakt_painted.webp',
    ]),
    // Signs
    '/textures/corridor/pustatabliczka.webp',
    // Decorations
    '/textures/corridor/decorations/while_true_loop.webp',
    '/textures/corridor/decorations/coffee_debug.webp',
    '/textures/corridor/decorations/idea_process.webp',
    ...(printArt ? [] : [
        '/textures/corridor/decorations/paper_ball.webp',
        '/textures/corridor/decorations/paper_airplane.webp',
        '/textures/corridor/decorations/pencil.webp',
        '/textures/corridor/decorations/coffee_cup.webp',
    ]),
    '/textures/corridor/asap.webp',
    // CorridorDecorations - frames, furniture, lamps
    '/textures/corridor/ramkanazdjecieduza.webp',
    '/textures/corridor/ramkanazdjecieduza_painted.webp',
    '/textures/corridor/drzewkowdoniczce.webp',
    '/textures/corridor/kratkawentylacyjna.webp',
    '/textures/corridor/kwiatekwdoniczce.webp',
    '/textures/corridor/kratanalampy.webp',
    '/textures/corridor/bokilampy.webp',
    ...(printArt ? [] : ['/textures/corridor/gorastolika.webp']),
    '/textures/corridor/szafkaprzod.webp',
    '/textures/corridor/szafkaprzodgora.webp',
    ...(illustratedStories ? [] : [
        '/textures/corridor/rysuneknaobraz1.webp',
        '/textures/corridor/rysuneknaobrazek3.webp',
        '/textures/corridor/danis-at-work.webp',
    ]),
    '/textures/corridor/404_frame.webp',
    '/textures/corridor/found_frame.webp',
    '/textures/corridor/private_drafts_frame.webp',
    '/textures/corridor/private_drafts_frame_painted.webp',
    // DoorSection extras
    '/textures/corridor/strzalka.webp',
    '/textures/corridor/doors/door_back.webp',
    '/textures/corridor/doors/klamkadodrzwi_painted.webp',
];

// Start independent texture loads in parallel before the first Suspense render.
const canHover = window.matchMedia('(hover: hover)').matches;
const unpainted = path => !path.endsWith('_painted.webp');
export const warmupTextures = [
    ...(compactEntrance ? ENTRANCE_TEXTURES.filter(unpainted) : ENTRANCE_TEXTURES),
    ...(canHover ? CORRIDOR_TEXTURES : CORRIDOR_TEXTURES.filter(unpainted)),
];
export const initialTextures = [...warmupTextures, ...TILED_TEXTURES];
