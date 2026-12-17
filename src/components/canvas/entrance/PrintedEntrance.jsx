import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import useDecoration from '../../../hooks/useDecoration';

function selectFrame(map, [columns, rows], index) {
    map.offset.set((index % columns) / columns, 1 - (1 + Math.floor(index / columns)) / rows);
}

const WAVE = [0, 1, 2, 3, 4, 4, 5, 4, 3, 2, 1];

export function PrintedWindow({ art, animate }) {
    const portrait = useThree(({ size }) => size.width / size.height < 0.8);
    const frame = useDecoration(portrait ? null : art.frame);
    const poses = useDecoration(art.url);
    const elapsed = useRef(0);
    useEffect(() => () => { document.body.style.cursor = 'auto'; }, []);

    useFrame((_, delta) => {
        if (!poses || (!portrait && !frame)) return;
        elapsed.current = animate ? (elapsed.current + Math.min(delta, 0.1)) % 4.6 : 0;
        selectFrame(poses, art.grid, animate ? WAVE[Math.floor(elapsed.current * 7)] ?? 0 : 4);
    });

    function greet() {
        if (animate && elapsed.current >= WAVE.length / 7) elapsed.current = 0;
    }

    // A narrow screen crops the side window. Peek over the sign instead.
    if (portrait) return poses && (
        <mesh position={[0, 2.53, 0.54]} onClick={greet}>
            <planeGeometry args={[0.98, 0.98]} />
            <meshBasicMaterial map={poses} map-repeat={[1 / art.grid[0], 1 / art.grid[1]]} transparent depthWrite={false} toneMapped={false} />
        </mesh>
    );
    if (!frame) return null;
    return (
        <group position={[2.47, 0, 0.2]}>
            <mesh>
                <planeGeometry args={[1.39, 1.28]} />
                <meshBasicMaterial color="#b4e1e0" />
            </mesh>
            {poses && (
                <mesh position={[0, -0.014, 0.012]}>
                    <planeGeometry args={[1.27, 1.27]} />
                    <meshBasicMaterial map={poses} map-repeat={[1 / art.grid[0], 1 / art.grid[1]]} transparent depthWrite={false} toneMapped={false} />
                </mesh>
            )}
            <mesh position-z={0.03}
                onPointerEnter={event => {
                    event.stopPropagation();
                    if (event.pointerType !== 'touch' && animate) {
                        document.body.style.cursor = 'pointer';
                        greet();
                    }
                }}
                onPointerLeave={() => { document.body.style.cursor = 'auto'; }}
                onClick={event => { event.stopPropagation(); greet(); }}
            >
                <planeGeometry args={[2.05, 2.05]} />
                <meshBasicMaterial map={frame} transparent alphaTest={0.25} toneMapped={false} />
            </mesh>
        </group>
    );
}

const GLANCE = [1, 2, 2, 3, 1, 0, 0, 1, 3, 2, 1, 1];

export function PrintedCat({ art, animate, touch }) {
    const sheet = useDecoration(art.url);
    const aspect = useThree(({ size }) => size.width / size.height);
    const size = Math.min(1.32, aspect * 1.68);
    // At z = 0.72 the visible half-width of the facade is about 3.05 × aspect.
    const x = -Math.min(1.56, 3.05 * aspect - 0.46 * size);
    const time = useRef(0);
    const lastX = useRef(0);
    const followUntil = useRef(0);
    useFrame(({ pointer }, delta) => {
        if (!sheet) return;
        if (animate) time.current += Math.min(delta, 0.1);
        if (!touch && lastX.current !== pointer.x) {
            lastX.current = pointer.x;
            followUntil.current = time.current + 1.2;
        }
        const look = pointer.x < -0.35 ? 0 : pointer.x > 0.25 ? 2 : 1;
        const glance = GLANCE[Math.floor(time.current * 3.5) % GLANCE.length];
        const frame = time.current < followUntil.current ? look : glance;
        selectFrame(sheet, art.grid, animate ? frame : 1);
    });
    if (!sheet) return null;
    return (
        <mesh renderOrder={1} position={[x, -1.75 + size * (193 / 224 - 0.5), 0.72]} raycast={() => null}>
            <planeGeometry args={[size, size]} />
            <meshBasicMaterial map={sheet} map-repeat={[1 / art.grid[0], 1 / art.grid[1]]} transparent depthWrite={false} toneMapped={false} />
        </mesh>
    );
}
