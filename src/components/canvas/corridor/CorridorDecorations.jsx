import { tint } from '../art/printColors';
import learning from '../art/learning.webp';
import tools from '../art/tools.webp';
import { printArt } from '../../../config/texturePreloadList';
import PaperModel from '../art/PaperModel';
import useDecoration from '../../../hooks/useDecoration';
import { ArtworkLoader } from '../ArtworkLoader';
import { illustratedStories } from '../../../config/sceneArt';
import { usePerformance } from '../../../context/PerformanceContext';
import { colorTexture } from '../textures';
import { Suspense, useMemo, useState, useRef, useEffect } from 'react';
import { useTexture, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useFrame, useThree, useLoader } from '@react-three/fiber';
import gsap from 'gsap';
import '../shaders/RevealMaterial';
import { isTouchDevice } from '../../../utils/deviceDetect';
import { useSecrets } from '../../../context/SecretsContext';
import { SECRET_IDS } from '../../../data/secretContent';
/**
 * CorridorDecorations - Dekoracje korytarza.
 * 
 * Proste płaskie plane'y z teksturami - styl rysunkowy 2D w świecie 3D.
 * 
 * Korytarz (per segment, 80 units):
 *   Drzwi: relZ -18 (left), -32 (right), -48 (left), -62 (right)
 *   corridorWidth: ~3.5 per side
 *   corridorHeight: 3.5
 *   Bezpieczne strefy dekoracji: -5 do -15, -20 do -30, -34 do -46, -50 do -60, -64 do -75
 */

// Globalne zmienne dla useFrame, aby uniknąć alokacji pamięci w każdej klatce i zapobiec ścinkom (GC stalls)
const tempPos = new THREE.Vector3();
const tempRot = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const tempCamDir = new THREE.Vector3();
const tempEuler = new THREE.Euler();
const tempQuat = new THREE.Quaternion();


const CABIN_SKETCH_URL = '/fonts/CabinSketch-Regular.woff';

const fitInspection = import.meta.env.MODE === 'entrance' || !!printArt;
const prints = printArt?.corridor;
const usePropTexture = prints ? useDecoration : useTexture;

function TableCat({ table }) {
    const [nearby, setNearby] = useState(false);
    const { tier } = usePerformance();
    useFrame(({ camera }) => {
        if (!nearby && Math.abs(camera.position.z - table.z) < 16) setNearby(true);
    });
    if (!nearby || tier === 'LOW') return null;
    return (
        <PaperModel url={prints.miniature} scale={0.24} rotation-y={-0.42}
            position={[0.55, table.height + table.topThickness, 0.14]} />
    );
}

const PictureContent = ({ imagePath, width, height }) => {
    const texture = useLoader(illustratedStories ? ArtworkLoader : THREE.TextureLoader, imagePath);
    useEffect(() => colorTexture(texture), [texture]);
    return (
        <mesh position-z={0.01}>
            <planeGeometry args={[prints ? height * texture.image.width / texture.image.height : width, height]} />
            <meshBasicMaterial color={tint('#ffffff')} map={texture} transparent alphaTest={0.1} side={THREE.DoubleSide} />
        </mesh>
    );
};

const InspectableFrame = ({ frame, wallX, frameTexture, framePaintedTexture, CABIN_SKETCH_URL, setCameraOverride }) => {
    const { camera, viewport } = useThree();
    const { discoverSecret } = useSecrets();
    const groupRef = useRef();
    const frameMaterialRef = useRef();
    const framePaintedRef = useRef();
    const compileFramesRef = useRef(0);
    const hideDelayRef = useRef();

    // Zapisujemy oryginalną pozycję i rotację na ścianie
    const originalPos = useMemo(() => new THREE.Vector3(
        frame.side === 'left' ? -wallX + (frame.offsetFromWall || 0) : wallX - (frame.offsetFromWall || 0),
        frame.y,
        frame.z
    ), [frame, wallX]);

    const originalRot = useMemo(() => new THREE.Euler(
        0, frame.side === 'left' ? Math.PI / 2 : -Math.PI / 2, 0
    ), [frame.side]);

    const [isHovered, setIsHovered] = useState(false);
    const [isInspected, setIsInspected] = useState(false);

    // Sprawdzamy czy to urządzenie dotykowe (telefon/tablet) by całkowicie wyłączyć efekt hover i podnieść wydajność
    const isTouch = useMemo(() => isTouchDevice(), []);
    const { reducedMotion } = usePerformance();
    const isMobile = viewport.width < 5 || viewport.aspect < 0.8 || isTouch;
    const press = useRef(null);

    useEffect(() => {
        if (!isInspected) return;
        const close = () => setIsInspected(false);
        setCameraOverride?.(true);
        window.addEventListener('closeInspection', close);
        window.dispatchEvent(new CustomEvent('inspectChange', { detail: true }));
        return () => {
            window.removeEventListener('closeInspection', close);
            setCameraOverride?.(false);
            window.dispatchEvent(new CustomEvent('inspectChange', { detail: false }));
        };
    }, [isInspected, setCameraOverride]);

    useEffect(() => {
        if (isHovered && !isMobile) document.body.style.cursor = 'pointer';
        else document.body.style.cursor = 'auto';
    }, [isHovered, isMobile]);

    useEffect(() => {
        if (!frameMaterialRef.current) return;

        const shouldBePainted = !isTouch && (isHovered || isInspected);

        if (shouldBePainted) {
            if (hideDelayRef.current) hideDelayRef.current.kill();
            if (framePaintedRef.current) framePaintedRef.current.visible = true;

            gsap.to(frameMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        } else {
            gsap.to(frameMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });

            hideDelayRef.current = gsap.delayedCall(0.55, () => {
                if (framePaintedRef.current) framePaintedRef.current.visible = false;
            });
        }

        return () => {
            if (hideDelayRef.current) hideDelayRef.current.kill();
        };
    }, [isHovered, isInspected, isTouch]);

    useFrame((state, delta) => {
        if (!groupRef.current) return;

        if (compileFramesRef.current < 2) {
            compileFramesRef.current++;
            if (compileFramesRef.current === 2) {
                if (!isHovered && !isInspected && framePaintedRef.current) {
                    framePaintedRef.current.visible = false;
                }
            }
        }

        if (isInspected) {
            camera.getWorldDirection(tempCamDir);
            const distance = Math.min(2.8, Math.max(1.5, 1.3 + (1.8 - viewport.aspect) * 1.5));
            const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            tempPos.copy(camera.position).add(tempCamDir.multiplyScalar(distance));

            // Rotacja zwracająca obraz bezpośrednio do kamery
            tempRot.copy(camera.quaternion);

            // Efekt "3D Karty" na podstawie myszki
            const tiltX = isTouch || reducedMotion ? 0 : -state.pointer.y * 0.3;
            const tiltY = isTouch || reducedMotion ? 0 : state.pointer.x * 0.3;
            tempEuler.set(tiltX, tiltY, 0);
            tempQuat.setFromEuler(tempEuler);

            tempRot.multiply(tempQuat);

            // Lekko powiększamy obraz dla detalu
            tempScale.setScalar(fitInspection ? Math.min(1.2, visibleHeight * viewport.aspect * 0.86 / frame.width,
                visibleHeight * 0.66 / frame.height) : 1.2);
        } else {
            // Powrót na ścianę
            tempPos.copy(originalPos);
            tempRot.setFromEuler(originalRot);
            tempScale.set(1, 1, 1);
        }

        // Płynna interpolacja (lerp/slerp) w każdym oknie renderowania
        const factor = reducedMotion ? 1 : Math.min(1, delta * 6);
        groupRef.current.position.lerp(tempPos, factor);
        groupRef.current.quaternion.slerp(tempRot, factor);
        groupRef.current.scale.lerp(tempScale, factor);
    });

    return (
        <group
            ref={groupRef}
            position={originalPos}
            rotation={originalRot}
        >
            {/* INVISIBLE HITBOX to catch pointer events smoothly and prevent raycaster from jumping between meshes */}
            <mesh
                position={[0, 0, 0.05]}
                onPointerDown={(e) => {
                    e.stopPropagation();
                    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
                }}
                onPointerMove={(e) => {
                    const start = press.current;
                    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) press.current = null;
                }}
                onPointerOut={() => { press.current = null; }}
                onPointerUp={(e) => {
                    e.stopPropagation();
                    const start = press.current;
                    press.current = null;
                    if (!start || e.pointerId !== start.id || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
                    if (frame.secretId) discoverSecret(frame.secretId);
                    if (isMobile && !fitInspection) return;
                    setIsInspected(!isInspected);
                    setIsHovered(false);
                }}
                onClick={e => e.stopPropagation()}
                onPointerEnter={(e) => {
                    e.stopPropagation();
                    if (!isInspected && !isMobile) setIsHovered(true);
                }}
                onPointerLeave={(e) => {
                    e.stopPropagation();
                    setIsHovered(false);
                }}
            >
                <planeGeometry args={[frame.width, frame.height]} />
                <meshBasicMaterial color="#e0e0e0" transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* RAMKA PAINTED (behind sketch) */}
            {!isTouch && (
                <mesh ref={framePaintedRef} position={[0, 0, -0.001]} scale={[0.98, 0.98, 1]}>
                    <planeGeometry args={[frame.width, frame.height]} />
                    <meshBasicMaterial color={tint('#ffffff')}
                        map={frame.customFramePaintedTexture || framePaintedTexture}
                        transparent={true}
                        alphaTest={0.5}
                        side={THREE.DoubleSide}
                        roughness={0.9}
                    />
                </mesh>
            )}

            {/* RAMKA SKETCH OVERLAY (front) */}
            <mesh position={[0, 0, 0]}>
                <planeGeometry args={[frame.width, frame.height]} />
                <revealMaterial color={tint(frame.customFrameTexture ? '#ffe2ab' : '#bb703a')}
                    ref={frameMaterialRef}
                    map={frame.customFrameTexture || frameTexture}
                    transparent={true}
                    alphaTest={0.1}
                    side={THREE.DoubleSide}
                    roughness={0.9}
                    uProgress={0.0}
                />
            </mesh>

            {illustratedStories && frame.image && (
                <mesh position-z={-0.003}>
                    <planeGeometry args={[frame.width * 0.92, frame.height * 0.91]} />
                    <meshBasicMaterial color="#fffef9" />
                </mesh>
            )}
            {frame.image && (
                <Suspense fallback={null}>
                    <PictureContent
                        imagePath={frame.image}
                        width={frame.imageWidth || frame.width * 0.7}
                        height={frame.imageHeight || frame.height * 0.7}
                    />
                </Suspense>
            )}

            {/* PODPIS */}
            {frame.titleLabel && (
                <Text
                    position={[
                        frame.titleX !== undefined ? frame.titleX : 0,
                        frame.titleY !== undefined ? frame.titleY : (frame.height / 2 + 0.2),
                        0.03
                    ]}
                    fontSize={frame.titleSize || 0.16}
                    font="/fonts/CabinSketch-Bold.woff"
                    color={frame.titleColor || "#222222"}
                    anchorX="center"
                    anchorY="middle"
                >
                    {frame.titleLabel}
                </Text>
            )}

            {frame.signature && (
                <Text
                    position={[
                        frame.signatureX !== undefined ? frame.signatureX : (frame.width / 2 - 0.1),
                        frame.signatureY !== undefined ? frame.signatureY : (-frame.height / 2 + 0.15),
                        0.02
                    ]}
                    fontSize={frame.signatureSize || 0.12}
                    font={CABIN_SKETCH_URL}
                    color={frame.signatureColor || "#333333"}
                    anchorX="center"
                    anchorY="middle"
                >
                    {frame.signature}
                </Text>
            )}
        </group>
    );
};

const TableCoffeeSecret = ({ texture, steamTexture, position }) => {
    const { discoverSecret } = useSecrets();
    const groupRef = useRef();
    const steamRef = useRef();
    const [isActive, setIsActive] = useState(false);

    useFrame((state) => {
        if (!steamRef.current) return;
        const wave = 0.35 + Math.sin(state.clock.elapsedTime * 3) * 0.12;
        steamRef.current.material.opacity = isActive ? wave : 0.16 + Math.sin(state.clock.elapsedTime * 2) * 0.04;
    });

    const revealCoffee = (e) => {
        e.stopPropagation();
        setIsActive(true);
        discoverSecret(SECRET_IDS.CORRIDOR_COFFEE);

        if (groupRef.current) {
            gsap.killTweensOf(groupRef.current.scale);
            gsap.fromTo(groupRef.current.scale,
                { x: 0.82, y: 0.82, z: 0.82 },
                { x: 1, y: 1, z: 1, duration: 0.45, ease: 'back.out(2)' }
            );
        }
    };

    return (
        <group ref={groupRef} position={position} rotation={[0, prints ? -0.5 : Math.PI / 2, 0]}>
            <mesh
                visible={!!texture}
                position={[0, 0, 0]}
                onPointerDown={revealCoffee}
                onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
                onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
            >
                <planeGeometry args={[0.48, 0.48]} />
                <meshBasicMaterial color={tint('#ffffff')} map={texture} transparent alphaTest={0.1} side={THREE.DoubleSide} />
            </mesh>
            <mesh ref={steamRef} position={[0.02, 0.49, 0.01]} raycast={() => null}>
                <planeGeometry args={[0.5, 0.34]} />
                <meshBasicMaterial
                    color={isActive ? '#ffffff' : '#f1eee7'}
                    map={steamTexture}
                    transparent
                    opacity={0.18}
                    alphaTest={0.04}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            <mesh
                position={[0, 0, 0.04]}
                onPointerDown={revealCoffee}
            >
                <planeGeometry args={[0.8, 0.8]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};

const Corridor404Secret = ({ position, rotation }) => {
    const { discoverSecret } = useSecrets();
    const [isFound, setIsFound] = useState(false);
    
    // Load textures inside component
    const texture404 = useTexture('/textures/corridor/404_frame.webp');
    const textureFound = useTexture('/textures/corridor/found_frame.webp');

    const handleClick = (e) => {
        e.stopPropagation();
        if(!isFound) {
            setIsFound(true);
            discoverSecret(SECRET_IDS.CORRIDOR_404);
        }
    };

    return (
        <mesh
            position={position}
            rotation={rotation}
            onPointerDown={handleClick}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
        >
            <planeGeometry args={[0.3, 0.3 / 0.777]} />
            <meshBasicMaterial color={tint('#ffe09a')}
                map={isFound ? textureFound : texture404}
                transparent={true}
                alphaTest={0.1}
                side={THREE.DoubleSide}
                roughness={0.8}
            />
        </mesh>
    );
};

const CorridorDecorations = ({ segmentIndex, segmentLength, zOffset, corridorWidth = 4, corridorHeight = 3.5, zClip = 100000, setCameraOverride }) => {

    const wallX = corridorWidth / 2 - 0.01;
    const floorY = -corridorHeight / 2;
    const ceilingY = corridorHeight / 2;

    // =============================================
    // TEKSTURY DEKORACJI
    // =============================================
    const frameTexture = useTexture('/textures/corridor/ramkanazdjecieduza.webp');
    const touch = isTouchDevice();
    const framePaintedTexture = useTexture(touch ? '/textures/corridor/ramkanazdjecieduza.webp' : '/textures/corridor/ramkanazdjecieduza_painted.webp');
    const privateDraftsFrameTexture = useTexture('/textures/corridor/private_drafts_frame.webp');
    const privateDraftsFramePaintedTexture = useTexture(touch ? '/textures/corridor/private_drafts_frame.webp' : '/textures/corridor/private_drafts_frame_painted.webp');
    const treeTexture = useTexture('/textures/corridor/drzewkowdoniczce.webp');
    const grateTexture = useTexture('/textures/corridor/kratkawentylacyjna.webp');
    const flowerTexture = useTexture('/textures/corridor/kwiatekwdoniczce.webp');
    const coffeeTexture = usePropTexture(prints?.coffee ?? '/textures/corridor/decorations/coffee_cup.webp', colorTexture);
    const coffeeSteamTexture = useTexture('/textures/corridor/asap.webp', colorTexture);

    // --- Ceiling Lights (punkty światła) ---
    // Tekstury lamp
    const lampGrilleTexture = useTexture('/textures/corridor/kratanalampy.webp');
    const lampSideTexture = useTexture('/textures/corridor/bokilampy.webp');

    const lights = useMemo(() => {
        const items = [];
        // ===== REGULACJA ŚWIATEŁ =====
        const LIGHT_SPACING = 15;      // Odstęp między lampami
        const LIGHT_START_OFFSET = -5;  // Start z zapasem od początku (bo tam są drzwi poprzedniego segmentu)

        const startZ = zOffset + LIGHT_START_OFFSET;
        const endZ = zOffset - segmentLength + 10; // Zapas od końca (SegmentDoors jest na -75)

        for (let z = startZ; z > endZ; z -= LIGHT_SPACING) {
            items.push({ z });
        }
        return items;
    }, [segmentLength, zOffset]);

    // =============================================
    // RAMKI NA ZDJĘCIA (PICTURE FRAMES)
    // =============================================
    // Płaskie plane'y na ścianach z teksturą ramki.
    // Wewnątrz ramki można później dodać plakaty/zdjęcia.
    //
    // USTAWIENIA DO RĘCZNEJ REGULACJI:
    // - z: pozycja Z (gdzie na osi korytarza), obliczana jako zOffset - wartość
    // - side: 'left' lub 'right'
    // - width/height: rozmiar ramki
    // - y: pozycja Y (wysokość na ścianie, 0 = środek)
    const frames = useMemo(() => [
        {
            z: zOffset - 10,         // Między startem a Gallery (relZ -5 do -15)
            side: 'right',
            width: 2.5,              // Szerokość ramki
            height: 2.5 / 1.785,     // Legacy ratio 3200x1792
            y: 0.3,                  // Wysokość na ścianie
            id: 'frame-1',
            image: illustratedStories ? prints?.learning ?? learning : '/textures/corridor/rysuneknaobraz1.webp',
            imageWidth: illustratedStories ? 1.58 : 1.1,
            imageHeight: 1.1,
            offsetFromWall: 0.1, // Przesunięcie bliżej środka korytarza (0.1 unit)
        },
        {
            z: zOffset - 25,         // Między Gallery a Studio (relZ -20 do -30)
            side: 'left',
            width: 2.5,
            height: 2.5 / 1.785,
            y: 0.2,
            id: 'frame-2',
            image: illustratedStories ? prints?.tools ?? tools : '/textures/corridor/rysuneknaobrazek3.webp',
            imageWidth: illustratedStories ? 1.54 : 1.7,
            imageHeight: 1,
            offsetFromWall: 0.1
        },
        {
            z: zOffset - 40,         // Między Studio a About (relZ -34 do -46)
            side: 'right',
            width: 2.5,
            height: 2.5 / 1.785,
            y: 0.25,
            id: 'frame-private-drafts',
            offsetFromWall: 0.1,
            secretId: SECRET_IDS.CORRIDOR_FRAME,
            customFrameTexture: privateDraftsFrameTexture,
            customFramePaintedTexture: privateDraftsFramePaintedTexture
        },
        {
            z: zOffset - 55,         // Między About a Connect (relZ -50 do -60)
            side: 'left',
            width: 2.5,
            height: 2.5 / 1.785,
            y: 0.35,
            id: 'frame-4',
            image: prints?.work ?? '/textures/corridor/danis-at-work.webp',
            imageWidth: 1.47,
            imageHeight: 0.98,
            signature: 'Want your art here? Contact me!',
            signatureX: 0,
            signatureY: -0.41,
            signatureSize: 0.085,
            signatureColor: '#333333'
        },
    ], [zOffset, privateDraftsFrameTexture, privateDraftsFramePaintedTexture]);

    // =============================================
    // STOLIK (TABLE)
    // =============================================
    const woodTexture = useTexture('/textures/corridor/texturadrewnadonozekbiurka.webp');
    const tableTopTexture = usePropTexture(prints?.wood ?? '/textures/corridor/gorastolika.webp');

    // Tekstury szafki
    const cabinetFrontTexture = useTexture('/textures/corridor/szafkaprzod.webp');
    const cabinetRestTexture = useTexture('/textures/corridor/szafkaprzodgora.webp');

    // Klonujemy teksturę dla nóg, żeby ją obrócić (bo user mówi że jest poziomo a ma być pionowo)
    const legTexture = useMemo(() => {
        const tex = woodTexture.clone();
        tex.rotation = Math.PI / 2;
        tex.center.set(0.5, 0.5);
        return tex;
    }, [woodTexture]);

    // Konfiguracja stolika
    // Obrócony 90° i przyciągnięty do lewej ściany
    const tableConfig = useMemo(() => ({
        z: zOffset - 35,          // Pozycja Z (strefa między Studio a About)
        width: 2.0,               // Szerokość blatu (po obrocie: wzdłuż ściany)
        depth: 0.8,               // Głębokość blatu (po obrocie: od ściany w korytarz)
        height: 1.0,              // Wysokość całkowita
        legRadius: 0.08,          // Grubość nóg
        topThickness: 0.08,       // Grubość blatu
        x: -wallX + 0.42,         // Przy lewej ścianie (depth/2 + mały gap)
    }), [zOffset, wallX]);

    return (
        <group>
            {/* === LAMPY SUFITOWE === */}
            {lights.filter(light => light.z <= zClip).map((light, i) => {
                return (
                    <group key={`light-${i}`} position={[0, ceilingY, light.z]}>
                        {/* Obudowa lampy - podłużny prostokąt 3D */}
                        {/* GŁÓWNA BRYŁA */}
                        <mesh position={[0, -0.03, 0]}>
                            <boxGeometry args={[2.0, 0.06, 0.5]} />

                            {/* Short sides (Right/Left) */}
                            <meshBasicMaterial attach="material-0" color="#e8e8e8" roughness={0.6} />
                            <meshBasicMaterial attach="material-1" color="#e8e8e8" roughness={0.6} />

                            {/* Top (Hidden) */}
                            <meshBasicMaterial attach="material-2" color="#d0d0d0" roughness={0.8} />

                            {/* Bottom - Grille Texture 
                                Używamy przezroczystości, żeby odsłonić wewnętrzne światło.
                                Sama krata jest ciemna/metaliczna.
                            */}
                            <meshBasicMaterial
                                attach="material-3"
                                map={lampGrilleTexture}
                                transparent={true}
                                alphaTest={0.1}
                                side={THREE.DoubleSide}
                                color="#e0e0e0"
                                roughness={0.5}
                            />

                            {/* Long sides (Front/Back) - Side Texture */}
                            <meshBasicMaterial color={tint('#90b5ab')} attach="material-4" map={lampSideTexture} roughness={0.6} />
                            <meshBasicMaterial color={tint('#90b5ab')} attach="material-5" map={lampSideTexture} roughness={0.6} />
                        </mesh>

                        {/* WEWNĘTRZNE ŚWIATŁO (LIGHT PANEL) 
                            Siedzi WYŻEJ w obudowie, żeby kratka pod spodem była widoczna.
                        */}
                        <mesh
                            position={[0, -0.059, 0]}
                            rotation={[-Math.PI / 2, 0, 0]}
                        >
                            <planeGeometry args={[1.9, 0.4]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                toneMapped={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>

                        {/* RZECZYWISTE ŹRÓDŁO ŚWIATŁA (PointLight) - WYLACZONE */}
                        {/* <pointLight
                            position={[0, -1.5, 0]}
                            distance={6}
                            intensity={0.8}
                            color="#ffffff"
                            decay={2}
                        /> */}
                    </group>
                );
            })}

            {/* === STOLIK (obrócony 90°, przy lewej ścianie) === */}
            <group position={[tableConfig.x, floorY, tableConfig.z]} rotation={[0, Math.PI / 2, 0]}>
                {/* Nogi stolika */}
                {[
                    [-tableConfig.width / 2 + 0.1, -tableConfig.depth / 2 + 0.1],
                    [tableConfig.width / 2 - 0.1, -tableConfig.depth / 2 + 0.1],
                    [-tableConfig.width / 2 + 0.1, tableConfig.depth / 2 - 0.1],
                    [tableConfig.width / 2 - 0.1, tableConfig.depth / 2 - 0.1],
                ].map((pos, i) => (
                    <mesh key={`leg-${i}`} position={[pos[0], tableConfig.height / 2, pos[1]]}>
                        <boxGeometry args={[tableConfig.legRadius * 2, tableConfig.height, tableConfig.legRadius * 2]} />
                        <meshBasicMaterial color={tint('#9f542f')} map={legTexture} roughness={0.8} />
                    </mesh>
                ))}

                {/* Blat stolika */}
                <mesh position={[0, tableConfig.height + tableConfig.topThickness / 2, 0]}>
                    <boxGeometry args={[tableConfig.width, tableConfig.topThickness, tableConfig.depth]} />
                    <meshBasicMaterial color={tint('#bd7336')} attach="material-0" map={woodTexture} /> {/* Right */}
                    <meshBasicMaterial color={tint('#bd7336')} attach="material-1" map={woodTexture} /> {/* Left */}
                    <meshBasicMaterial color={tint('#efb163')} attach="material-2" map={tableTopTexture ?? woodTexture} roughness={0.5} /> {/* Top */}
                    <meshBasicMaterial attach="material-3" color="#e0e0e0" />   {/* Bottom */}
                    <meshBasicMaterial color={tint('#bd7336')} attach="material-4" map={woodTexture} /> {/* Front */}
                    <meshBasicMaterial color={tint('#bd7336')} attach="material-5" map={woodTexture} /> {/* Back */}
                </mesh>

                {/* KWIATEK NA STOLE */}
                <mesh
                    position={[0, tableConfig.height + tableConfig.topThickness + 0.2, 0]} // Na blacie
                    rotation={[0, -Math.PI / 4, 0]} // Lekki obrót
                >
                    <planeGeometry args={[0.3, 0.3 / 0.758]} />
                    <meshBasicMaterial color={tint('#85b460')}
                        map={flowerTexture}
                        transparent={true}
                        alphaTest={0.1}
                        side={THREE.DoubleSide}
                        roughness={0.8}
                    />
                </mesh>

                {prints && segmentIndex === 0 && <TableCat table={tableConfig} />}
                <TableCoffeeSecret
                    texture={coffeeTexture}
                    steamTexture={coffeeSteamTexture}
                    position={[-0.48, tableConfig.height + tableConfig.topThickness + 0.23, 0.18]}
                />
            </group>

            {/* =============================================
                RAMKI NA ZDJĘCIA NA ŚCIANACH
                =============================================
                Każda ramka to płaski plane z teksturą "ramka na zdjecie.png".
                Są przyczepione do ścian na przemian (lewa/prawa).
                
                Żeby zmienić pozycję/rozmiar konkretnej ramki,
                edytuj odpowiedni obiekt w tablicy 'frames' powyżej.
            */}
            {frames.map((frame) => (
                <InspectableFrame
                    key={frame.id}
                    frame={frame}
                    wallX={wallX}
                    frameTexture={frameTexture}
                    framePaintedTexture={framePaintedTexture}
                    CABIN_SKETCH_URL={CABIN_SKETCH_URL}
                    setCameraOverride={setCameraOverride}
                />
            ))}

            {/* === SZAFKA (CABINET) === */}
            {/* Prosty box jako placeholder, naprzeciwko drzwi About (Left -48) -> więc szafka na Right -51 */}
            <mesh
                position={[wallX - 0.26, floorY + 0.5, zOffset - 51]}
            // X: wallX - (depth/2) - mały margin
            // Y: floorY + (height/2)
            // Z: zOffset - 51 (blisko drzwi About)
            >
                {/* Wymiary: X=0.5 (głębokość od ściany), Y=1.0 (wysokość), Z=0.8 (szerokość wzdłuż ściany) */}
                <boxGeometry args={[0.5, 1.0, 1.0 * 0.8]} />
                {/* 
                    Materials for BoxGeometry:
                    0: Right (+x) - Wall side
                    1: Left (-x) - Corridor side (FRONT of cabinet) -> szafkaprzod.png
                    2: Top (+y) -> szafkaprzodgora.png
                    3: Bottom (-y) -> szafkaprzodgora.png (as requested)
                    4: Front (+z) -> szafkaprzodgora.png (side)
                    5: Back (-z) -> szafkaprzodgora.png (side)
                */}
                <meshBasicMaterial color={tint('#ad6339')} attach="material-0" map={cabinetRestTexture} />
                <meshBasicMaterial color={tint('#dfa464')} attach="material-1" map={cabinetFrontTexture} />
                <meshBasicMaterial color={tint('#ad6339')} attach="material-2" map={cabinetRestTexture} />
                <meshBasicMaterial color={tint('#ad6339')} attach="material-3" map={cabinetRestTexture} />
                <meshBasicMaterial color={tint('#ad6339')} attach="material-4" map={cabinetRestTexture} />
                <meshBasicMaterial color={tint('#ad6339')} attach="material-5" map={cabinetRestTexture} />
            </mesh>

            {/* === STOJĄCA RAMKA NA SZAFCE (STANDING FRAME) TERAZ JAKO EASTER EGG 404 === */}
            <Corridor404Secret
                position={[wallX - 0.26, floorY + 1.0 + 0.2, zOffset - 51]}
                rotation={[0, -Math.PI / 2 + 0.2, 0]}
            />


            {/* === DRZEWKO W DONICZCE (POTTED TREE) === */}
            {/* Kolo drzwi Contact (Right -62). Ustawiamy na -58, ODWROTNIE (Left). */}
            <mesh
                position={[-wallX + 0.8, floorY + 1.5, zOffset - 58]} // Left side
                rotation={[0, Math.PI / 4, 0]} // Obrócone w stronę korytarza (z lewej)
            >
                <planeGeometry args={[1.8, 1.8 / 0.602]} />
                <meshBasicMaterial color={tint('#73b765')}
                    map={treeTexture}
                    transparent={true}
                    alphaTest={0.1}
                    side={THREE.DoubleSide}
                    roughness={0.8}
                />
            </mesh>

            {/* === KRATKI WENTYLACYJNE (VENTILATION GRATES) === */}
            {/* Generujemy kratkę na przeciwległej ścianie dla każdego obrazu */}
            {frames.map((frame, i) => {
                const isFrameLeft = frame.side === 'left';
                const grateSide = isFrameLeft ? 'right' : 'left';

                return (
                    <mesh
                        key={`grate-${i}`}
                        position={[
                            grateSide === 'left' ? -wallX + 0.01 : wallX - 0.01,
                            ceilingY - 0.6, // Wysoko, tak jak ta pierwsza
                            frame.z // Ta sama pozycja Z co obrazu
                        ]}
                        rotation={[0, grateSide === 'left' ? Math.PI / 2 : -Math.PI / 2, 0]}
                    >
                        <planeGeometry args={[0.8, 0.8 / 1.968]} />
                        <meshBasicMaterial color={tint('#5a8b93')}
                            map={grateTexture}
                            transparent={true}
                            alphaTest={0.1}
                            side={THREE.DoubleSide}
                            roughness={0.8}
                        />
                    </mesh>
                );
            })}

        </group >
    );
};

export default CorridorDecorations;
