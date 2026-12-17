import { useMemo } from 'react';
import { SRGBColorSpace } from 'three';
import { useScene } from '../../../context/SceneContext';
import { printArt } from '../../../config/texturePreloadList';

// From the top of the sky to the horizon and the ground.
const skies = {
    gallery: ['#51b9ed', '#ffe2a5', '#f79c64'],
    studio: ['#152653', '#236294', '#47b2b4'],
    about: ['#3fa9ee', '#96e1ff', '#fff2cd'],
    contact: ['#e47483', '#ffd584', '#53c5c9'],
};

export default function RoomSky({ blueprint }) {
    const { currentRoom, loadingRoom, failedRoom } = useScene();
    // The Studio is visible through the opening door, before it accepts input.
    const enteringStudio = loadingRoom === 'studio' && !failedRoom;
    const skyRoom = currentRoom ?? (enteringStudio ? 'studio' : null);
    const sky = printArt && !blueprint && skies[skyRoom];
    const backdrop = useMemo(() => {
        if (!sky) return null;
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, sky[0]);
        gradient.addColorStop(0.48, sky[1]);
        gradient.addColorStop(1, sky[2]);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return canvas;
    }, [sky]);
    // Keep the vanishing point light behind the corridor's ink lettering.
    const blueprintFog = skyRoom ? '#08192a' : '#c1d9f3';
    const horizon = blueprint ? blueprintFog : sky?.[1] ?? (printArt ? '#ffedcc' : '#fafafa');

    return (
        <>
            {backdrop
                ? <canvasTexture key={skyRoom} attach="background" args={[backdrop]} colorSpace={SRGBColorSpace} />
                : <color attach="background" args={[horizon]} />}
            <fog attach="fog" args={[horizon, 15, blueprint ? 70 : 50]} />
        </>
    );
}
