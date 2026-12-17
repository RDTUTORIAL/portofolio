import { createPaperTear } from './paperTear';
import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useAudio } from '../../context/AudioManager';

// Reusable SVG Line Component (now accepts ref)
const TearLineSVG = ({ svgPathData, pathLength, strokeDashoffset, pathRef }) => (
  <svg
    className="preloader__overlay"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    style={{ pointerEvents: 'none' }}
  >
    <path
      ref={pathRef}
      d={svgPathData}
      fill="none"
      stroke="#1a1a1a"
      strokeWidth="0.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        strokeDasharray: pathLength,
        strokeDashoffset: strokeDashoffset,
      }}
    />
  </svg>
);

// New Ring Loader - Cleaner circle that spins around text
const RingLoader = () => (
  <div className="preloader__ring">
    <svg width="120" height="120" viewBox="0 0 100 100" style={{ overflow: 'visible' }}>
      <circle
        cx="50" cy="50" r="45"
        fill="none"
        stroke="#000"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="10 15"
        opacity="0.8"
      />
      <circle
        cx="50" cy="50" r="35"
        fill="none"
        stroke="#000"
        strokeWidth="1"
        strokeLinecap="round"
        strokeDasharray="5 10"
        opacity="0.5"
        style={{
          animation: 'ring-spin-reverse 4s linear infinite',
          transformOrigin: '50% 50%'
        }}
      />
    </svg>
    <style>{`
      @keyframes ring-spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
      }
      @keyframes ring-spin-reverse {
        0% { transform: rotate(360deg); }
        100% { transform: rotate(0deg); }
      }
      .preloader__ring {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 120px;
        height: 120px;
        pointer-events: none;
        z-index: 5;
        animation: ring-spin 10s linear infinite;
      }
    `}</style>
  </div>
);

const percentageStyle = {
  position: 'absolute',
  top: '50%',
  left: '0',
  width: '100%',
  transform: 'translateY(-50%)',
  textAlign: 'center',
  zIndex: 20,
  fontFamily: "'Inter', sans-serif",
  fontSize: '2rem',
  fontWeight: 'bold',
  mixBlendMode: 'multiply',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  overflow: 'visible'
};

const Preloader = ({ onComplete, ready }) => {

  const { playTear } = useAudio();
  // Use refs for animation targets
  const containerRef = useRef(null);
  const leftHalfRef = useRef(null);
  const rightHalfRef = useRef(null);
  const pathLeftRef = useRef(null);
  const pathRightRef = useRef(null);
  const textLeftRef = useRef(null);
  const textRightRef = useRef(null);

  const trackerRef = useRef({ val: 0 });

  const [{ svgPathData, leftClipPoly, rightClipPoly }] = useState(createPaperTear);

  const pathLength = 120;
  useEffect(() => {
    const tracker = trackerRef.current;
    const manager = THREE.DefaultLoadingManager;
    const previous = manager.onProgress;
    let tween;
    let timeline;
    let target = tracker.val;
    let frame;

    function draw() {
      const offset = pathLength * (1 - tracker.val / 100);
      const percentage = Math.round(tracker.val) + '%';
      textLeftRef.current.textContent = textRightRef.current.textContent = percentage;
      pathLeftRef.current.style.strokeDashoffset = pathRightRef.current.style.strokeDashoffset = offset;
    }

    function advance(value) {
      if (value <= target) return;
      target = value;
      tween?.kill();
      tween = gsap.to(tracker, { val: target, duration: 0.4, ease: 'power2.out', onUpdate: draw });
    }

    if (!ready) {
      manager.onProgress = (url, loaded, total) => {
        previous?.(url, loaded, total);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => advance(90 * loaded / total));
      };
    } else {
      // Scene commit is authoritative even when cached textures finished before mount.
      timeline = gsap.timeline({ onComplete });
      timeline.to(tracker, { val: 100, duration: 0.4, ease: 'power2.out', onUpdate: draw });
      timeline.call(() => playTear(0.8));
      timeline.to(leftHalfRef.current, { xPercent: -100, rotation: -2, duration: 1.8, ease: 'power3.inOut' }, 'tear');
      timeline.to(rightHalfRef.current, { xPercent: 100, rotation: 2, duration: 1.8, ease: 'power3.inOut' }, 'tear');
      timeline.to(containerRef.current, { opacity: 0, duration: 0.5 }, '-=0.5');
    }

    return () => {
      if (!ready) manager.onProgress = previous;
      cancelAnimationFrame(frame);
      tween?.kill();
      timeline?.kill();
    };
  }, [ready, onComplete, playTear]);

  return (
    <div className="preloader" ref={containerRef}>
      {/* LEFT HALF */}
      <div
        className="preloader__half preloader__half--left"
        ref={leftHalfRef}
        style={{ clipPath: leftClipPoly }}
      >
        {/* Content: Percentage & Line */}
        <div className="preloader__percentage" style={percentageStyle}>
          <span ref={textLeftRef}>0%</span>
          <RingLoader />
        </div>

        {/* SVG is now INSIDE the clipped half */}
        <TearLineSVG pathRef={pathLeftRef} svgPathData={svgPathData} pathLength={pathLength} strokeDashoffset={pathLength} />
      </div>

      {/* RIGHT HALF */}
      <div
        className="preloader__half preloader__half--right"
        ref={rightHalfRef}
        style={{ clipPath: rightClipPoly }}
      >
        {/* Content: Percentage & Line */}
        <div className="preloader__percentage" style={percentageStyle}>
          <span ref={textRightRef}>0%</span>
          <RingLoader />
        </div>

        {/* SVG is now INSIDE the clipped half */}
        <TearLineSVG pathRef={pathRightRef} svgPathData={svgPathData} pathLength={pathLength} strokeDashoffset={pathLength} />
      </div>
    </div>
  );
};

export default Preloader;
