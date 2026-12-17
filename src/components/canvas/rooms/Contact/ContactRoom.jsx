import { printArt } from '../../../../config/texturePreloadList';
import PaperModel from '../../art/PaperModel';
import RoomCat from '../../art/RoomCat';
import { usePerformance } from '../../../../context/PerformanceContext';
import { sketchbook } from '../../../../config/sceneArt';
import useDecoration from '../../../../hooks/useDecoration';
import bottle from '../../art/bottle.webp';
import RoomNotes from '../RoomNotes';
import { profiles } from '../../../../data/profile';
import { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, PositionalAudio, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import MessagePaper from './MessagePaper';
import SocialBarrel from './SocialBarrel';
import { useScene } from '../../../../context/SceneContext';
import GalleryClouds from '../Gallery/GalleryClouds';
import { useAchievements } from '../../../../context/AchievementsContext';
import { useAudio } from '../../../../context/AudioManager';

import { usePaintMaterial } from '../Gallery/usePaintMaterial';

const prints = printArt?.rooms.contact;

function configureWaterfront([sea, pier]) {
    if (sea) {
        sea.wrapS = sea.wrapT = THREE.MirroredRepeatWrapping;
        if (prints) sea.repeat.set(7, 3);
        else sea.repeat.set(6, 4);
    }
    pier.wrapS = pier.wrapT = THREE.RepeatWrapping;
    pier.center.set(0.5, 0.5);
    pier.rotation = Math.PI / 2;
}

function usePrintedWaterfront() {
    const pier = useTexture('/textures/contact/molo.webp');
    const sea = useDecoration(prints.sea);
    const coast = useDecoration(prints.coast);
    useLayoutEffect(() => configureWaterfront([sea, pier]), [sea, pier]);
    return [sea, pier, coast];
}

function useOriginalWaterfront() {
    return useTexture([
        '/textures/contact/faletopdown.webp',
        '/textures/contact/molo.webp',
        sketchbook ? '/textures/sketchbook/lighthouse.webp' : '/textures/contact/latarnia.webp',
        sketchbook ? '/textures/sketchbook/paper-boat.webp' : '/textures/contact/statek.webp',
    ], configureWaterfront);
}

const useWaterfront = prints ? usePrintedWaterfront : useOriginalWaterfront;
const WAVE_LAYERS = 4;

// ============================================
// ⚙️ AUDIO SETTINGS - TWEAK HERE
// Edytuj te wartości, aby zmienić głośność i zasięg słyszalności szumu morza
// ============================================
const AUDIO_SETTINGS = {
    volume: 2,
    distance: 2,           // Dystans, od którego dźwięk zaczyna cichnąć (refDistance)
    rolloff: 1.2           // Szybkość cichnięcia (rolloffFactor)
};

// ============================================
// ⚙️ LATARNIA SETTINGS - TWEAK HERE
// Edytuj te wartości, aby zmienić pozycję, obrót i wielkość latarni
// ============================================
const LATARNIA_SETTINGS = {
    // Pozycja: [lewo/prawo (X), góra/dół (Y), tył/przód (Z)]
    position: [-10, 5, -20],

    // Rotacja: [przechył w przód/tył (X), obrót w lewo/prawo (Y), obrót na boki (Z)]
    rotation: [0, 0.1, 0],

    // Wielkość: [szerokość, wysokość]
    scale: [4.49, 5] // Legacy ratio 1102/1225
};

// ============================================
// ⚙️ STATEK SETTINGS - TWEAK HERE
// Edytuj te wartości, aby zmienić pozycję, obrót i wielkość statku
// ============================================
const STATEK_SETTINGS = {
    // Pozycja: [lewo/prawo (X), góra/dół (Y), tył/przód (Z)]
    position: [0, 1.6, -15],

    // Rotacja: [przechył w przód/tył (X), obrót w lewo/prawo (Y), obrót na boki (Z)]
    rotation: [0, -0.2, 0],

    // Wielkość: [szerokość, wysokość]
    scale: [3.35, 1.3] // Legacy ratio 2525/978
};

// ============================================
// ⚙️ CAMERA SETTINGS - TWEAK HERE
// ============================================
const CAMERA_SETTINGS = {
    // Rotation X: How much to look down (radians)
    // -1.5 is straight down (-90 deg), -1.2 is ~70 deg
    lookDownAngle: -1.2,

    // Rotation Y: Left/Right turn
    // Set to 0 to force center, or null to keep current direction
    forceCenterY: -1.05, // FORCE CENTER to align paper straight

    // Rotation Z: Tilt/Roll
    // Set to 0 to straighten the camera
    forceStraightZ: 0,

    // Animation speed
    lerpSpeed: 2.5
};

function MailBoat({ delivered, writing, mobile, onArrival }) {
    const { reducedMotion } = usePerformance();
    const boat = useRef();
    const model = useRef();
    const elapsed = useRef(0);

    useFrame(({ clock }, dt) => {
        if (!boat.current) return;
        // The confirmation is immediate. The voyage starts when the GLB is on screen.
        if (delivered && model.current) {
            elapsed.current += Math.min(dt, 0.1);
            if (elapsed.current >= 6.5) onArrival();
        } else {
            elapsed.current = 0;
        }
        const t = Math.min(1, elapsed.current / 6);
        const swell = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.65);
        const x = mobile ? 0 : 7.4;
        const y = THREE.MathUtils.lerp(mobile ? 2.2 : 1.54, 3.48, t);
        boat.current.position.set(x + (mobile ? 2.1 : 3) * t, y + 0.1 * swell, -13 - 6 * t);
        boat.current.rotation.z = swell * 0.035;
        boat.current.scale.setScalar(mobile ? 0.74 : 1);
    });
    const sleeping = <RoomCat room="contact" width={2.35} depthWrite />;
    if (writing) return (
        <RoomCat room="contact" width={mobile ? 0.39 : 0.78} rotation-x={-1.16}
            position={mobile ? [0.45, 0.13, 1.16] : [1.72, -0.08, 1.69]} depthWrite />
    );
    return (
        <group ref={boat}>
            {delivered
                ? <PaperModel ref={model} url={prints.model} scale={1.5} position-y={-0.47} rotation-y={-0.29} fallback={sleeping} />
                : sleeping}
        </group>
    );
}

function MessageBottle() {
    const map = useDecoration(bottle);
    const body = useRef();
    const elapsed = useRef(0);
    useFrame(({ clock }, delta) => {
        if (!body.current) return;
        elapsed.current += Math.min(0.1, delta);
        const t = Math.min(1, elapsed.current / 6);
        const phase = clock.elapsedTime * 0.8;
        body.current.position.set(
            -0.35 - 2.4 * t,
            -0.65 + Math.sin(phase) * 0.15 + 0.9 * t,
            1 - 12 * t,
        );
        body.current.rotation.z = -0.25 + Math.cos(phase) * 0.18;
        body.current.scale.setScalar(Math.min(1, t * 8, (1 - t) * 5));
    });
    if (!map) return null;
    return (
        <mesh ref={body}>
            <planeGeometry args={[0.68, 0.84]} />
            <meshBasicMaterial map={map} transparent depthWrite={false} />
        </mesh>
    );
}

const ContactRoom = ({ showRoom, onReady, isExiting }) => {
    const { camera } = useThree();
    const { isTeleporting, exitRequested, currentRoom } = useScene();
    const { motion, reducedMotion } = usePerformance();
    const [sent, setSent] = useState(false);
    const [animateDelivery, setAnimateDelivery] = useState(false);
    if (animateDelivery && !motion.animate) setAnimateDelivery(false);
    const active = currentRoom === 'contact' && !isTeleporting && !isExiting && !exitRequested;
    const horizon = useRef(new THREE.Euler());
    useEffect(() => {
        if (!sent) return;
        const timer = setTimeout(() => setSent(false), 6500);
        return () => clearTimeout(timer);
    }, [sent]);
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

    const [seaTexture, moloTexture, latarniaTexture, statekTexture] = useWaterfront();

    useEffect(() => {
        // Change to YXZ smoothly on mount for proper head nodding, 
        // avoiding mathematical snapping of the Euler angles.
        camera.rotation.reorder('YXZ');

        return () => {
            // Restore default XYZ on unmount so other rooms/corridors don't break
            camera.rotation.reorder('XYZ');
        };
    }, [camera]);

    // ===== PAINT TRANSITION =====
    // Contact is on the RIGHT side of the corridor, so reveal goes from right (+X) into the room
    const groupRef = useRef();
    const { onBeforeCompile, animatePaint, resetPaint, uniformsData, updateRoomOrigin } = usePaintMaterial({
        dirX: 1.0,    // Opposite to Gallery (right side door)
        dirY: 0.0,
        dirZ: -0.1,   // Slight angle matching mirrored direction
        startDist: -5.0,
        endDist: 55.0,
        noiseAxes: 'yz'
    });

    const wasTeleportedRef = useRef(false);
    useEffect(() => {
        if (isTeleporting) wasTeleportedRef.current = true;
    }, [isTeleporting]);

    useEffect(() => {
        if (showRoom) {
            if (wasTeleportedRef.current || isTeleporting) {
                resetPaint(1);
            } else {
                resetPaint();
                animatePaint(0.2, 2.5);
            }
        } else {
            resetPaint(1);
        }
    }, [showRoom, isTeleporting, animatePaint, resetPaint]);

    // Track if we've signaled ready
    const hasSignaledReady = useRef(false);
    const frameCount = useRef(0);
    const FRAMES_TO_WAIT = 5;

    // Phase state
    const [showSelection, setShowSelection] = useState(true);
    if (isTeleporting && !showSelection) setShowSelection(true);

    const waveRefs = useRef([]);
    const statekRef = useRef();
    const targetRotation = useRef(null);

    const handleMailSelect = () => {
        if (!active || !showSelection || targetRotation.current) return;
        setSent(false);
        setAnimateDelivery(false);
        setShowSelection(false);
        horizon.current.copy(camera.rotation);
        targetRotation.current = new THREE.Euler(
            CAMERA_SETTINGS.lookDownAngle, CAMERA_SETTINGS.forceCenterY, CAMERA_SETTINGS.forceStraightZ,
            camera.rotation.order,
        );
    };

    // Frame Loop
    useFrame((state, delta) => {
        // Update room origin for paint shader
        updateRoomOrigin(groupRef);

        if (!hasSignaledReady.current) {
            frameCount.current++;
            if (frameCount.current >= FRAMES_TO_WAIT) {
                hasSignaledReady.current = true;
                onReady?.();
            }
        }

        const target = targetRotation.current;
        if (active && target) {
            const amount = reducedMotion ? 1 : 1 - Math.exp(-CAMERA_SETTINGS.lerpSpeed * delta);
            const rotation = camera.rotation;
            rotation.set(
                THREE.MathUtils.lerp(rotation.x, target.x, amount),
                THREE.MathUtils.lerp(rotation.y, target.y, amount),
                THREE.MathUtils.lerp(rotation.z, target.z, amount),
            );
            // Finish the tilt so the native controls have stable hit targets.
            if (Math.hypot(rotation.x - target.x, rotation.y - target.y, rotation.z - target.z) < 0.002) {
                rotation.copy(target);
                targetRotation.current = null;
            }
        }

        if (reducedMotion) return;
        // 2. Wave Animation
        const time = state.clock.getElapsedTime();
        waveRefs.current.forEach((ref, i) => {
            if (ref) {
                const speed = 0.8 + i * 0.15;
                const amplitude = 0.15 - i * 0.02;
                const offset = i * 0.5;
                ref.position.y = Math.sin(time * speed + offset) * amplitude;
            }
        });

        // 2.5 Ship Animation (bobbing with waves and sailing)
        if (statekRef.current) {
            // 🌊 Bobbing up and down (Y axis)
            const bobSpeed = 0.8;
            const bobAmplitude = 0.3;
            statekRef.current.position.y = STATEK_SETTINGS.position[1] + Math.sin(time * bobSpeed) * bobAmplitude;

            // ⛵ Sailing left and right (X axis)
            const sailSpeed = 0.04; // znacznie wolniejsze pływanie (było 0.15)
            const sailAmplitude = 12; // mniejszy obszar pływania, by nie wyjeżdżał za ekran (było 25)
            statekRef.current.position.x = STATEK_SETTINGS.position[0] + Math.sin(time * sailSpeed) * sailAmplitude;

            // 🔄 Add a slight tilt on the Z axis (roll)
            const rollAmplitude = 0.05;
            statekRef.current.rotation.z = Math.sin(time * bobSpeed * 1.2) * rollAmplitude;
        }

    });

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1000); // 1000px breakpoint to catch tablets/phones
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return (
        <group ref={groupRef} position={[0, -0.7, -5]}>
            <PositionalAudio
                ref={audioRef}
                url="/sounds/szummorza.mp3"
                distanceModel="exponential"
                refDistance={AUDIO_SETTINGS.distance}
                rolloffFactor={AUDIO_SETTINGS.rolloff}
                loop
                autoplay
                volume={effectiveVolume}
            />

            {/* ☁️ CLOUDS */}
            <GalleryClouds count={45} seed={88} rotationOffset={[0, 1, 0]} />

            {/* 🌊 OCEAN WAVE LAYERS */}
            <group position={[0, -1, -8]}>
                {Array.from({ length: WAVE_LAYERS }).map((_, i) => (
                    <mesh
                        key={i}
                        ref={el => waveRefs.current[i] = el}
                        position={[0, -i * 0.1, -i * 8]}
                        rotation={[-Math.PI / 2.5, 0, 0]}
                    >
                        <planeGeometry args={[80, 30]} />
                        <meshBasicMaterial
                            key={seaTexture?.uuid}
                            map={seaTexture}
                            color={prints ? '#28c1cd' : '#ffffff'}
                            transparent={true}
                            opacity={1 - i * 0.1}
                            side={THREE.DoubleSide}
                            toneMapped={false}
                            onBeforeCompile={onBeforeCompile}
                        />
                    </mesh>
                ))}
            </group>

            {/* 🛢️ SOCIAL BARRELS (Floating in water) */}
            {/* TELEGRAM */}
            <SocialBarrel
                position={isMobile ? [-1.2, 0.5, -10] : [-3, 0.5, -10]}
                rotation={[0, 0.2, 0]}
                texturePath="/textures/contact/beczka.webp"
                label="TELEGRAM"
                onClick={() => {
                    unlockAchievement('contact_choose');
                    window.open(profiles.telegram, '_blank', 'noopener,noreferrer');
                }}
                paintOnBeforeCompile={onBeforeCompile}
                paintUniforms={uniformsData}
            />
            {/* GITHUB */}
            <SocialBarrel
                position={isMobile ? [-1.5, -0.3, -7] : [-5, -0.3, -8]}
                rotation={[0, 0.3, 0]}
                texturePath="/textures/contact/beczka.webp"
                label="GITHUB"
                onClick={() => {
                    unlockAchievement('contact_choose');
                    window.open(profiles.github, '_blank', 'noopener,noreferrer');
                }}
                paintOnBeforeCompile={onBeforeCompile}
                paintUniforms={uniformsData}
            />
            {/* WHATSAPP */}
            <SocialBarrel
                position={isMobile ? [1.2, 0.5, -10] : [3, 0.5, -10]}
                rotation={[0, -0.2, 0]}
                texturePath="/textures/contact/beczka.webp"
                label="WHATSAPP"
                onClick={() => {
                    unlockAchievement('contact_choose');
                    window.open(profiles.whatsapp, '_blank', 'noopener,noreferrer');
                }}
                paintOnBeforeCompile={onBeforeCompile}
                paintUniforms={uniformsData}
            />
            {/* INSTAGRAM */}
            <SocialBarrel
                position={isMobile ? [1.5, -0.3, -7] : [5, -0.3, -8]}
                rotation={[0, -0.3, 0]}
                texturePath="/textures/contact/beczka.webp"
                label="INSTAGRAM"
                onClick={() => {
                    unlockAchievement('contact_choose');
                    window.open(profiles.instagram, '_blank', 'noopener,noreferrer');
                }}
                paintOnBeforeCompile={onBeforeCompile}
                paintUniforms={uniformsData}
            />
            {/* MAIL (Triggers animation) */}
            <SocialBarrel
                position={isMobile ? [0, -0.7, -6] : [0, -0.7, -7]}
                rotation={[0, 0, 0]}
                texturePath="/textures/contact/beczka.webp"
                label="MESSAGE"
                onClick={() => {
                    unlockAchievement('contact_choose');
                    handleMailSelect();
                }}
                paintOnBeforeCompile={onBeforeCompile}
                paintUniforms={uniformsData}
            />


            {/* 🏖️ DOCK / MOLO */}
            <mesh
                position={[0, 0.05, 1.8]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[2.5, 7]} />
                <meshBasicMaterial
                    map={moloTexture}
                    color={prints ? '#dd9053' : '#e0e0e0'}
                    roughness={0.8}
                    side={THREE.DoubleSide}
                    transparent
                    onBeforeCompile={onBeforeCompile}
                />
            </mesh>

            {/* 🗼 LATARNIA (LIGHTHOUSE) */}
            <mesh
                visible={!!latarniaTexture}
                position={prints ? [-6.7, 4.31, -23] : LATARNIA_SETTINGS.position}
                rotation={prints ? [0, 0, 0] : LATARNIA_SETTINGS.rotation}
            >
                <planeGeometry args={prints ? [26, 26 * 319 / 1152] : LATARNIA_SETTINGS.scale} />
                <meshBasicMaterial color={prints ? '#ffffff' : '#e0e0e0'}
                    map={latarniaTexture}
                    transparent
                    alphaTest={0.5}
                    side={THREE.DoubleSide}
                    onBeforeCompile={onBeforeCompile}
                />
            </mesh>

            {prints ? (
                <MailBoat delivered={animateDelivery && active} writing={!showSelection && active}
                    mobile={isMobile} onArrival={() => setAnimateDelivery(false)} />
            ) : (
                <mesh
                    ref={statekRef}
                    position={STATEK_SETTINGS.position}
                    rotation={STATEK_SETTINGS.rotation}
                >
                    <planeGeometry args={STATEK_SETTINGS.scale} />
                    <meshBasicMaterial color="#e0e0e0"
                        map={statekTexture}
                        transparent
                        alphaTest={0.5}
                        side={THREE.DoubleSide}
                        onBeforeCompile={onBeforeCompile}
                    />
                </mesh>
            )}

            {!showSelection && active && (
                <MessagePaper
                    position={[0, 0.07, 2]}
                    onSend={() => {
                        unlockAchievement('contact_choose');
                        if (!prints && import.meta.env.MODE !== 'entrance') return;
                        setSent(true);
                        setAnimateDelivery(motion.animate);
                        setShowSelection(true);
                        targetRotation.current = horizon.current;
                    }}
                />
            )}
            {(prints || import.meta.env.MODE === 'entrance') && sent && active && <>
                <RoomNotes className="project-note">
                    <span className="delivery-confirmation" role="status">Message sent! Thank you.</span>
                </RoomNotes>
                {!prints && animateDelivery && <MessageBottle />}
            </>}

        </group>
    );
};

export default ContactRoom;
