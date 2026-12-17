import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';

const preview = import.meta.env.MODE === 'entrance';
const unit = 1.5 / 1024;

// Sample the original drawing in rigid pieces. The forearm overlaps the
// upper arm at the elbow so its rotation doesn't open a gap in the linework.
function AvatarPiece({ texture, left, top, width, height }) {
    const x = (left + width / 2 - 512) * unit;
    const y = (512 - top - height / 2) * unit;
    return (
        <mesh position={[x, y, 0]}>
            <planeGeometry args={[width * unit, height * unit]} onUpdate={geometry => {
                const uv = geometry.attributes.uv;
                for (let i = 0; i < uv.count; i++) {
                    const right = i % 2 === 1;
                    const bottom = i >= 2;
                    uv.setXY(i, (left + (right ? width : 0)) / 1024, 1 - (top + (bottom ? height : 0)) / 1024);
                }
                uv.needsUpdate = true;
            }} />
            <meshBasicMaterial color="#e0e0e0" map={texture} transparent />
        </mesh>
    );
}

export default function EntranceWindow({ avatar, frame, animate }) {
    const portrait = useThree(state => state.size.width / state.size.height < 0.62);
    const aboveSign = preview && portrait;
    const figure = useRef();
    const forearm = useRef();
    const wave = useRef();
    const elbowX = (953 - 512) * unit;
    const elbowY = (512 - 490) * unit;

    useEffect(() => {
        const character = figure.current;
        return () => {
            document.body.style.cursor = 'auto';
            gsap.killTweensOf([character.position, character.rotation]);
        };
    }, []);

    useEffect(() => () => wave.current?.kill(), [animate]);

    function greet() {
        if (!animate || !forearm.current) return;
        wave.current?.kill();
        wave.current = gsap.timeline()
            .to(forearm.current.rotation, { z: -0.34, duration: 0.19, ease: 'sine.inOut' })
            .to(forearm.current.rotation, { z: 0, duration: 0.19, repeat: 2, yoyo: true, ease: 'sine.inOut' });
    }

    function hover(event, inside) {
        event.stopPropagation();
        document.body.style.cursor = inside ? 'pointer' : 'auto';
        if (preview) {
            if (inside && event.pointerType !== 'touch') greet();
            return;
        }
        gsap.to(figure.current.position, {
            x: inside ? 0 : 1, duration: inside ? 0.5 : 0.4,
            ease: inside ? 'back.out(1.7)' : 'power2.in', overwrite: true,
        });
        gsap.to(figure.current.rotation, {
            z: inside ? 0.1 : 0, duration: inside ? 0.5 : 0.4,
            ease: inside ? 'power2.out' : 'power2.in', overwrite: true,
        });
    }

    return (
        <group position={aboveSign ? [0.54, 2.81, 0.18] : [2.5, 0, 0]} scale={aboveSign ? 0.63 : 1}>
            {aboveSign && (
                <mesh>
                    <planeGeometry args={[1.46, 1.46]} />
                    <meshBasicMaterial color="#e5e3de" />
                </mesh>
            )}
            <group ref={figure} position={preview ? [0.052, aboveSign ? 0.19 : 0.12, 0.04] : [1, 0, 0.04]}>
                {preview && animate ? <>
                    <AvatarPiece texture={avatar} left={0} top={0} width={818} height={1024} />
                    <AvatarPiece texture={avatar} left={818} top={471} width={206} height={553} />
                    <group ref={forearm} position={[elbowX, elbowY, 0.001]}>
                        <group position={[-elbowX, -elbowY, 0]}>
                            <AvatarPiece texture={avatar} left={818} top={0} width={206} height={486} />
                        </group>
                    </group>
                </> : (
                    <mesh>
                        <planeGeometry args={[1.5, 1.5]} />
                        <meshBasicMaterial color="#e0e0e0" map={avatar} transparent />
                    </mesh>
                )}
            </group>
            <mesh
                position={[0, 0, 0.3]}
                onPointerEnter={event => hover(event, true)}
                onPointerLeave={event => hover(event, false)}
                onClick={preview ? greet : undefined}
            >
                <planeGeometry args={[1.5, 1.5]} />
                <meshBasicMaterial color="#e0e0e0" map={frame} transparent />
            </mesh>
        </group>
    );
}
