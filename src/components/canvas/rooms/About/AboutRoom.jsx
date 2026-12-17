import { printArt } from '../../../../config/texturePreloadList';
import PaperModel from '../../art/PaperModel';
import Illustration from '../../art/Illustration';
import RoomCat from '../../art/RoomCat';
import seatShadow from '../../corridor/salah-cetak/shading.svg';
import { usePerformance } from '../../../../context/PerformanceContext';
import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, PositionalAudio } from '@react-three/drei';
import * as THREE from 'three';
import PaperAirplane from './PaperAirplane';
import InfiniteSkyManager from './InfiniteSkyManager';
import { useScene } from '../../../../context/SceneContext';
import { useAchievements } from '../../../../context/AchievementsContext';
import { useAudio } from '../../../../context/AudioManager';
import { useSecrets } from '../../../../context/SecretsContext';
import { SECRET_IDS } from '../../../../data/secretContent';
import { BLUEPRINT_THEME } from '../../../../utils/blueprintTheme';
import { flightRoll, MAX_FLIGHT_BANK } from '../../../../utils/sceneMotion';
import { isDraftRoomBlockingSceneInput } from '../../../../utils/modalState';

const CHUNK_LENGTH = 40;
const prints = printArt?.rooms.about;

// The paper nose points down -Z. All four drawings share a seat at (129,353)
// in a 360px cell, so the swinging tail never displaces the passenger.
function PaperPilot() {
    const width = 0.72;
    const original = <PaperAirplane scale={0.76} color="#fff3df" />;
    return (
        <>
            <PaperModel url={prints.model} rotation-y={Math.PI / 2} scale={1.11}
                position-y={-0.195} fallback={original} />
            <Illustration url={seatShadow} position={[0, 0.128, 0.43]} width={0.62}
                rotation-x={-Math.PI / 2} renderOrder={-1} />
            <group position={[0, 0.119, 0.43]} rotation-x={-0.32}>
                <RoomCat room="about" width={width}
                    position={[(0.5 - 129 / 360) * width, (353 / 360 - 0.5) * width, 0]} />
            </group>
        </>
    );
}

const AIRPLANE_SECRET_THRESHOLD = 3;

const AUDIO_SETTINGS = {
    volume: 2.5,
    distance: 2,
    rolloff: 0.8
};

const isBlueprintMode = () => typeof document !== 'undefined' && document.documentElement.classList.contains('blueprint-mode');

const AirplaneSecretLabel = () => {
    if (!isBlueprintMode()) return null;

    return (
        <Text
            position={[0.55, 0.5, 1.15]}
            fontSize={0.08}
            color={BLUEPRINT_THEME.line}
            anchorX="left"
            anchorY="middle"
            font="/fonts/CabinSketch-Regular.woff"
        >
            {'paper pilot unlocked'}
        </Text>
    );
};

const BlueprintGrid = () => {
    if (!isBlueprintMode()) return null;

    return (
        <group position={[0, 0, -180]}>
            <gridHelper args={[250, 24, BLUEPRINT_THEME.line, BLUEPRINT_THEME.accent]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
    );
};

const AboutRoom = ({ onReady, isExiting }) => {
    const { camera } = useThree();
    const { isTeleporting, overlayContent } = useScene();
    const { unlockAchievement, hidePopup } = useAchievements();
    const { reducedMotion } = usePerformance();
    const { discoverSecret } = useSecrets();
    const { globalVolume, isMuted } = useAudio();
    const effectiveVolume = isMuted ? 0 : AUDIO_SETTINGS.volume * globalVolume;

    const audioRef = useRef();
    const overlayRef = useRef(overlayContent);
    const hasSignaledReady = useRef(false);
    const frameCount = useRef(0);
    const scrollPosition = useRef(0);
    const scrollVelocity = useRef(0);
    const baseCameraRotation = useRef({ x: 0, y: 0, z: 0 });
    const isFlightActive = useRef(false);
    const currentBank = useRef(0);
    const currentPitch = useRef(0);
    const roomRef = useRef();
    const airplaneGroupRef = useRef();
    const airplaneClicksRef = useRef(0);
    const lastTouchY = useRef(0);

    const FRAMES_TO_WAIT = 25;

    useEffect(() => {
        if (audioRef.current && audioRef.current.setVolume) {
            audioRef.current.setVolume(effectiveVolume);
        }
    }, [effectiveVolume]);

    useEffect(() => {
        overlayRef.current = overlayContent;
    }, [overlayContent]);

    useEffect(() => {
        if (isExiting || isTeleporting) {
            hidePopup();
        }
    }, [isExiting, isTeleporting, hidePopup]);

    useEffect(() => {
        if (isTeleporting) {
            currentBank.current = 0;
            currentPitch.current = 0;
            isFlightActive.current = false;
            baseCameraRotation.current = { x: 0, y: 0, z: 0 };
            scrollPosition.current = 0;
            scrollVelocity.current = 0;
        }
    }, [isTeleporting]);

    useFrame((state, delta) => {
        if (!hasSignaledReady.current) {
            if (roomRef.current) {
                roomRef.current.traverse((child) => {
                    if (child.isMesh) child.frustumCulled = false;
                });
            }

            frameCount.current++;
            if (frameCount.current >= FRAMES_TO_WAIT) {
                if (roomRef.current) {
                    roomRef.current.traverse((child) => {
                        if (child.isMesh) child.frustumCulled = true;
                    });
                }

                hasSignaledReady.current = true;
                onReady?.();
            }
        }

        if (isTeleporting) return;

        // Integrate the glide over time so the same swipe travels equally far at 30 or 120 Hz.
        const decay = Math.pow(0.95, delta * 60);
        scrollPosition.current += scrollVelocity.current * (1 - decay) / 0.05;
        scrollVelocity.current *= decay;
        if (Math.abs(scrollVelocity.current) < 0.001) {
            scrollVelocity.current = 0;
        }

        if (scrollPosition.current > 15) {
            unlockAchievement('about_fly');
        }

        if (isExiting) return;

        if (!isFlightActive.current && Math.abs(scrollPosition.current) > 0.5) {
            isFlightActive.current = true;
            baseCameraRotation.current = {
                x: camera.rotation.x,
                y: camera.rotation.y,
                z: camera.rotation.z
            };
        }

        if (isFlightActive.current) {
            const phase = scrollPosition.current / CHUNK_LENGTH * Math.PI * 2;
            const speed = Math.min(1, Math.abs(scrollVelocity.current) * 3);
            currentBank.current = reducedMotion ? 0 : THREE.MathUtils.damp(currentBank.current, Math.sin(phase) * speed * MAX_FLIGHT_BANK, 5, delta);
            currentPitch.current = reducedMotion ? 0 : THREE.MathUtils.damp(currentPitch.current, Math.sin(phase * 2) * speed * 0.025, 5, delta);

            camera.rotation.set(
                baseCameraRotation.current.x + currentPitch.current,
                camera.rotation.y,
                baseCameraRotation.current.z + currentBank.current
            );
        } else {
            currentBank.current = 0;
            currentPitch.current = 0;
        }

        if (airplaneGroupRef.current) {
            const time = state.clock.elapsedTime;
            const glide = prints && !reducedMotion ? Math.sin(time * 2.4) : 0;
            airplaneGroupRef.current.rotation.x = (prints ? 0.43 : 0.1) + currentPitch.current * 2 + glide * 0.022;
            airplaneGroupRef.current.position.y = prints ? -0.24 + glide * 0.047 : -0.3;
            airplaneGroupRef.current.rotation.z = flightRoll(time, currentBank.current, reducedMotion);
        }
    });

    useEffect(() => {
        const handleWheel = (e) => {
            if (overlayRef.current || isDraftRoomBlockingSceneInput()) return;
            scrollVelocity.current += e.deltaY * 0.002;
        };

        window.addEventListener('wheel', handleWheel, { passive: true });
        return () => window.removeEventListener('wheel', handleWheel);
    }, []);

    useEffect(() => {
        const handleTouchStart = (e) => {
            if (isDraftRoomBlockingSceneInput()) return;
            if (e.touches.length === 1) {
                lastTouchY.current = e.touches[0].clientY;
            }
        };

        const handleTouchMove = (e) => {
            if (overlayRef.current || isDraftRoomBlockingSceneInput()) return;
            if (e.touches.length === 1) {
                const deltaY = lastTouchY.current - e.touches[0].clientY;
                lastTouchY.current = e.touches[0].clientY;
                scrollVelocity.current += deltaY * 0.005;
            }
        };

        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: true });
        return () => {
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
        };
    }, []);

    const handleAirplaneSecretClick = (e) => {
        e.stopPropagation();
        if (overlayRef.current) return;

        airplaneClicksRef.current += 1;
        if (airplaneClicksRef.current >= AIRPLANE_SECRET_THRESHOLD) {
            discoverSecret(SECRET_IDS.ABOUT_AIRPLANE);
        }
    };

    return (
        <group ref={roomRef} position={[0, 0, -25]}>
            <PositionalAudio
                ref={audioRef}
                url="/sounds/szumwiatru.mp3"
                distanceModel="exponential"
                refDistance={AUDIO_SETTINGS.distance}
                rolloffFactor={AUDIO_SETTINGS.rolloff}
                loop
                autoplay
                volume={effectiveVolume}
            />

            <group ref={airplaneGroupRef} position={[0, -0.3, 1]} onPointerDown={handleAirplaneSecretClick}>
                {prints ? <PaperPilot /> : (
                    <PaperAirplane scale={0.8} color={isBlueprintMode() ? BLUEPRINT_THEME.paper : '#faf8f5'} />
                )}
                <AirplaneSecretLabel />
                <mesh position={[0, 0, 0.08]} onPointerDown={handleAirplaneSecretClick}>
                    <planeGeometry args={[1.35, 0.9]} />
                    <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
                </mesh>
            </group>

            <InfiniteSkyManager scrollProgressRef={scrollPosition} />
            {prints && <Illustration url={prints.mountains} width={202} fog={false} opacity={0.68} position={[0, -26, -62]} />}
            <BlueprintGrid />

            <mesh position={[0, 0, -200]}>
                <planeGeometry args={[300, 150]} />
                <meshBasicMaterial color={isBlueprintMode() ? BLUEPRINT_THEME.background : '#87CEEB'} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};

export default AboutRoom;
