import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { MathUtils } from 'three';
import { role } from '../../../../data/profile';
import { useScene } from '../../../../context/SceneContext';
import { usePerformance } from '../../../../context/PerformanceContext';
import useDecoration, { useDecorationLoad } from '../../../../hooks/useDecoration';
import { advanceStory, greetingZ, newStory, START_DISTANCE } from './story';
import { compactEntrance } from '../../../../config/texturePreloadList';
import catUrl from '../../art/salah-cetak/lipat.webp';
import compactCatUrl from '../../art/salah-cetak/compact/lipat.webp';
import posesUrl from './danis.webp';
import shadeUrl from './shading.svg';
import signatureUrl from './signature.svg';
import Receipt from './Receipt';
import PaperCat from './PaperCat';

const FONT = '/fonts/CabinSketch-Bold.woff';

// Each 384px frame has 369px of artwork with the soles 7px above the base.
// At the group's half scale, the crouch is 1.42 units beside 2.5-unit doors.
const FRAME = 384;
const DRAWING_SCALE = 2.84 / 369;
const ARTIST_X = -1.46;

function Signature({ ink }) {
    return (
        <>
            {ink ? (
                <mesh>
                    <planeGeometry args={[3.08, 1.28]} />
                    <meshBasicMaterial map={ink} transparent toneMapped={false} />
                </mesh>
            ) : (
                <Text font={FONT} fontSize={0.96} color="#211e20">Danis</Text>
            )}
            <Text font={FONT} fontSize={0.223} color="#19181a" outlineWidth={0.002} outlineColor="#292828" position={[0.04, -0.74, 0]}>
                {role}
            </Text>
        </>
    );
}

// Remain mounted as the corridor recycles its segments. No input handlers or camera writes.
export default function Greeting({ segmentLength }) {
    const ink = useDecoration(signatureUrl);
    const shade = useDecoration(shadeUrl);
    const { texture: atlas, pending: catPending } = useDecorationLoad(compactEntrance ? compactCatUrl : catUrl);
    const poses = useDecoration(posesUrl);
    const { hasEntered, isTeleporting, isInRoom } = useScene();
    const { reducedMotion } = usePerformance();
    const aspect = useThree(state => state.size.width / state.size.height);
    const scene = useRef();
    const artist = useRef();
    const drawing = useRef();
    const slot = useRef([0, 169 * DRAWING_SCALE]);
    const title = useRef();
    const cat = useRef();
    const shadow = useRef();
    const story = useRef(newStory());
    const narrow = aspect < 0.88;
    // Leave room for the outstretched hand on tall phone screens.
    const greetingScale = Math.min(0.5, aspect * 0.9);

    useFrame(({ camera }, delta) => {
        const origin = greetingZ(camera.position.z, segmentLength);
        if (scene.current.position.z !== origin) {
            scene.current.position.z = origin;
            story.current = newStory({ fromBehind: camera.position.z < origin });
        }
        const state = story.current;
        const distance = camera.position.z - origin;
        state.visible = scene.current.visible = !isTeleporting && !isInRoom && distance > 0.2 && distance < 20;
        const paused = !hasEntered || !state.visible || !poses || catPending || !!document.querySelector('.map-panel.open');
        advanceStory(state, distance, Math.min(delta, 0.1), {
            paused, skip: isTeleporting || isInRoom, still: reducedMotion, autoplay: distance <= START_DISTANCE + 0.3,
        });
        if (!state.visible) return;

        // Leave the sightline down the corridor clear on the way past.
        const pass = !reducedMotion ? 1 - MathUtils.smoothstep(distance, 1.7, 4.2) : 0;
        title.current.position.x = narrow ? pass * 1.9 : 0.28 + pass * pass * 1.8;

        if (!poses) return;
        artist.current.position.x = ARTIST_X - pass * (narrow ? 1.25 : 0.7);
        // Swap the whole drawing. The printer sits slightly farther right
        // in the opening pose, so only the paper's attachment point moves.
        const { frame, jump, step } = state;
        drawing.current.map.offset.set((frame % 4) / 4, frame < 4 ? 0.5 : 0);
        slot.current[0] = artist.current.position.x + (frame === 0 ? 93 : 77) * DRAWING_SCALE;
        if (!atlas) return;
        const x = 1.02 + (narrow ? 0.8 : 1.02) * jump + 0.17 * step;
        const y = 4 * jump * (1 - jump) * 0.60 + 0.04 * Math.sin(Math.PI * step);
        const z = -0.21 - 0.94 * jump;
        cat.current.position.set(x, y, z);
        if (shadow.current) {
            shadow.current.position.set(x, 0, z);
            shadow.current.material.opacity = 0.74 - y * 0.61;
        }
    }, -1);

    return (
        <group ref={scene} position-y={-1.742}>
            <group ref={title} position={[0, 2.35, -0.14]} scale={narrow ? Math.min(0.66, aspect * 1.4) : 0.68}>
                <Signature ink={ink} />
            </group>
            {poses && (
                <group scale={greetingScale} position={narrow ? [0.065, 0, -0.42] : [0, 0, -0.16]}>
                    <group ref={artist} scale={DRAWING_SCALE}>
                        <mesh position={[0, FRAME / 2 - 7, 0]}>
                            <planeGeometry args={[FRAME, FRAME]} />
                            <meshBasicMaterial ref={drawing} map={poses} map-repeat={[0.25, 0.5]} transparent depthWrite={false} toneMapped={false} />
                        </mesh>
                        {shade && [-50, 58].map(x => (
                            <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                                <planeGeometry args={[166, 82]} />
                                <meshBasicMaterial map={shade} transparent opacity={0.9} depthWrite={false} />
                            </mesh>
                        ))}
                    </group>
                    {atlas && <Receipt story={story} slot={slot} cat={cat} />}
                    {atlas && shade && (
                        <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
                            <planeGeometry args={[1.68, 0.64]} />
                            <meshBasicMaterial map={shade} transparent depthWrite={false} />
                        </mesh>
                    )}
                    <group ref={cat}>
                        {atlas && <PaperCat story={story} atlas={atlas} />}
                    </group>
                </group>
            )}
        </group>
    );
}
