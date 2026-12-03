import React from 'react';

export function FilmSlateIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Hinged top clapper */}
      <path
        d="M4 11.5L26.5 5.5L28 10.5L5.5 16.5L4 11.5Z"
        fill="#F5F3EE"
        stroke="#18181B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M9 10.2L12.2 14.7M16.5 8.2L19.7 12.7M23.5 6.3L25.8 10.6" stroke="#18181B" strokeWidth="2.2" />
      {/* Slate body */}
      <rect
        x="4"
        y="13.5"
        width="24"
        height="14.5"
        rx="2"
        fill="#1E2028"
        stroke="#EAB308"
        strokeWidth="1.5"
      />
      {/* Slate lines */}
      <line x1="7.5" y1="18" x2="24.5" y2="18" stroke="#F5F3EE" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7.5" y1="21.5" x2="17.5" y2="21.5" stroke="#F5F3EE" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7.5" y1="24.8" x2="21" y2="24.8" stroke="#EAB308" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function CinemaCameraSVG({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Film reels */}
      <circle cx="20" cy="13" r="9" fill="#23262F" stroke="#D4D4D8" strokeWidth="1.75" />
      <circle cx="20" cy="13" r="2.5" fill="#F59E0B" />
      <circle cx="38" cy="13" r="9" fill="#23262F" stroke="#D4D4D8" strokeWidth="1.75" />
      <circle cx="38" cy="13" r="2.5" fill="#F59E0B" />
      {/* Camera body */}
      <rect x="12" y="21" width="32" height="20" rx="3" fill="#1C1E26" stroke="#D4D4D8" strokeWidth="1.75" />
      {/* Matte box / lens */}
      <path d="M44 26L56 21V41L44 36V26Z" fill="#272A35" stroke="#F59E0B" strokeWidth="1.75" strokeLinejoin="round" />
      {/* Viewfinder detail */}
      <rect x="17" y="26" width="12" height="8" rx="1.5" fill="#111318" stroke="#71717A" strokeWidth="1.2" />
      <circle cx="35.5" cy="27.5" r="1.5" fill="#10B981" />
    </svg>
  );
}

export function StudioLightSVG({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Light beam */}
      <path d="M29 12L46 4V34L29 26V12Z" fill="url(#fresnelBeam)" />
      {/* Lamp housing */}
      <rect x="11" y="12" width="18" height="14" rx="2.5" fill="#23262F" stroke="#D4D4D8" strokeWidth="1.6" />
      {/* Barn doors */}
      <path d="M29 11L34 7M29 27L34 31" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
      {/* Stand */}
      <path d="M20 26V39M20 39L12 45M20 39L28 45" stroke="#A1A1AA" strokeWidth="1.6" strokeLinecap="round" />
      <defs>
        <linearGradient id="fresnelBeam" x1="29" y1="19" x2="46" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F59E0B" stopOpacity="0.32" />
          <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function FilmStripDivider() {
  return (
    <div className="flex items-center gap-3 my-1 opacity-40" aria-hidden="true">
      <div className="h-[1px] flex-1 bg-zinc-700" />
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-1.5 rounded-[1px] bg-amber-500/70" />
        <span className="w-2 h-1.5 rounded-[1px] bg-zinc-500" />
        <span className="w-2 h-1.5 rounded-[1px] bg-amber-500/70" />
      </div>
      <div className="h-[1px] flex-1 bg-zinc-700" />
    </div>
  );
}
