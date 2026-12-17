import { useLayoutEffect, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import { initialArtwork, warmupTextures } from '../../config/texturePreloadList';
import { ArtworkLoader } from './ArtworkLoader';
import { colorTexture } from './textures';

// Use the same individual cache keys as the meshes. Requesting an array
// from useLoader would create another copy of each texture.
function PendingMap({ loader, url, queue }) {
    const map = useLoader(loader, url);
    useLayoutEffect(() => {
        queue.current.add(map);
    }, [map, queue]);
    return null;
}

export default function TextureWarmup({ onReady }) {
    const queue = useRef(new Set());
    useFrame(({ gl }) => {
        // Yield to the loading animation between uploads, even on slow GPUs.
        const deadline = performance.now() + 11;
        for (const texture of queue.current) {
            // R3F normally marks these color maps as sRGB at material attachment.
            colorTexture(texture);
            gl.initTexture(texture);
            queue.current.delete(texture);
            if (performance.now() >= deadline) return;
        }
        onReady();
    });

    return (
        <>
            {warmupTextures.map(url => <PendingMap key={url} url={url} loader={TextureLoader} queue={queue} />)}
            {initialArtwork.map(url => <PendingMap key={url} url={url} loader={ArtworkLoader} queue={queue} />)}
        </>
    );
}
