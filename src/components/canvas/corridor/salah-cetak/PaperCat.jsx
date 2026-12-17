import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CAT_POSES, CAT_SIZE, catFrame } from './story';

export default function PaperCat({ story, atlas }) {
    const drawing = useRef();
    useFrame(() => {
        if (!story.current.visible) return;
        const frame = catFrame(story.current);
        atlas.offset.set((frame % 4) / 4, frame < 4 ? 0.5 : 0);
        drawing.current.position.y = CAT_POSES[frame].center;
    });
    return (
        <mesh ref={drawing} raycast={() => null}>
            <planeGeometry args={[CAT_SIZE, CAT_SIZE]} />
            <meshBasicMaterial map={atlas} map-repeat={[0.25, 0.5]} transparent depthWrite={false} toneMapped={false} />
        </mesh>
    );
}
