import RoomCat from '../../art/RoomCat';
import { printArt } from '../../../../config/texturePreloadList';
import PaperModel from '../../art/PaperModel';
import Illustration from '../../art/Illustration';
import { usePerformance } from '../../../../context/PerformanceContext';
import { sketchbook } from '../../../../config/sceneArt';
import RoomNotes from '../RoomNotes';
import desk from '../../art/desk.webp';
import { useRef, useState, useEffect, useLayoutEffect, useMemo, useCallback, memo } from 'react';
import { useFrame, useThree, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { CONTENT_DATA, PLATFORM_CONFIG, getLatestContent } from './contentData';
import { useScene } from '../../../../context/SceneContext';
import { useAchievements } from '../../../../context/AchievementsContext';
import { TextureLoader } from 'three';
import { ArtworkLoader } from '../../ArtworkLoader';
import { colorTexture } from '../../textures';
import FloatingCodeParticles from './FloatingCodeParticles';
import { PositionalAudio, RoundedBox, Text } from '@react-three/drei';
import { useAudio } from '../../../../context/AudioManager';
import '../../shaders/RevealMaterial';
import { isTouchDevice } from '../../../../utils/deviceDetect';
import { usePaintMaterial } from '../Gallery/usePaintMaterial';
import { useSecrets } from '../../../../context/SecretsContext';
import { SECRET_IDS } from '../../../../data/secretContent';
import { BLUEPRINT_THEME } from '../../../../utils/blueprintTheme';
import { studioCloudLift } from '../../../../utils/sceneMotion';
import { isDraftRoomBlockingSceneInput } from '../../../../utils/modalState';

// ============================================
// ⚙️ PAINT CONFIGURATION - TWEAK HERE (Skąd-Dokąd)
// Edytuj te wartości, aby zmienić kierunek i zakres animacji wejścia
// ============================================
const isBlueprintMode = () => typeof document !== 'undefined' && document.documentElement.classList.contains('blueprint-mode');

const prints = printArt?.rooms.studio;
const enamel = { tv: '#f08349', monitor: '#73bce7', phone: '#44cebf' };

function StudioClouds({ visible, onTerminalClick }) {
    const { tier, reducedMotion } = usePerformance();
    const aspect = useThree(({ size }) => size.width / size.height);
    const keyboard = useRef();
    const robot = useRef();
    const portrait = aspect < 0.8;
    const size = portrait ? 0.69 * aspect : Math.min(1, aspect / 1.5);

    useFrame(({ clock }) => {
        if (!visible) return;
        const t = clock.elapsedTime;
        // Move each passenger and its cloud together, independently of the carousel.
        keyboard.current.position.y = studioCloudLift(t, false, reducedMotion);
        robot.current.position.y = studioCloudLift(t, true, reducedMotion);
    });

    const smallRobot = <Illustration url={prints.smallRobot} width={1.14} position={[0, 0.49, 0]} />;
    return (
        <group visible={visible}>
            <group position={portrait ? [-3.3 * size, 0.24, -8.1] : [-4.65 * size, 1.05, -10.8]} scale={size}>
                <group ref={keyboard}>
                    <Illustration url={prints.keyboardCloud} width={3.2} position-z={-0.14} />
                    <RoomCat room="studio" width={1.84} position={[0, 0.88, 0]} />
                </group>
            </group>
            <group position={portrait ? [3.26 * size, 0.48, -8.1] : [4.46 * size, 2.58, -9.8]} scale={size}>
                <group ref={robot}>
                    <Illustration url={prints.robotCloud} width={2.94} position-z={-0.15} />
                    <group position={[0, 0.45, 0]}>
                        {tier === 'LOW' ? smallRobot : (
                            <PaperModel url={prints.model} scale={1.08} rotation-y={-0.43} fallback={smallRobot} />
                        )}
                    </group>
                    {visible && <HiddenTerminalSecret onClick={onTerminalClick}
                        position={[-0.09, -0.13, 0.12]} scale={portrait ? 1.82 : 1.18} />}
                </group>
            </group>
        </group>
    );
}

const HiddenTerminalSecret = ({ onClick, ...props }) => (
    <group {...props}>
        <RoundedBox args={[1.1, 0.36, 0.09]} radius={0.044} smoothness={2}>
            <meshBasicMaterial color={isBlueprintMode() ? BLUEPRINT_THEME.background : '#19293d'} />
        </RoundedBox>
        {[-0.47, 0.47].map(x => (
            <mesh key={x} position={[x, 0, 0.048]}>
                <circleGeometry args={[0.024, 8]} />
                <meshBasicMaterial color="#ffc459" toneMapped={false} />
            </mesh>
        ))}
        <Text
            position={[0, 0, 0.06]}
            fontSize={0.21}
            material-toneMapped={false}
            color={isBlueprintMode() ? BLUEPRINT_THEME.paper : '#9df7dc'}
            anchorX="center"
            anchorY="middle"
            font="/fonts/CabinSketch-Bold.woff"
        >
            danis.log
        </Text>
        {onClick && <mesh position={[0, 0, 0.12]} onPointerDown={onClick}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
            <planeGeometry args={[1.18, 0.7]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>}
    </group>
);

const STUDIO_PAINT_CONFIG = {
    dirX: 0.0,
    dirY: -1.0,    // Kierunek: od góry (-1) do dołu
    dirZ: 0.0,
    startDist: -10.0, // Początek fali
    endDist: 10.0,   // Koniec fali
    noiseAxes: 'xz'  // Płaszczyzna szumu
};

// ============================================
// ⚙️ AUDIO SETTINGS - TWEAK HERE
// Edytuj te wartości, aby zmienić głośność i zasięg słyszalności szumu monitorów
// ============================================
const AUDIO_SETTINGS = {
    volume: 1,
    distance: 2,
    rolloff: 1.0
};

// ============================================
// CONFIG - Adjust these values as needed
// ============================================
const CAMERA_Y_OFFSET = -6; // Negative = camera lower, Positive = camera higher
const CAMERA_ZOOM_DISTANCE = 3; // Distance from monitor front when zoomed in
const CAMERA_PAN_RIGHT = 1; // How far camera moves right after zoom (for content panel space)
const TOWER_RADIUS = 2.2; // All monitors at same distance from center (smaller = narrower)
const MONITORS_PER_RING = 4; // How many monitors per vertical level
const MIN_LOOP_RINGS = 6; // Repeat content enough times to fill the full vertical loop
const FALL_SPEED = 0.3; // How fast monitors fall down
const TOWER_HEIGHT = 12; // Total visible height of tower
const VERTICAL_SPACING = 2.5; // Space between monitor rings
const TOWER_Y_START = -5; // Starting Y offset for tower (negative = lower) -> CONTROLS HEIGHT (UP/DOWN)
const TOWER_Z_START = -10; // Starting Z position (negative = further away) -> CONTROLS DISTANCE

// BoxGeometry face order excluding the project screen (+Z).
const SHELL_SIDES = {
    monitor: ['right', 'left', 'top', 'bottom', 'back'],
    tv: ['side', 'side', 'top', 'bottom', 'back'],
    phone: ['side', 'side', 'side', 'side', 'back'],
};

function shellTextures(shape) {
    const sides = SHELL_SIDES[shape];
    const shellPaths = [...new Set(sides)].map(side => {
        const folder = sketchbook && side === 'back' ? 'sketchbook' : 'studio';
        return `/textures/${folder}/${shape}_${side}.webp`;
    });
    const paintedShell = shellPaths.map(path => path.replace('.webp', '_painted.webp'));
    return { shellPaths, paintedShell };
}

// The chunk is lazy. Start fronts and shared shells together when it arrives,
// using the same loader and cache keys as MonitorBlock below.
if (prints) {
    for (const shape of Object.keys(SHELL_SIDES)) {
        useLoader.preload(ArtworkLoader, shellTextures(shape).paintedShell);
    }
    for (const item of CONTENT_DATA) {
        useLoader.preload(ArtworkLoader, [item.paintedFrontTexture]);
    }
}

const StudioRoom = ({ showRoom, onReady, isExiting }) => {
    const groupRef = useRef();
    const towerRef = useRef();
    const { camera, size } = useThree();
    const { motion, reducedMotion } = usePerformance();
    const { openOverlay, overlayContent, isTeleporting, exitRequested, currentRoom } = useScene();
    const interactive = currentRoom === 'studio' && !isExiting && !isTeleporting && !exitRequested;
    const towerTween = useRef(null);
    const cameraTween = useRef(null);
    useLayoutEffect(() => {
        if (!interactive) return;
        return () => {
            towerTween.current?.kill();
            cameraTween.current?.kill();
        };
    }, [interactive]);

    // Responsive camera parameters based on PIXEL width
    const responsiveParams = useMemo(() => {
        const isMobile = size.width < 768; // Standard mobile breakpoint
        const isTablet = size.width < 1024 && size.width >= 768;


        return {
            zoomDistance: isMobile ? 2 : isTablet ? 3 : CAMERA_ZOOM_DISTANCE,
            panRight: isMobile ? 0 : isTablet ? 0.5 : Math.max(0.3, (size.width / 1920) * CAMERA_PAN_RIGHT),
            panDown: isMobile ? 9.7 : 0, // Positive = camera DOWN = monitor at TOP
            yOffset: isMobile ? 2.5 : isTablet ? -3 : CAMERA_Y_OFFSET,
            towerRadius: isMobile ? 1.5 : (isTablet ? 1.8 : TOWER_RADIUS),
            isMobile, // Pass through boolean
        };
    }, [size.width]);

    // Store original camera position for reset
    const originalCameraY = useRef(null);
    const originalCameraZ = useRef(null);
    const originalCameraX = useRef(null);

    // State
    const isDraggingRef = useRef(false);
    const lastXRef = useRef(0);
    const dragDistance = useRef(0); // Changed to ref to prevent 100x/sec re-renders on drag

    // Physics
    const rotationVelocity = useRef(0);
    const autoRotationSpeed = useRef(0.12); // Now a ref to support changing direction
    const DRAG_SENSITIVITY = 0.008; // Increased from 0.005
    const FRICTION = 0.98; // Increased from 0.95 (longer spin)

    // Vertical Fall Physics
    const fallSpeed = useRef(reducedMotion ? 0 : FALL_SPEED); // Start with default
    const BASE_FALL_SPEED = FALL_SPEED;
    const SCROLL_SENSITIVITY = 0.006; // Tripled from 0.002
    const SWIPE_SENSITIVITY = 0.005; // Adjusted
    const SPEED_DECAY = 0.985; // Slower return to normal (was 0.96)

    // Content State
    const [selectedMonitor, setSelectedMonitor] = useState(null);
    const [isAnimating, setIsAnimating] = useState(false);

    const { discoverSecret } = useSecrets();

    const handleHiddenTerminalClick = useCallback((e) => {
        e.stopPropagation();
        if (!interactive) return;
        document.body.style.cursor = 'auto';
        discoverSecret(SECRET_IDS.STUDIO_TERMINAL);
        openOverlay({
            title: 'Builder Notes',
            layout: 'note',
            date: 'Hidden Layer',
            description: 'I explore widely, but I try to build with discipline. Curiosity starts the process. Systems thinking keeps it useful.',
            url: '#',
            platformConfig: {
                label: 'SECRET',
                color: '#1a1a1a',
                icon: '⌘'
            }
        });
    }, [interactive, discoverSecret, openOverlay]);

    // Achievements Context
    const { unlockAchievement, hidePopup } = useAchievements();
    const { globalVolume, isMuted } = useAudio();
    const effectiveVolume = isMuted ? 0 : AUDIO_SETTINGS.volume * globalVolume;

    const audioRef = useRef();
    useEffect(() => {
        if (audioRef.current && audioRef.current.setVolume) {
            audioRef.current.setVolume(effectiveVolume);
        }
    }, [effectiveVolume]);

    useEffect(() => {
        if (isExiting || isTeleporting) {
            hidePopup();
        }
    }, [isExiting, isTeleporting, hidePopup]);

    // ===== PAINT TRANSITION (top-to-bottom) =====
    const { onBeforeCompile: paintOnBeforeCompile, animatePaint, resetPaint, uniformsData: paintUniforms, updateRoomOrigin } = usePaintMaterial(STUDIO_PAINT_CONFIG);

    const wasTeleportedRef = useRef(false);
    useEffect(() => {
        if (isTeleporting) wasTeleportedRef.current = true;
    }, [isTeleporting]);

    useEffect(() => {
        if (showRoom) {
            if (reducedMotion || wasTeleportedRef.current || isTeleporting) {
                resetPaint(1);
            } else {
                resetPaint();
                // Bring the tower into view while the door swings open.
                if (prints) animatePaint(0, 0.85);
                else animatePaint(0.2, 2.5);
            }
        } else {
            resetPaint(1);
        }
    }, [showRoom, isTeleporting, reducedMotion, animatePaint, resetPaint]);

    const latestContent = getLatestContent();

    // Monitor Y offsets for falling animation (mutable)
    const monitorOffsets = useRef([]);
    // Refs to monitor meshes for direct position updates (avoids 28 useFrame hooks)
    const monitorRefs = useRef([]);

    // Track tower state for floating particles parallax (REFS not state!)
    const particleTowerRotation = useRef(0);
    const particleFallOffset = useRef(0);

    // Track if we've signaled ready
    const hasSignaledReady = useRef(false);
    const frameCount = useRef(0);
    const FRAMES_TO_WAIT = 5; // Wait for 5 actual render frames

    // Real render-based ready detection - count actual rendered frames
    useFrame(() => {
        // Update room origin for paint shader
        updateRoomOrigin(groupRef);

        if (hasSignaledReady.current) return;

        frameCount.current++;

        // After N frames have been rendered, we know GPU has drawn the content
        if (frameCount.current >= FRAMES_TO_WAIT) {
            hasSignaledReady.current = true;
            onReady?.();
        }
    });

    // Build cylindrical tower - all monitors at same radius, shuffled content, staggered heights
    const [shuffledContent] = useState(() => [...CONTENT_DATA].sort(() => 0.5 - Math.random()));
    const monitorData = useMemo(() => {
        const items = [];

        // Repeat the project list so the vertical stream is always full, even
        // when Studio has fewer unique projects than the old placeholder data.
        const totalMonitors = Math.max(
            shuffledContent.length,
            MONITORS_PER_RING * MIN_LOOP_RINGS
        );
        const ringsNeeded = Math.ceil(totalMonitors / MONITORS_PER_RING);

        let contentIndex = 0;
        const currentRadius = responsiveParams.towerRadius;

        for (let ring = 0; ring < ringsNeeded && contentIndex < totalMonitors; ring++) {
            const angleStep = (Math.PI * 2) / MONITORS_PER_RING;
            const angleOffset = ring % 2 === 0 ? 0 : angleStep / 2; // Offset alternate rings

            for (let i = 0; i < MONITORS_PER_RING && contentIndex < totalMonitors; i++) {
                const sourceItem = shuffledContent[contentIndex % shuffledContent.length];
                const contentItem = {
                    ...sourceItem,
                    id: `${sourceItem.id}-loop-${contentIndex}`
                };
                const platform = PLATFORM_CONFIG[contentItem.platform];
                const angle = i * angleStep + angleOffset;

                const x = Math.cos(angle) * currentRadius;
                const z = Math.sin(angle) * currentRadius;

                // Staggered Y - base + random jitter for organic look
                const baseY = ring * VERTICAL_SPACING;
                const yJitter = (Math.sin(contentIndex * 1.7) + Math.cos(contentIndex * 2.3)) * 0.4; // Pseudo-random
                const finalY = baseY + yJitter;

                let width, height, depth;
                switch (platform.shape) {
                    case 'tv':
                        width = 1.6; height = 1.187; depth = 1.0; // Legacy 1.348 ratio
                        break;
                    case 'monitor':
                        width = 1.6; height = 1; depth = 0.15; // Legacy 1.835 ratio
                        break;
                    case 'phone':
                        width = 0.6; height = 1.139; depth = 0.1; // Legacy 0.527 ratio
                        break;
                    default:
                        width = 1.4; height = 1.0; depth = 0.6;
                }

                items.push({
                    ...contentItem,
                    index: contentIndex,
                    x,
                    baseY: finalY, // Staggered Y position
                    z,
                    width, height, depth,
                    angle: angle,
                    rot: -angle + Math.PI / 2,
                    platformConfig: platform,
                    isLatest: contentItem.id === latestContent.id,
                });

                contentIndex++;
            }
        }

        // Pre-compute totalHeight for seamless loop (avoid calculating in useFrame)
        const minBaseY = items.length > 0 ? Math.min(...items.map(m => m.baseY)) : 0;
        const maxBaseY = items.length > 0 ? Math.max(...items.map(m => m.baseY)) : 0;
        // Make sure we have a baseline height so monitors don't instantly teleport if there's only 1 row
        const totalHeight = Math.max(VERTICAL_SPACING * 3, maxBaseY - minBaseY + VERTICAL_SPACING);

        return { items, totalHeight };
    }, [latestContent.id, responsiveParams.towerRadius, shuffledContent]);

    // Destructure for easier access
    const monitors = monitorData.items;
    useLayoutEffect(() => {
        monitorOffsets.current = monitors.map(() => 0);
    }, [monitors]);
    const totalHeight = monitorData.totalHeight;

    // Need a ref for lastY too
    const lastYRef = useRef(0);

    // --- INTERACTION ---
    const handlePointerDown = (e) => {
        if (!interactive || isAnimating) return;
        // e.preventDefault(); // Might block scroll, good for custom drag
        e.stopPropagation(); // Stop bubbling

        isDraggingRef.current = true;
        lastXRef.current = e.clientX;
        lastYRef.current = e.clientY; // Store init Y
        dragDistance.current = 0;
        rotationVelocity.current = 0;

        // Disable auto-rotate immediately
        document.body.style.cursor = 'grabbing';
    };

    const handlePointerUp = useCallback(() => {
        isDraggingRef.current = false;
        document.body.style.cursor = 'auto';
    }, []);

    const handlePointerMove = useCallback((e) => {
        if (isDraftRoomBlockingSceneInput()) return;
        if (!isDraggingRef.current || !towerRef.current || isAnimating) return;

        const clientX = e.clientX || (e.touches && e.touches[0]?.clientX);
        const clientY = e.clientY || (e.touches && e.touches[0]?.clientY);

        if (!clientX || !clientY) return;

        const deltaX = clientX - lastXRef.current;
        const deltaY = clientY - lastYRef.current;

        lastXRef.current = clientX;
        lastYRef.current = clientY;

        dragDistance.current += Math.abs(deltaX) + Math.abs(deltaY);

        // HORIZONTAL -> Rotation
        if (Math.abs(deltaX) > 1) {
            autoRotationSpeed.current = Math.sign(deltaX) * 0.12;
        }
        rotationVelocity.current = deltaX * DRAG_SENSITIVITY;
        towerRef.current.rotation.y += rotationVelocity.current;

        // VERTICAL -> Fall Speed
        fallSpeed.current += deltaY * SWIPE_SENSITIVITY;

        unlockAchievement('studio_interact');
    }, [isAnimating, unlockAchievement]);

    // Wheel Listener for Desktop
    useEffect(() => {
        const handleWheel = (e) => {
            if (!interactive || overlayContent || isDraftRoomBlockingSceneInput()) return;
            // e.deltaY > 0 means scroll DOWN.
            // Scroll DOWN -> Monitors go DOWN (Speed +).
            // Scroll UP -> Monitors go UP (Speed -).
            fallSpeed.current += e.deltaY * SCROLL_SENSITIVITY;
            unlockAchievement('studio_interact');
        };

        window.addEventListener('wheel', handleWheel);
        return () => window.removeEventListener('wheel', handleWheel);
    }, [interactive, overlayContent, unlockAchievement]);

    // Global Event Listeners for seamless drag
    useEffect(() => {
        window.addEventListener('pointerup', handlePointerUp);
        window.addEventListener('pointermove', handlePointerMove);
        // Also touch events for mobile if pointer events fail (though React usually patches)
        window.addEventListener('touchend', handlePointerUp);
        window.addEventListener('touchmove', handlePointerMove); // Native touchmove

        return () => {
            window.removeEventListener('pointerup', handlePointerUp);
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('touchend', handlePointerUp);
            window.removeEventListener('touchmove', handlePointerMove);
        };
    }, [handlePointerUp, handlePointerMove]);

    // STEP 1 ONLY: Rotate tower to center the clicked monitor
    const handleMonitorClick = useCallback((item) => {
        // A press on danis.log hides the cloud. Its release can hit a monitor
        // behind it, so only accept gestures that began on the tower itself.
        if (!interactive || !isDraggingRef.current || dragDistance.current > 5 || isAnimating || !towerRef.current) return;

        setIsAnimating(true);
        setSelectedMonitor(item);
        rotationVelocity.current = 0;

        unlockAchievement('studio_interact');

        // Monitor's facing rotation (item.rot = -angle + PI/2)
        // Monitor's screen faces local +Z, rotated by item.rot
        // Tower rotated by towerRotation
        // World facing = item.rot + towerRotation
        // We want world facing = 0 (toward camera at +Z)
        // So: towerRotation = -item.rot

        const monitorFacingRotation = item.rot;
        let targetRotation = -monitorFacingRotation;

        // Normalize current rotation
        let currentRotation = towerRef.current.rotation.y % (Math.PI * 2);
        if (currentRotation < 0) currentRotation += Math.PI * 2;

        // Normalize target
        while (targetRotation < 0) targetRotation += Math.PI * 2;
        targetRotation = targetRotation % (Math.PI * 2);

        // Find shortest path from current to target
        let delta = targetRotation - currentRotation;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;

        // Final target = current + shortest delta
        const finalRotation = towerRef.current.rotation.y + delta;


        // STEP 1: Animate tower rotation
        towerTween.current = gsap.to(towerRef.current.rotation, {
            y: finalRotation,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                // STEP 2: After rotation, move camera Y to center on monitor
                // Store original camera Y if not stored
                if (originalCameraY.current === null) {
                    originalCameraY.current = camera.position.y;
                }

                // Monitor's world Y position
                // Group is at y=-1.2, tower at y=0 relative to group
                // Monitor's current Y = baseY + offset
                const monitorCurrentY = item.baseY + (monitorOffsets.current[item.index] || 0);
                const monitorWorldY = -1.2 + monitorCurrentY + responsiveParams.yOffset;

                // STEP 3: Move camera FORWARD (in the direction it's looking)
                // Store original camera position if not stored
                if (originalCameraZ.current === null) {
                    originalCameraZ.current = camera.position.z;
                    originalCameraX.current = camera.position.x;
                }

                // Get camera's forward direction
                const forward = new THREE.Vector3();
                camera.getWorldDirection(forward);

                // Get camera's right direction (cross product of forward and up)
                const up = new THREE.Vector3(0, 1, 0);
                const right = new THREE.Vector3();
                right.crossVectors(forward, up).normalize();

                // STEP 3 & 4: Move camera forward + right/down (using responsive values)
                const zoomDist = responsiveParams.zoomDistance;
                const panRight = responsiveParams.panRight;
                const panDown = responsiveParams.panDown;

                const targetX = camera.position.x + forward.x * zoomDist + right.x * panRight;
                const targetZ = camera.position.z + forward.z * zoomDist + right.z * panRight;
                const targetY = monitorWorldY - panDown; // Pan down moves camera down = monitor at top


                cameraTween.current = gsap.to(camera.position, {
                    x: targetX,
                    y: targetY,
                    z: targetZ,
                    duration: 0.5,
                    ease: 'power2.inOut',
                    onComplete: () => {
                        setIsAnimating(false);
                        openOverlay(item); // Open global overlay in HUD
                    }
                });
            }
        });

    }, [interactive, isAnimating, camera, responsiveParams, openOverlay, unlockAchievement]);

    const handleReturnCamera = useCallback(() => {
        setIsAnimating(true);

        // Slightly faster return
        if (originalCameraX.current !== null && originalCameraY.current !== null && originalCameraZ.current !== null) {
            cameraTween.current = gsap.to(camera.position, {
                x: originalCameraX.current,
                y: originalCameraY.current,
                z: originalCameraZ.current,
                duration: 0.8,
                ease: 'power2.inOut',
                onComplete: () => {
                    setIsAnimating(false);
                    setSelectedMonitor(null); // Resume auto-rotation
                }
            });
        } else {
            setIsAnimating(false);
            setSelectedMonitor(null);
        }
    }, [camera]);

    // Trigger camera return ONLY when overlay is explicitly closed
    // We use a ref to track if overlay was previously open to avoid initial race conditions
    const prevOverlayContent = useRef(null);

    useFrame((state, delta) => {
        if (interactive && prevOverlayContent.current && !overlayContent && selectedMonitor && !isAnimating) {
            handleReturnCamera();
        }
        prevOverlayContent.current = overlayContent;
        if (!towerRef.current) return;

        // Auto-rotate and Physics when idle
        if (!isDraggingRef.current && !isAnimating && !selectedMonitor) {
            towerRef.current.rotation.y += reducedMotion ? 0 : autoRotationSpeed.current * delta + rotationVelocity.current;
            rotationVelocity.current *= FRICTION;

            // Decay fall speed back to base speed (but keep direction!)
            // If going down (>0), drift to positive base. If going up (<0), drift to negative base.
            const targetDrift = reducedMotion ? 0 : (fallSpeed.current < 0 ? -BASE_FALL_SPEED : BASE_FALL_SPEED);
            fallSpeed.current = THREE.MathUtils.lerp(fallSpeed.current, targetDrift, 1.0 - SPEED_DECAY);

            // totalHeight is now pre-computed in useMemo for performance
            // Update all monitor offsets and positions in a single loop (no child useFrames needed)
            monitors.forEach((monitor, index) => {
                // Update offset
                monitorOffsets.current[index] -= fallSpeed.current * delta;

                // Calculate current Y
                const currentY = monitor.baseY + monitorOffsets.current[index];

                // If below threshold (-2), teleport to top (seamless loop)
                // If moving UP (negative speed), we need to check TOP threshold too!
                if (currentY < -2 && fallSpeed.current > 0) {
                    // Falling Down -> Reset to top
                    monitorOffsets.current[index] += totalHeight;
                } else if (currentY > totalHeight - 2 && fallSpeed.current < 0) {
                    // Moving Up -> Reset to bottom
                    monitorOffsets.current[index] -= totalHeight;
                }

                // Direct DOM update - bypass React reconciliation for performance
                const ref = monitorRefs.current[index];
                if (ref) {
                    ref.position.y = monitor.baseY + monitorOffsets.current[index];
                }
            });

            // Update particle refs directly (no setState = no re-render = smooth!)
            particleTowerRotation.current = towerRef.current.rotation.y;
            particleFallOffset.current = fallSpeed.current; // Pass velocity, not offset!
        }
    });

    return (
        <group ref={groupRef} position={[0, -1.2, 0]}>
            <PositionalAudio
                ref={audioRef}
                url="/sounds/szummonitorow.mp3"
                distanceModel="exponential"
                refDistance={AUDIO_SETTINGS.distance}
                rolloffFactor={AUDIO_SETTINGS.rolloff}
                loop
                autoplay
                volume={effectiveVolume}
            />

            {/* THE INFINITE TOWER */}
            <group
                ref={towerRef}
                position={[0, TOWER_Y_START, TOWER_Z_START]}
                onPointerDown={handlePointerDown}
            >
                {/* Invisible Hit Cylinder for easier drag interaction */}
                <mesh visible={false}>
                    <cylinderGeometry args={[responsiveParams.towerRadius + 0.5, responsiveParams.towerRadius + 0.5, TOWER_HEIGHT * 1.5, 16]} />
                    <meshBasicMaterial color="#e0e0e0" />
                </mesh>

                {monitors.map((item, index) => (
                    <MonitorBlock
                        key={item.id}
                        item={item}
                        index={index}
                        meshRef={(el) => { monitorRefs.current[index] = el; }}
                        isSelected={selectedMonitor?.id === item.id}
                        onMonitorClick={handleMonitorClick}
                        disabled={!interactive || isAnimating || Boolean(overlayContent)}
                        paintOnBeforeCompile={paintOnBeforeCompile}
                        paintUniforms={paintUniforms}
                    />
                ))}
            </group>

            {prints ? (
                <StudioClouds visible={!selectedMonitor && !overlayContent}
                    onTerminalClick={interactive ? handleHiddenTerminalClick : undefined} />
            ) : (
                <HiddenTerminalSecret onClick={handleHiddenTerminalClick} position={[2.05, -0.55, -7.6]} rotation-y={-0.32} />
            )}

            {motion.symbols > 0 && <FloatingCodeParticles
                count={motion.symbols}
                towerRotationRef={particleTowerRotation}
                fallOffsetRef={particleFallOffset}
            />}

            {import.meta.env.MODE === 'entrance' && interactive && !selectedMonitor && !overlayContent && (
                <RoomNotes className="studio-desk">
                    <img src={desk} alt="" draggable={false} onError={event => { event.currentTarget.style.display = 'none'; }} />
                    <nav aria-label="Studio services">
                        <a href="/?view=text#ai-integration" target="_blank" rel="noopener noreferrer">AI integration ↗</a>
                        <a href="/?view=text#iot-integration" target="_blank" rel="noopener noreferrer">IoT integration ↗</a>
                    </nav>
                </RoomNotes>
            )}
        </group>
    );
};

// ===========================================
// MONITOR BLOCK COMPONENT - with Paint Reveal on Hover
// Uses proven two-box approach: painted box behind + sketch box with revealMaterial in front
// ===========================================
const MonitorBlock = memo(({ item, meshRef, isSelected, onMonitorClick, disabled, paintOnBeforeCompile, paintUniforms }) => {
    // Position.y is updated directly by parent's useFrame via meshRef
    const paintedBoxRef = useRef();
    const hideDelayRef = useRef();
    // RevealMaterial refs for each face (up to 6)
    const matRef0 = useRef(); // +X right
    const matRef1 = useRef(); // -X left
    const matRef2 = useRef(); // +Y top
    const matRef3 = useRef(); // -Y bottom
    const matRef4 = useRef(); // +Z front
    const matRef5 = useRef(); // -Z back
    const matRefs = useMemo(() => [matRef0, matRef1, matRef2, matRef3, matRef4, matRef5], []);
    const FRONT_FACE_INDEX = 4;

    // Cache shell textures by device shape, shared across every copy of a monitor.
    const isTouch = isTouchDevice();
    const shape = item.platformConfig.shape;
    const sides = SHELL_SIDES[shape];
    const { shellPaths, paintedShell } = shellTextures(shape);
    const loader = prints ? ArtworkLoader : TextureLoader;
    const shell = useLoader(loader, prints ? paintedShell : isTouch ? shellPaths : [...shellPaths, ...paintedShell]);
    const front = useLoader(loader, prints ? [item.paintedFrontTexture]
        : isTouch ? [item.frontTexture] : [item.frontTexture, item.paintedFrontTexture]);
    useLayoutEffect(() => {
        if (prints) {
            shell.forEach(colorTexture);
            front.forEach(colorTexture);
        }
    }, [shell, front]);
    const faceConfig = useMemo(() => {
        const unique = [...new Set(sides)];
        const faces = sides.map(side => {
            const index = unique.indexOf(side);
            return { sketch: shell[index], painted: shell[index + unique.length] };
        });
        faces.splice(FRONT_FACE_INDEX, 0, { sketch: front[0], painted: prints ? front[0] : front[1] });
        return faces;
    }, [sides, shell, front]);

    // Painted materials for inner box (standard materials showing painted textures)
    const paintedMaterials = useMemo(() => {
        return faceConfig.map(f => {
            const mat = new THREE.MeshBasicMaterial({
                color: prints ? (f.painted ? '#fff' : enamel[shape]) : '#e0e0e0',
                map: f.painted || f.sketch // Use sketch as fallback if no painted version
            });
            // Apply paint transition shader
            if (paintOnBeforeCompile) {
                mat.onBeforeCompile = paintOnBeforeCompile;
                mat.customProgramCacheKey = () => 'paintOnBeforeCompile_studio_painted';
                mat.transparent = true;
                mat.needsUpdate = true;
            }
            return mat;
        });
    }, [faceConfig, paintOnBeforeCompile, shape]);

    // Sketch materials for outer box (standard materials, used for faces WITHOUT reveal)
    const sketchMaterials = useMemo(() => {
        return faceConfig.map(f => {
            const mat = new THREE.MeshBasicMaterial({ color: prints ? enamel[shape] : '#e0e0e0', map: f.sketch });
            // Apply paint transition shader
            if (paintOnBeforeCompile) {
                mat.onBeforeCompile = paintOnBeforeCompile;
                mat.customProgramCacheKey = () => 'paintOnBeforeCompile_studio_sketch';
                mat.transparent = true;
                mat.needsUpdate = true;
            }
            return mat;
        });
    }, [faceConfig, paintOnBeforeCompile, shape]);

    // --- HOVER STATE MANAGEMENT (NO REACT RE-RENDERS!) ---
    const isHoveredRef = useRef(false);

    const updatePaintState = useCallback(() => {

        const shouldPaint = !isTouch && (isHoveredRef.current || isSelected);
        const targetProgress = shouldPaint ? 1.0 : 0.0;
        const duration = shouldPaint ? 0.8 : 0.5;

        // Animate each revealMaterial face
        matRefs.forEach((ref) => {
            if (ref.current) {
                gsap.to(ref.current, {
                    uProgress: targetProgress,
                    duration,
                    ease: 'power2.out',
                    overwrite: true
                });
            }
        });

        // Show/hide painted box
        if (shouldPaint) {
            if (hideDelayRef.current) hideDelayRef.current.kill();
            if (paintedBoxRef.current) paintedBoxRef.current.visible = true;
        } else {
            // Hide painted box after reverse animation completes
            // On initial mount (when hideDelay is empty), hide it very quickly (0.05s) just to allow 1-3 frames for compilation
            const delay = hideDelayRef.current === undefined ? 0.05 : (duration + 0.05);
            hideDelayRef.current = gsap.delayedCall(delay, () => {
                if (paintedBoxRef.current) paintedBoxRef.current.visible = false;
            });
        }
    }, [matRefs, isSelected, isTouch]);

    // React to purely external changes (e.g., overlay closes and isSelected becomes false)
    useEffect(() => {
        updatePaintState();
    }, [isSelected, updatePaintState]);

    return (
        <group
            ref={meshRef}
            position={[item.x, item.baseY, item.z]}
            rotation={[0, item.rot, 0]}
            onPointerOver={(e) => {
                if (disabled) return;
                e.stopPropagation();
                isHoveredRef.current = true;
                updatePaintState();
                document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
                isHoveredRef.current = false;
                updatePaintState();
                document.body.style.cursor = 'auto';
            }}
            onPointerUp={(e) => {
                if (disabled) return;
                e.stopPropagation();
                onMonitorClick(item);
            }}
        >
            {/* PAINTED BOX (behind) — initially visible to force shader compilation during loading phase */}
            <mesh ref={paintedBoxRef} visible={true}>
                <boxGeometry args={[item.width, item.height, item.depth]} />
                {paintedMaterials.map((mat, i) => (
                    <primitive key={`p${i}`} attach={`material-${i}`} object={mat} />
                ))}
            </mesh>

            {/* SKETCH BOX (front) — revealMaterial faces get discarded on hover */}
            <mesh>
                <boxGeometry args={[item.width, item.height, item.depth]} />
                {faceConfig.map((face, i) => {
                    if (face.painted && i === FRONT_FACE_INDEX) {
                        // Keep the expensive brush reveal on the screen/front only.
                        // Side and back faces stay as regular sketch materials for a lighter infinite tower.
                        return (
                            <revealMaterial color={prints ? '#fff1cd' : '#e0e0e0'}
                                key={`s${i}`}
                                ref={matRefs[i]}
                                attach={`material-${i}`}
                                map={face.sketch}
                                transparent={true}
                                alphaTest={0.1}
                                paintUniforms={paintUniforms}
                                paintConfig={STUDIO_PAINT_CONFIG}
                                uProgress={0.0}
                            />
                        );
                    } else {
                        // No painted version → standard material (no reveal)
                        return (
                            <primitive key={`s${i}`} attach={`material-${i}`} object={sketchMaterials[i]} />
                        );
                    }
                })}
            </mesh>
        </group>
    );
});

export default StudioRoom;
