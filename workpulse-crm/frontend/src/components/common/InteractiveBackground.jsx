
import React, { useEffect, useRef } from 'react';

export default function InteractiveBackground() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let frameId;
    let targetX = 0.5;
    let targetY = 0.5;
    let currentX = 0.5;
    let currentY = 0.5;

    const handleMove = (event) => {
      targetX = event.clientX / window.innerWidth;
      targetY = event.clientY / window.innerHeight;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.07;
      currentY += (targetY - currentY) * 0.07;

      root.style.setProperty('--mouse-x', `${currentX * 100}%`);
      root.style.setProperty('--mouse-y', `${currentY * 100}%`);

      root.style.setProperty(
        '--orb-x',
        `${(currentX - 0.5) * 35}px`
      );

      root.style.setProperty(
        '--orb-y',
        `${(currentY - 0.5) * 35}px`
      );

      frameId = requestAnimationFrame(animate);
    };

    if (!reducedMotion) {
      window.addEventListener('pointermove', handleMove, {
        passive: true
      });

      frameId = requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="workpulse-background"
    >
      {/* Base atmosphere */}
      <div className="wp-base" />

      {/* Interactive mouse spotlight */}
      <div className="wp-spotlight" />

      {/* Ambient light orbs */}
      <div className="wp-orbs">
        <div className="wp-orb wp-orb-one" />
        <div className="wp-orb wp-orb-two" />
        <div className="wp-orb wp-orb-three" />
      </div>

      {/* Subtle futuristic grid */}
      <div className="wp-grid" />

      {/* Decorative light streaks */}
      <div className="wp-light-streak wp-streak-one" />
      <div className="wp-light-streak wp-streak-two" />

      <style>{`

.workpulse-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  isolation: isolate;
  background: #061f2a;
  --mouse-x: 50%;
  --mouse-y: 50%;
  --orb-x: 0px;
  --orb-y: 0px;
}

/* Strong, visible background layers */
.wp-base {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 12% 20%, #12616a 0%, transparent 38%),
    radial-gradient(ellipse at 88% 75%, #103f58 0%, transparent 42%),
    linear-gradient(125deg, #061f2a, #4c7273 50%, #071c30);
}

/* Mouse-following light */
.wp-spotlight {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    400px circle at var(--mouse-x) var(--mouse-y),
    rgba(99, 230, 226, 0.24),
    transparent 72%
  );
}

/* Floating elements */
.wp-orbs {
  position: absolute;
  inset: 0;
  transform: translate(var(--orb-x), var(--orb-y));
  transition: transform 0.15s ease-out;
}

.wp-orb {
  position: absolute;
  border-radius: 50%;
  filter: none;
  will-change: transform;
  opacity: 0.8;
}

/* Large visible aqua ring */
.wp-orb-one {
  width: 320px;
  height: 320px;
  top: -100px;
  left: -80px;
  border: 2px solid rgba(99, 230, 226, 0.55);
  background: radial-gradient(
    circle,
    rgba(32, 207, 203, 0.22),
    #4c7273 70%
  );
  box-shadow: 0 0 65px rgba(32, 207, 203, 0.18),
              inset 0 0 45px rgba(32, 207, 203, 0.12);
  animation: wp-float-one 15s ease-in-out infinite alternate;
}

/* Bottom-right glowing circle */
.wp-orb-two {
  width: 400px;
  height: 400px;
  bottom: -180px;
  right: -100px;
  border: 1px solid rgba(99, 230, 226, 0.4);
  background: radial-gradient(
    circle,
    rgba(32, 207, 203, 0.2),
    rgba(32, 207, 203, 0.02) 70%
  );
  box-shadow: 0 0 80px rgba(32, 207, 203, 0.16);
  animation: wp-float-two 18s ease-in-out infinite alternate;
}

/* Small floating light */
.wp-orb-three {
  width: 150px;
  height: 150px;
  top: 35%;
  left: 65%;
  border: 1px solid rgba(99, 230, 226, 0.65);
  background: rgba(32, 207, 203, 0.12);
  box-shadow: 0 0 45px rgba(99, 230, 226, 0.28);
  animation: wp-float-three 12s ease-in-out infinite alternate;
}

/* Clear technology grid */
.wp-grid {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  background-image:
    linear-gradient(rgba(99, 230, 226, 0.2) 1px, transparent 1px),
    linear-gradient(90deg, rgba(99, 230, 226, 0.2) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(to bottom, black, transparent 95%);
}

/* Light streaks */
.wp-light-streak {
  position: absolute;
  height: 2px;
  width: 35%;
  background: linear-gradient(
    90deg,
    transparent,
    #63e6e2,
    transparent
  );
  opacity: 0.5;
}

.wp-streak-one {
  top: 28%;
  left: -5%;
  transform: rotate(-25deg);
  animation: wp-streak 8s linear infinite;
}

.wp-streak-two {
  bottom: 28%;
  right: -5%;
  transform: rotate(-25deg);
  animation: wp-streak 11s linear infinite reverse;
}

@keyframes wp-float-one {
  to { transform: translate(70px, 60px) rotate(15deg); }
}

@keyframes wp-float-two {
  to { transform: translate(-70px, -60px) rotate(-15deg); }
}

@keyframes wp-float-three {
  to { transform: translate(-40px, 50px) scale(1.12); }
}

@keyframes wp-streak {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.7; }
}

@media (prefers-reduced-motion: reduce) {
  .wp-orb,
  .wp-light-streak {
    animation: none !important;
  }
  .wp-orbs {
    transform: none;
  }
}

      `}</style>
    </div>
  );
}
