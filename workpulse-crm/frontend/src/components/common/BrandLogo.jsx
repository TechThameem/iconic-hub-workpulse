import React from 'react';

/**
 * Dedicated ICONIC HUB logo placeholder component.
 * Uses the static SVG asset in /assets/iconic-hub-logo.svg so it can be
 * swapped with the official company logo file without distortion.
 */
export default function BrandLogo({
  variant = 'dark',
  showSubtitle = true,
  collapsed = false,
  className = '',
}) {
  const isLightText = variant === 'sidebar';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#20CFCB]/30 bg-[#123F46] shadow-aqua-sm">
        <img
          src="/assets/iconic-hub-logo.png"
          alt="ICONIC HUB Logo"
          className="h-full w-full object-contain"
        />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span
            className={`text-sm font-bold tracking-wider uppercase ${isLightText ? 'text-white' : 'text-[#123F46]'
              }`}
          >
            ICONIC HUB
          </span>
          {showSubtitle && (
            <span
              className={`text-xs font-medium ${isLightText ? 'text-[#63E6E2]' : 'text-[#20CFCB]'
                }`}
            >
              WorkPulse CRM
            </span>
          )}
        </div>
      )}
    </div>
  );
}
