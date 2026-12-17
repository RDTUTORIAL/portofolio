import { useEffect, useState } from 'react';
import { printArt } from '../../../config/texturePreloadList';

// The local GLBs contain only vertex colors, geometry and one unlit material.
// Each instance owns its resources, including a load that finishes after exit.
function dispose(model) {
    model.traverse(child => {
        if (!child.isMesh) return;
        child.geometry.dispose();
        child.material.dispose();
    });
}

export default function PaperModel({ url, fallback = null, ...props }) {
    const [model, setModel] = useState(null);
    useEffect(() => {
        let cancelled = false;
        let loaded;
        printArt.loadModel(url).then(scene => {
            if (cancelled) return dispose(scene);
            scene.traverse(child => { child.raycast = () => null; });
            loaded = scene;
            setModel(scene);
        }).catch(() => {
            // Decorative props must never block room entry or its controls.
            if (!cancelled) setModel(null);
        });
        return () => {
            cancelled = true;
            if (loaded) dispose(loaded);
        };
    }, [url]);
    return model ? <primitive object={model} {...props} /> : fallback;
}
