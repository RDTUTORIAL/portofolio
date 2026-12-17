import { useEffect, useState } from 'react';
import { preload } from 'react-dom';
import { useThree } from '@react-three/fiber';

import TextureWarmup from './TextureWarmup';
import { printArt } from '../../config/texturePreloadList';
import InfiniteCorridorManager from './corridor/InfiniteCorridorManager';
import EntranceDoors from './entrance/EntranceDoors';
import EmptyCorridor from './entrance/EmptyCorridor';
import TeleportRoom from './corridor/TeleportRoom';
import useInfiniteCamera from '../../hooks/useInfiniteCamera';
import SignSystem from './entrance/SignSystem';
import { useScene } from '../../context/SceneContext';
import { useSecrets } from '../../context/SecretsContext';

// Positioning:
// - Segment -1's SegmentDoors are at Z=15
// - Entrance doors at Z=22 (in front of segment doors)
// - Danis hero/avatar at Z≈5.5
// - Camera starts at Z=28, ends at Z=11 (in front of avatar)
const ENTRANCE_DOORS_Z = 22;

/**
 * Experience Component
 * 
 * Flow:
 * 1. Preloader fades out -> user sees 3D entrance doors
 * 2. Click doors -> they open + camera flies through
 * 3. Behind doors: infinite corridor with Danis
 */
const Experience = ({ onSceneReady, entranceReady }) => {
    // Use SceneContext for room state
    const { hasEntered, markEntered, isTeleporting, isInRoom, loadingRoom, teleportTarget } = useScene();

    // Use the map close or camera alignment time, without loading Studio at the gate.
    const wantsStudio = loadingRoom === 'studio' || teleportTarget === 'studio';
    useEffect(() => {
        if (!printArt || !wantsStudio) return;
        const { keyboardCloud, robotCloud, cat, smallRobot } = printArt.rooms.studio;
        for (const url of [keyboardCloud, robotCloud, cat, smallRobot]) {
            preload(url, { as: 'image', crossOrigin: 'anonymous' });
        }
        import('./rooms/Studio/StudioRoom').catch(() => {
            // RoomBoundary handles a failed import when the actual door opens.
        });
    }, [wantsStudio]);

    // Disable camera scroll when any overlay that steals scroll is open
    const { isDraftRoomOpen } = useSecrets();

    const { camera, gl, scene } = useThree();

    // Camera control - both scroll and parallax only work after entering
    // Disable during teleporting to prevent scroll interference
    const { setCameraOverride } = useInfiniteCamera({
        segmentLength: 80,
        scrollSpeed: 0.025,
        parallaxIntensity: 0.4,
        smoothing: 0.06,
        scrollEnabled: hasEntered && !isTeleporting && !isInRoom && !isDraftRoomOpen,
        parallaxEnabled: hasEntered && !isTeleporting && !isInRoom && !isDraftRoomOpen
    });

    const [prepared, setPrepared] = useState(!printArt);
    const [opening, setOpening] = useState(false);

    useEffect(() => {
        if (!prepared) return;
        // Compile the corridor while the entrance is visible. The closed doors
        // occlude it, so its geometry can stay out of the idle render loop.
        if (printArt) gl.compileAsync(scene, camera).catch(() => {
            // The renderer can still compile on first use.
        });
        onSceneReady();
    }, [onSceneReady, prepared, gl, scene, camera]);

    if (!prepared) return <TextureWarmup onReady={() => setPrepared(true)} />;

    return (
        <>
            {/* === EMPTY CORRIDOR (provides context during entrance) === */}
            {!hasEntered && (
                <EmptyCorridor camera={camera} />
            )}

            {/* === ENTRANCE DOORS (visible until entered) === */}
            {!hasEntered && (
                <EntranceDoors
                    position={[0, 0, ENTRANCE_DOORS_Z]}
                    isOpen={opening}
                    onOpening={() => setOpening(true)}
                    onComplete={markEntered}
                    ready={entranceReady}
                />
            )}

            {/* Separate SignSystem to avoid fragment nesting issues if any */}
            {!hasEntered && (
                <SignSystem position={[0, 0, ENTRANCE_DOORS_Z]} />
            )}

            {/* === INFINITE CORRIDOR (segment -1 SegmentDoors hidden during entrance) === */}
            <group visible={!printArt || opening || hasEntered}>
                <InfiniteCorridorManager
                    hideDoorsForSegments={hasEntered ? [] : [-1]}
                    clipSegmentNeg1={!hasEntered}
                    setCameraOverride={setCameraOverride}
                />
            </group>

            {/* === TELEPORT ROOM (renders room directly during teleportation) === */}
            <TeleportRoom />
        </>
    );
};

export default Experience;
