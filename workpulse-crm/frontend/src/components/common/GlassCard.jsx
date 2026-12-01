import React from 'react';

export default function GlassCard({ children, className = '', hover = false }) {
  return (
    <div
      className={`glass-card ${
        hover ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-aqua' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
