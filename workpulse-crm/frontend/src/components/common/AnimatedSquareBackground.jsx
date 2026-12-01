
import React from 'react';
import './AnimatedSquareBackground.css';

const bubbles = [
    { left: '10%', size: 40, duration: 25 },
    { left: '20%', size: 80, delay: 2, duration: 17 },
    { left: '25%', size: 40, delay: 4, duration: 22 },
    { left: '40%', size: 60, duration: 22, opacity: 0.25 },
    { left: '70%', size: 40, duration: 25 },
    { left: '80%', size: 120, delay: 3, duration: 20 },
    { left: '32%', size: 160, delay: 7, duration: 25 },
    { left: '55%', size: 20, delay: 15, duration: 40 },
    { left: '25%', size: 12, delay: 2, duration: 40 },
    { left: '90%', size: 160, delay: 11, duration: 28 },
];

export default function AnimatedSquareBackground() {
    return (
        <div className="square-bubble-background" aria-hidden="true">
            <ul className="square-bubbles">
                {bubbles.map((bubble, index) => (
                    <li
                        key={index}
                        style={{
                            left: bubble.left,
                            width: `${bubble.size}px`,
                            height: `${bubble.size}px`,
                            animationDelay: `${bubble.delay || 0}s`,
                            animationDuration: `${bubble.duration}s`,
                            backgroundColor: `rgba(99, 230, 226, ${bubble.opacity || 0.13})`,
                        }}
                    />
                ))}
            </ul>
        </div>
    );
}
