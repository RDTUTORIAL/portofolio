import { useRef, useState, useMemo, useEffect } from 'react';
import { Html, useTexture, Text, useCursor } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import { colorTexture } from '../../textures';
import * as THREE from 'three';
import { useMessage } from './useMessage';
import './message-paper.scss';

const preview = import.meta.env.MODE === 'entrance';
const emptyFields = { message: '', email: '', subject: '' };

export default function MessagePaper({ position, onSend }) {
    const size = useThree(state => state.size);
    const controls = useRef(null);
    const [values, setValues] = useState(emptyFields);
    const [activeField, setActiveField] = useState(null);
    const { status, errors, sending, submit, edit } = useMessage(() => {
        setValues(emptyFields);
        onSend();
    });

    function updateDrawing(event) {
        if (!preview) setValues(Object.fromEntries(new FormData(event.currentTarget)));
        edit();
    }

    const form = (
        <form className="message-paper ph-no-capture" method="post" aria-label="Contact Danis" noValidate
            onSubmit={submit} ref={controls} onInput={updateDrawing}
            onFocus={e => setActiveField(e.target.name)} onBlur={() => setActiveField(null)}>
            <input type="email" name="email" aria-label="Email" placeholder="email..."
                autoComplete="email" maxLength={50} required readOnly={sending}
                aria-invalid={Boolean(errors.email)} />
            <input name="subject" aria-label="Subject" placeholder="subject..."
                maxLength={50} required readOnly={sending} aria-invalid={Boolean(errors.subject)} />
            <textarea name="message" aria-label="Message" placeholder="message..."
                maxLength={300} required readOnly={sending} aria-invalid={Boolean(errors.message)} />
            <div role="status">
                {Object.values(errors)[0]}
                {status === 'error' && <>Unconfirmed. Retry or <a href="/card" target="_blank" rel="noopener noreferrer">contact Danis</a>.</>}
                {status === 'success' && 'Message sent!'}
            </div>
            <button type="submit" aria-disabled={sending}>{sending ? 'SENDING…' : 'SEND'}</button>
        </form>
    );
    // Cabin Sketch lacks many Unicode glyphs. For those messages use the
    // browser's own fonts and keep the same focused form and unmodified values.
    const useDrawing = !preview && Object.values(values).every(value => !/[^ -~\r\n]/u.test(value));
    // At distanceFactor 1, 400 CSS pixels equal one world unit.
    const scale = Math.min(1, 1.26 * size.width / size.height);
    return (
        <group position={position}>
            <Html transform distanceFactor={1} scale={scale} rotation={[-Math.PI / 2, 0, 0]}
                zIndexRange={[5, 5]} pointerEvents={useDrawing ? 'none' : 'auto'}
                style={{ opacity: useDrawing ? 0 : 1 }}>
                {form}
            </Html>
            {useDrawing && (
                <PaperSurface controls={controls} fields={values} activeField={activeField}
                    isSubmitting={sending} submitStatus={status} errors={errors} />
            )}
        </group>
    );
}

const PAPER_WIDTH = 1.51; // Legacy ratio 1197/1340
const PAPER_HEIGHT = 1.7;
const FONT_PATH = '/fonts/CabinSketch-Regular.woff';

// Helper: Interactive Text Field with Smooth Animation and Invisible Hitbox
const InteractiveTextField = ({
    isActive,
    value,
    placeholder,
    cursor,

    // Layout props
    position,
    baseRotation,
    hitboxPosition,
    hitboxSize,

    // Style props
    fontSize,
    maxWidth,
    anchorX = 'left',
    anchorY = 'middle',
    fontPath,
    textAlign,
    lineHeight,

    // Interaction
    onClick
}) => {
    const textRef = useRef();
    const [hovered, setHovered] = useState(false);
    useCursor(hovered);

    // Animation targets
    // Smooth lift (Y) and wobble (Z rotation) on hover
    const targetY = hovered ? position[1] + 0.007 : position[1];
    const targetRotZ = hovered ? baseRotation[2] + 0.015 : baseRotation[2];

    useFrame((state, delta) => {
        // Smooth interpolation for "buttery" feel
        const t = delta * 12; // Speed factor
        if (textRef.current) {
            textRef.current.position.y = THREE.MathUtils.lerp(textRef.current.position.y, targetY, t);
            textRef.current.rotation.z = THREE.MathUtils.lerp(textRef.current.rotation.z, targetRotZ, t);
        }
    });

    return (
        <group
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onClick={(e) => {
                e.stopPropagation();
                onClick && onClick();
            }}
        >
            {/* Invisible Hitbox - colorWrite=false prevents grey artifacts while keeping raycast */}
            <mesh position={hitboxPosition} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={hitboxSize} />
                <meshBasicMaterial color="#e0e0e0" colorWrite={false} depthWrite={false} />
            </mesh>

            <Text
                renderOrder={1} // Ensure text renders on top of paper
                ref={textRef}
                position={position}
                rotation={baseRotation}
                fontSize={fontSize}
                color={hovered ? '#111111' : '#333333'} // Snap color, smooth motion
                font={fontPath}
                anchorX={anchorX}
                anchorY={anchorY}
                maxWidth={maxWidth}
                textAlign={textAlign}
                lineHeight={lineHeight}
            >
                {isActive ? (value + cursor) : (value || placeholder)}
            </Text>
        </group>
    );
};

// Helper: Smooth Animated Button
const SmoothButton = ({ texture, onClick, position, size, text, fontPath }) => {
    const groupRef = useRef();
    const [hovered, setHovered] = useState(false);
    useCursor(hovered);

    // Animation targets - match InteractiveTextField style
    const targetY = hovered ? position[1] + 0.007 : position[1];
    const targetRotZ = hovered ? 0.015 : 0;

    useFrame((state, delta) => {
        const t = delta * 12;
        if (groupRef.current) {
            // Lerp Y Position
            groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, t);
            // Lerp Z Rotation (tilt)
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, t);
            // Reset scale in case it was modified previously
            groupRef.current.scale.set(1, 1, 1);
        }
    });

    return (
        <group
            ref={groupRef}
            position={position}
            onClick={(e) => {
                e.stopPropagation();
                onClick && onClick();
            }}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
        >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={size} />
                <meshBasicMaterial color="#e0e0e0"
                    map={texture}
                    transparent
                    alphaTest={0.1}
                />
            </mesh>
            {text && (
                <Text
                    renderOrder={1}
                    position={[0, 0.005, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    fontSize={0.06}
                    color="#333333"
                    font={fontPath}
                    anchorX="center"
                    anchorY="middle"
                >
                    {text}
                </Text>
            )}
        </group>
    );
};

// The standard build keeps the original Three.js drawing and hit areas.
function PaperSurface({ controls, fields, activeField, isSubmitting, submitStatus, errors }) {
    const paperRef = useRef();
    const [cursorVisible, setCursorVisible] = useState(true);
    const { email, subject, message } = fields;
    function focus(name) {
        controls.current?.elements.namedItem(name)?.focus({ preventScroll: true });
    }

    const paperTexture = useTexture('/textures/contact/paper_form.webp', colorTexture);
    const buttonTexture = useTexture('/textures/contact/send_button.webp', colorTexture);

    // Cursor blink effect
    useEffect(() => {
        if (!activeField) return;
        const interval = setInterval(() => setCursorVisible(prev => !prev), 530);
        return () => clearInterval(interval);
    }, [activeField]);

    function handlePaperClick(event) {
        event.stopPropagation();
        const y = event.uv?.y;
        if (y > 0.82) focus('email');
        else if (y > 0.68) focus('subject');
        else if (y > 0.18) focus('message');
    }

    // Format message (word wrap)
    const formattedMessage = useMemo(() => {
        const maxCharsPerLine = 28;
        const maxLines = 10;
        const lines = [];
        const words = message.split(' ');
        let currentLine = '';

        const breakLongWord = (word) => {
            const chunks = [];
            while (word.length > maxCharsPerLine) {
                chunks.push(word.slice(0, maxCharsPerLine));
                word = word.slice(maxCharsPerLine);
            }
            if (word) chunks.push(word);
            return chunks;
        };

        words.forEach(word => {
            if (word.length > maxCharsPerLine) {
                if (currentLine) { lines.push(currentLine); currentLine = ''; }
                const brokenWord = breakLongWord(word);
                brokenWord.forEach((chunk, i) => {
                    if (i < brokenWord.length - 1) lines.push(chunk);
                    else currentLine = chunk;
                });
            } else if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
                currentLine = (currentLine + ' ' + word).trim();
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        });
        if (currentLine) lines.push(currentLine);
        return lines.slice(0, maxLines).join('\n');
    }, [message]);

    // Paper animation (flutter)
    useFrame((state) => {
        if (!paperRef.current) return;

        const time = state.clock.getElapsedTime();

        // Flutter animation
        paperRef.current.rotation.z = Math.sin(time * 0.5) * 0.005;
    });

    return (
        <group>
            {/* Main Paper Mesh - FRONT (with texture) */}
            <mesh ref={paperRef} rotation={[-Math.PI / 2, 0, 0]} onClick={handlePaperClick}>
                <planeGeometry args={[PAPER_WIDTH, PAPER_HEIGHT, 20, 20]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={paperTexture}
                    transparent
                    alphaTest={0.5}
                    side={THREE.FrontSide}
                    roughness={0.9}
                />
            </mesh>

            {/* Paper BACK (white) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[PAPER_WIDTH, PAPER_HEIGHT, 20, 20]} />
                <meshBasicMaterial
                    color="#f5f5f0"
                    side={THREE.BackSide}
                    roughness={0.9}
                />
            </mesh>

            {/* === INTERACTIVE FIELDS === */}
            <>
                <InteractiveTextField
                    isActive={activeField === 'email'}
                    value={email}
                    placeholder="email..."
                    cursor={cursorVisible ? '|' : ' '}
                    onClick={() => focus('email')}
                    // Layout
                    position={[-0.5, 0.008, -0.61]}
                    baseRotation={[-Math.PI / 2, 0, 0.02]}
                    hitboxPosition={[0, 0.005, -0.61]}
                    hitboxSize={[PAPER_WIDTH * 0.85, 0.08]}
                    // Style
                    fontSize={0.05}
                    maxWidth={PAPER_WIDTH * 0.8}
                    fontPath={FONT_PATH}
                />

                {/* Subject Field */}
                <InteractiveTextField
                    isActive={activeField === 'subject'}
                    value={subject}
                    placeholder="subject..."
                    cursor={cursorVisible ? '|' : ' '}
                    onClick={() => focus('subject')}
                    // Layout
                    position={[-0.5, 0.008, -0.46]}
                    baseRotation={[-Math.PI / 2, 0, 0.02]}
                    hitboxPosition={[0, 0.005, -0.46]}
                    hitboxSize={[PAPER_WIDTH * 0.85, 0.08]}
                    // Style
                    fontSize={0.05}
                    maxWidth={PAPER_WIDTH * 0.8}
                    fontPath={FONT_PATH}
                />

                {/* Message Field */}
                <InteractiveTextField
                    isActive={activeField === 'message'}
                    value={formattedMessage}
                    placeholder="message..."
                    cursor={cursorVisible ? '|' : ' '}
                    onClick={() => focus('message')}
                    // Layout
                    position={[-0.46, 0.008, -0.3]}
                    baseRotation={[-Math.PI / 2, 0, 0.02]}
                    hitboxPosition={[0, 0.005, 0.1]}
                    hitboxSize={[PAPER_WIDTH * 0.85, 0.55]}
                    // Style
                    fontSize={0.045}
                    maxWidth={PAPER_WIDTH * 0.75}
                    fontPath={FONT_PATH}
                    anchorY="top"
                    textAlign="left"
                    lineHeight={1.35}
                />

                {/* === SEND BUTTON === */}
                <SmoothButton
                    texture={buttonTexture}
                    onClick={() => controls.current?.requestSubmit()}
                    position={[0, 0.005, 0.68]}
                    size={[0.5, 0.13]}
                    text={isSubmitting ? 'SENDING...' : 'SEND'}
                    fontPath={FONT_PATH}
                />

                {/* === VALIDATION ERRORS === */}
                {Object.keys(errors).length > 0 && (
                    <Text
                        position={[0, 0.01, 0.55]}
                        rotation={[-Math.PI / 2, 0, 0]}
                        fontSize={0.035}
                        color="#cc3333"
                        font={FONT_PATH}
                        anchorX="center"
                        anchorY="middle"
                    >
                        {errors.email || errors.subject || errors.message || 'Please fill all fields'}
                    </Text>
                )}

                {/* === SUCCESS MESSAGE === */}
                {submitStatus === 'success' && (
                    <Text
                        position={[0, 0.02, 0.55]}
                        rotation={[-Math.PI / 2, 0, 0]}
                        fontSize={0.045}
                        color="#22aa44"
                        font={FONT_PATH}
                        anchorX="center"
                        anchorY="middle"
                    >
                        Message sent!
                    </Text>
                )}

                {/* === ERROR MESSAGE === */}
                {submitStatus === 'error' && (
                    <Text
                        position={[0, 0.02, 0.55]}
                        rotation={[-Math.PI / 2, 0, 0]}
                        fontSize={0.04}
                        color="#cc3333"
                        font={FONT_PATH}
                        anchorX="center"
                        anchorY="middle"
                    >
                        Failed to send. Try again.
                    </Text>
                )}
            </>
        </group>
    );
}
