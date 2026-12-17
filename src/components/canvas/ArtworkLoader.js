import { useLoader } from '@react-three/fiber';
import { CanvasTexture, TextureLoader } from 'three';

// Suspense waits for the entire batch. A missing illustration must not prevent
// a visitor from opening the room or reading a card's title and description.
export class ArtworkLoader extends TextureLoader {
    load(url, onLoad, onProgress) {
        return super.load(url, onLoad, onProgress, () => {
            const paper = document.createElement('canvas');
            paper.width = paper.height = 4;
            const context = paper.getContext('2d');
            context.fillStyle = '#faf8ef';
            context.fillRect(0, 0, 4, 4);
            const fallback = new CanvasTexture(paper);
            fallback.userData.missing = true;
            onLoad(fallback);
        });
    }
}

export function useArtwork(url) {
    return useLoader(ArtworkLoader, url);
}
