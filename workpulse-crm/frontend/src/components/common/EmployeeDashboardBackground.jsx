
import React from 'react';

export default function InteractiveBackground() {
    return (
        <div
            aria-hidden="true"
            className="workpulse-background"
        >
            {/* Deep teal base */}
            <div className="wp-base" />

            {/* Animated aurora waves */}
            <div className="wp-aurora wp-aurora-one" />
            <div className="wp-aurora wp-aurora-two" />
            <div className="wp-aurora wp-aurora-three" />

            {/* Geometric rings */}
            <div className="wp-ring wp-ring-one" />
            <div className="wp-ring wp-ring-two" />
            <div className="wp-ring wp-ring-three" />

            {/* Floating particles */}
            <div className="wp-particles">
                <span className="wp-particle p1" />
                <span className="wp-particle p2" />
                <span className="wp-particle p3" />
                <span className="wp-particle p4" />
                <span className="wp-particle p5" />
                <span className="wp-particle p6" />
                <span className="wp-particle p7" />
                <span className="wp-particle p8" />
            </div>

            {/* Subtle technology grid */}
            <div className="wp-grid" />

            {/* Moving light line */}
            <div className="wp-light-line" />

            <style>{`

                .workpulse-background {
                    position: absolute;
                    inset: 0;
                    z-index: 0;
                    overflow: hidden;
                    pointer-events: none;
                    isolation: isolate;
                    background: #061f2a;
                }

                /* Base atmosphere */
                .wp-base {
                    position: absolute;
                    inset: 0;
                    background:
                        radial-gradient(
                            ellipse at 15% 15%,
                            rgba(32, 207, 203, 0.17),
                            transparent 38%
                        ),
                        radial-gradient(
                            ellipse at 85% 85%,
                            rgba(30, 119, 139, 0.2),
                            transparent 42%
                        ),
                        linear-gradient(
                            135deg,
                            #061f2a,
                            #0b3543,
                            #071d2b
                        );
                }

                /* Aurora waves */
                .wp-aurora {
                    position: absolute;
                    width: 65vw;
                    height: 65vw;
                    min-width: 500px;
                    min-height: 500px;
                    border-radius: 50%;
                    opacity: 0.22;
                    will-change: transform;
                }

                .wp-aurora-one {
                    top: -45%;
                    left: -20%;
                    background: radial-gradient(
                        circle,
                        rgba(32, 207, 203, 0.5) 0%,
                        rgba(32, 207, 203, 0.12) 35%,
                        transparent 70%
                    );
                    animation: aurora-one 22s ease-in-out infinite alternate;
                }

                .wp-aurora-two {
                    right: -25%;
                    bottom: -55%;
                    background: radial-gradient(
                        circle,
                        rgba(36, 160, 180, 0.45) 0%,
                        #4c7273 40%,
                        transparent 72%
                    );
                    animation: aurora-two 26s ease-in-out infinite alternate;
                }

                .wp-aurora-three {
                    top: 25%;
                    left: 35%;
                    width: 45vw;
                    height: 45vw;
                    background: radial-gradient(
                        circle,
                        rgba(99, 230, 226, 0.2),
                        transparent 68%
                    );
                    animation: aurora-three 18s ease-in-out infinite alternate;
                }

                /* Clean geometric rings */
                .wp-ring {
                    position: absolute;
                    border: 1px solid rgba(99, 230, 226, 0.18);
                    border-radius: 50%;
                    animation: ring-float 18s ease-in-out infinite alternate;
                }

                .wp-ring-one {
                    width: 430px;
                    height: 430px;
                    top: -180px;
                    right: 8%;
                    box-shadow: 0 0 35px #4c7273;
                }

                .wp-ring-two {
                    width: 300px;
                    height: 300px;
                    bottom: -130px;
                    left: 12%;
                    animation-delay: -6s;
                }

                .wp-ring-three {
                    width: 160px;
                    height: 160px;
                    top: 45%;
                    right: 18%;
                    border-color: rgba(99, 230, 226, 0.12);
                    animation-delay: -10s;
                }

                /* Floating particles */
                .wp-particles {
                    position: absolute;
                    inset: 0;
                }

                .wp-particle {
                    position: absolute;
                    width: 4px;
                    height: 4px;
                    border-radius: 50%;
                    background: #63e6e2;
                    box-shadow: 0 0 12px rgba(99, 230, 226, 0.8);
                    opacity: 0.55;
                    animation: particle-float 9s ease-in-out infinite alternate;
                }

                .p1 { top: 18%; left: 12%; animation-delay: 0s; }
                .p2 { top: 35%; left: 78%; animation-delay: -3s; }
                .p3 { top: 72%; left: 24%; animation-delay: -5s; }
                .p4 { top: 82%; left: 86%; animation-delay: -2s; }
                .p5 { top: 12%; left: 58%; animation-delay: -6s; }
                .p6 { top: 55%; left: 48%; animation-delay: -4s; }
                .p7 { top: 90%; left: 55%; animation-delay: -7s; }
                .p8 { top: 28%; left: 92%; animation-delay: -1s; }

                /* Subtle grid */
                .wp-grid {
                    position: absolute;
                    inset: 0;
                    opacity: 0.09;
                    background-image:
                        linear-gradient(
                            #4c7273 1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            #4c7273 1px,
                            transparent 1px
                        );
                    background-size: 65px 65px;
                    mask-image: linear-gradient(
                        to bottom,
                        black,
                        transparent 90%
                    );
                }

                /* Slowly travelling light */
                .wp-light-line {
                    position: absolute;
                    top: 60%;
                    left: -40%;
                    width: 35%;
                    height: 1px;
                    background: linear-gradient(
                        90deg,
                        transparent,
                        rgba(99, 230, 226, 0.65),
                        transparent
                    );
                    animation: light-travel 16s linear infinite;
                }

                /* Animations */
                @keyframes aurora-one {
                    from {
                        transform: translate(0, 0) scale(1);
                    }
                    to {
                        transform: translate(100px, 80px) scale(1.15);
                    }
                }

                @keyframes aurora-two {
                    from {
                        transform: translate(0, 0) scale(1);
                    }
                    to {
                        transform: translate(-100px, -70px) scale(1.12);
                    }
                }

                @keyframes aurora-three {
                    from {
                        transform: translate(-40px, 30px);
                    }
                    to {
                        transform: translate(80px, -60px);
                    }
                }

                @keyframes ring-float {
                    from {
                        transform: translateY(0) rotate(0deg);
                    }
                    to {
                        transform: translateY(-35px) rotate(12deg);
                    }
                }

                @keyframes particle-float {
                    from {
                        transform: translateY(0);
                        opacity: 0.25;
                    }
                    to {
                        transform: translateY(-45px);
                        opacity: 0.8;
                    }
                }

                @keyframes light-travel {
                    0% {
                        transform: translateX(0) rotate(-12deg);
                        opacity: 0;
                    }
                    15%, 75% {
                        opacity: 0.65;
                    }
                    100% {
                        transform: translateX(450%) rotate(-12deg);
                        opacity: 0;
                    }
                }

                /* Accessibility */
                @media (prefers-reduced-motion: reduce) {
                    .wp-aurora,
                    .wp-ring,
                    .wp-particle,
                    .wp-light-line {
                        animation: none !important;
                    }
                }

                /* Mobile optimization */
                @media (max-width: 640px) {
                    .wp-ring-one {
                        width: 280px;
                        height: 280px;
                    }

                    .wp-ring-two {
                        width: 200px;
                        height: 200px;
                    }

                    .wp-grid {
                        background-size: 45px 45px;
                    }
                }

            `}</style>
        </div>
    );
}
