import { createPaperTear } from './paperTear';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useScene } from '../../context/SceneContext';
import { useAudio } from '../../context/AudioManager';
import '../../styles/Preloader.scss'; // Reuse preloader styles

/**
 * PaperTransition - Reusable paper tear transition for teleportation
 * 
 * Listens to SceneContext teleportPhase:
 * - 'closing': Paper halves slide together (reverse of tear)
 * - 'teleporting': Paper is closed, waiting for destination load
 * - 'opening': Paper tears apart revealing new room
 */

// Reusable SVG Line Component (copied from Preloader)
const TearLineSVG = ({ svgPathData }) => (
    <svg
        className="preloader__overlay"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ pointerEvents: 'none' }}
    >
        <path
            d={svgPathData}
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="0.1"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const PaperTransition = () => {
    const {
        teleportPhase,
        startTeleportTransition,
        finishPaperOpen
    } = useScene();
    const { playTear } = useAudio();

    const containerRef = useRef(null);
    const leftHalfRef = useRef(null);
    const rightHalfRef = useRef(null);
    const timelineRef = useRef(null);

    const [{ svgPathData, leftClipPoly, rightClipPoly }] = useState(createPaperTear);

    // Handle teleport phases
    useEffect(() => {
        if (!leftHalfRef.current || !rightHalfRef.current || !containerRef.current) return;

        // Kill any existing timeline
        if (timelineRef.current) {
            timelineRef.current.kill();
        }

        if (teleportPhase === 'closing') {
            // Show container
            gsap.set(containerRef.current, { opacity: 1, display: 'block' });

            // Start with halves apart (like at end of preloader)
            gsap.set(leftHalfRef.current, { xPercent: -100, rotation: -2 });
            gsap.set(rightHalfRef.current, { xPercent: 100, rotation: 2 });

            // Animate halves together
            timelineRef.current = gsap.timeline({
                onComplete: () => {
                    startTeleportTransition(); // Move to 'teleporting' phase
                }
            });

            // Play paper sound
            playTear(0.6);

            timelineRef.current.to(leftHalfRef.current, {
                xPercent: 0,
                rotation: 0,
                duration: 0.8,
                ease: "power2.inOut"
            }, 'close');

            timelineRef.current.to(rightHalfRef.current, {
                xPercent: 0,
                rotation: 0,
                duration: 0.8,
                ease: "power2.inOut"
            }, 'close');
        }

        if (teleportPhase === 'teleporting') {
            // Paper is closed, TeleportRoom is loading the destination
            // TeleportRoom will call openTeleportTransition() when room is ready
            // No action needed here - just wait
        }

        if (teleportPhase === 'opening') {
            // Tear the paper apart
            timelineRef.current = gsap.timeline({
                onComplete: () => {
                    finishPaperOpen(); // Just clear the phase - teleport logic already done
                }
            });

            playTear(0.8);

            timelineRef.current.to(leftHalfRef.current, {
                xPercent: -100,
                rotation: -2,
                duration: 1.2,
                ease: "power3.inOut"
            }, 'tear');

            timelineRef.current.to(rightHalfRef.current, {
                xPercent: 100,
                rotation: 2,
                duration: 1.2,
                ease: "power3.inOut"
            }, 'tear');

            // Fade out container at end
            timelineRef.current.to(containerRef.current, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    gsap.set(containerRef.current, { display: 'none' });
                }
            }, '-=0.3');
        }

        return () => {
            if (timelineRef.current) {
                timelineRef.current.kill();
            }
        };
    }, [teleportPhase, startTeleportTransition, finishPaperOpen, playTear]);

    // Zostawiamy komponent cały czas w DOM (bez "return null"), 
    // żeby uniknąć laga pierwszego załadowania skomplikowanych ścieżek SVG.
    // if (!teleportPhase) return null;

    return (
        <div
            className="preloader"
            ref={containerRef}
            style={{ pointerEvents: 'none', display: 'none' }} // DOM starts hidden
        >
            {/* LEFT HALF */}
            <div
                className="preloader__half preloader__half--left"
                ref={leftHalfRef}
                style={{ clipPath: leftClipPoly }}
            >
                <TearLineSVG svgPathData={svgPathData} />
            </div>

            {/* RIGHT HALF */}
            <div
                className="preloader__half preloader__half--right"
                ref={rightHalfRef}
                style={{ clipPath: rightClipPoly }}
            >
                <TearLineSVG svgPathData={svgPathData} />
            </div>
        </div>
    );
};

export default PaperTransition;
