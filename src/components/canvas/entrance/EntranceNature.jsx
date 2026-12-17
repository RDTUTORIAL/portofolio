import { printArt } from '../../../config/texturePreloadList';
import useDecoration from '../../../hooks/useDecoration';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DoubleSide } from 'three';
import branchUrl from './art/branch.webp';
import leafUrl from './art/leaf.webp';
import birdUpUrl from './art/bird-up.webp';
import birdDownUrl from './art/bird-down.webp';

function Swallow({ elapsedRef }) {
    const up = useDecoration(birdUpUrl);
    const down = useDecoration(birdDownUrl);
    const body = useRef();
    const span = useThree(state => state.viewport.getCurrentViewport(state.camera, [0, 0, 22.9]).width + 1);
    useFrame((_, delta) => {
        if (!body.current || elapsedRef.current >= 6) return;
        elapsedRef.current += Math.min(delta, 0.1);
        const t = elapsedRef.current / 6;
        const bird = body.current;
        bird.visible = t > 0.1 && t < 1;
        if (!bird.visible) return;
        const progress = (t - 0.1) / 0.9;
        bird.position.x = (progress - 0.5) * span;
        bird.position.y = 2.63 + 0.19 * Math.sin(progress * 8) + 0.08 * Math.sin(progress * 20);
        bird.rotation.z = 0.13 * Math.cos(progress * 8);
        const wingsUp = Math.sin(elapsedRef.current * 23) > 0;
        bird.children[0].visible = wingsUp;
        bird.children[1].visible = !wingsUp;
    });
    if (!up || !down) return null;
    return (
        <group ref={body} position-z={0.9} visible={false}>
            <mesh position-y={0.08}>
                <planeGeometry args={[0.59, 0.51]} />
                <meshBasicMaterial map={up} transparent depthWrite={false} />
            </mesh>
            <mesh position-y={-0.13}>
                <planeGeometry args={[0.59, 0.42]} />
                <meshBasicMaterial map={down} transparent depthWrite={false} />
            </mesh>
        </group>
    );
}

export default function EntranceNature({ motion, flightTimeRef }) {
    const branch = useDecoration(printArt ? null : branchUrl);
    const leaf = useDecoration(leafUrl);
    const narrow = useThree(state => state.size.width / state.size.height < 0.75);
    const twig = useRef();
    const leaves = useRef();
    const time = useRef(0);
    useFrame((_, delta) => {
        const t = time.current += Math.min(delta, 0.1);
        if (twig.current) twig.current.rotation.z = 0.12 + Math.sin(t * 1.6) * 0.065;
        leaves.current?.children.forEach((item, i) => {
            const phase = (t / (6 + i * 0.62) + i * 0.38) % 1;
            const drift = Math.sin(phase * 9 + i) * 0.26;
            item.position.x = narrow
                ? -1.08 + drift + 0.18 * phase
                : -1.92 + (i % 3) * 0.38 + drift + 0.44 * phase;
            item.position.y = (narrow ? 2.83 : 2.1) - (narrow ? 4.83 : 4.1) * phase;
            item.rotation.z = phase * 4 + Math.sin(t * 1.7 + i) * 0.85;
            item.rotation.y = Math.sin(t * 2.3 + i) * 1.14;
            item.scale.setScalar(Math.min(1, phase * 10, (1 - phase) * 9));
        });
    });
    return <>
        {branch && <group ref={twig} position={narrow ? [-1.54, 1.94, 1.04] : [-2.31, 0.47, 1.04]}>
            <mesh position={[0.43, 0.53, 0]}>
                <planeGeometry args={[0.94, 1.14]} />
                <meshBasicMaterial map={branch} transparent depthWrite={false} />
            </mesh>
        </group>}
        {leaf && <group ref={leaves}>
            {Array.from({ length: motion.leaves }, (_, index) => (
                <mesh key={index} position-z={1.13 + (index % 3) * 0.12}>
                    <planeGeometry args={[0.095, 0.132]} />
                    <meshBasicMaterial map={leaf} color={printArt ? '#99c248' : '#ffffff'} transparent side={DoubleSide} depthWrite={false} />
                </mesh>
            ))}
        </group>}
        {motion.bird && <Swallow elapsedRef={flightTimeRef} />}
    </>;
}
