// The print edition layers its own facade and characters over the sketchbook room geometry.
export const sketchbook = import.meta.env.MODE !== 'classic' && import.meta.env.MODE !== 'entrance';
export const illustratedStories = sketchbook || import.meta.env.MODE === 'entrance';
export const corridorFloor = sketchbook ? '/textures/sketchbook/floorboards.webp' : '/textures/corridor/kawalekpodlogi.webp';

// The preloader and the actual meshes must request exactly the same URLs.
export const entranceArt = sketchbook ? {
    left: '/textures/sketchbook/door-left.webp',
    right: '/textures/sketchbook/door-right.webp',
    leftPainted: '/textures/sketchbook/door-left_painted.webp',
    rightPainted: '/textures/sketchbook/door-right_painted.webp',
    wall: '/textures/sketchbook/brickwork.webp',
    sign: '/textures/sketchbook/danis-sign.webp',
    tree: '/textures/sketchbook/frangipani.webp',
    planter: '/textures/sketchbook/window-box.webp',
} : {
    left: '/textures/doors/door_left_sketch.webp',
    right: '/textures/doors/door_right_sketch.webp',
    leftPainted: '/textures/doors/door_left_painted.webp',
    rightPainted: '/textures/doors/door_right_painted.webp',
    wall: '/textures/entrance/wall_bricks_2.webp',
    sign: '/textures/entrance/sign.webp',
    tree: '/textures/entrance/tree_sketch.webp',
    planter: '/textures/entrance/pot_with_duck.webp',
};

export { getPrintArt } from '#print-art';
