import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { printArt } from '../../../config/texturePreloadList';
import { usePerformance } from '../../../context/PerformanceContext';
import useDecoration from '../../../hooks/useDecoration';
import { roomCatFrame } from './roomCatFrame';

export default function RoomCat({ room, width, depthWrite = false, ...props }) {
    const map = useDecoration(printArt.rooms[room].cat);
    const { reducedMotion } = usePerformance();
    const elapsed = useRef(0);
    const material = useRef();

    useFrame((_, delta) => {
        if (!material.current) return;
        elapsed.current += Math.min(delta, 0.1);
        material.current.map.offset.set(roomCatFrame(room, elapsed.current, reducedMotion) / 4, 0);
    });

    if (!map) return null;
    return (
        <mesh {...props} raycast={() => null}>
            <planeGeometry args={[width, width]} />
            <meshBasicMaterial ref={material} map={map} map-repeat={[0.25, 1]} transparent depthWrite={depthWrite}
                alphaTest={depthWrite ? 0.25 : 0.02} toneMapped={false} />
        </mesh>
    );
}
