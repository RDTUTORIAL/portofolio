import { useEffect, useState } from 'react';
import { SRGBColorSpace, TextureLoader } from 'three';

// These cutouts are independent of the scene's Suspense and readiness signal.
// A missing asset leaves only its own decoration out of the scene.
export default function useDecoration(url) {
    return useDecorationLoad(url).texture;
}

// The receipt waits for its cat sheet, but must still play after a load error.
export function useDecorationLoad(url) {
    const [result, setResult] = useState(null);
    useEffect(() => {
        if (!url) return;
        let active = true;
        const map = new TextureLoader().load(url, loaded => {
            if (!active) return;
            loaded.colorSpace = SRGBColorSpace;
            setResult({ url, texture: loaded });
        }, undefined, () => {
            if (active) setResult({ url, texture: null });
        });
        return () => {
            active = false;
            map.dispose();
        };
    }, [url]);
    const pending = !!url && result?.url !== url;
    return { pending, texture: pending || !url ? null : result.texture };
}
