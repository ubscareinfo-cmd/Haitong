import React from 'react';

interface LogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  showTagline?: boolean;
}

export const HaitongLogo: React.FC<LogoProps> = ({
  variant = 'dark',
  className = '',
  showTagline = true
}) => {
  const isLight = variant === 'light';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Haitong Iconic Swirl Emblem */}
      <div className="relative w-10 h-10 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm" fill="none">
          <circle
            cx="50"
            cy="50"
            r="48"
            fill={isLight ? 'rgba(255,255,255,0.12)' : '#EAF2FA'}
            stroke={isLight ? 'rgba(255,255,255,0.28)' : '#C9DCEE'}
            strokeWidth="1.5"
          />
          <path
            d="M50 12 C 72 12, 88 28, 88 50 C 88 64, 78 78, 64 84 C 54 88, 44 87, 36 82 C 48 80, 58 72, 62 60 C 66 48, 62 36, 50 28 C 42 22, 32 20, 24 22 C 32 16, 40 12, 50 12 Z"
            fill={isLight ? '#FFFFFF' : '#0B5CAD'}
          />
          <path
            d="M50 88 C 28 88, 12 72, 12 50 C 12 36, 22 22, 36 16 C 46 12, 56 13, 64 18 C 52 20, 42 28, 38 40 C 34 52, 38 64, 50 72 C 58 78, 68 80, 76 78 C 68 84, 60 88, 50 88 Z"
            fill="#4DC3C0"
          />
          <circle cx="50" cy="50" r="7" fill={isLight ? '#FFFFFF' : '#0B5CAD'} />
          <circle cx="50" cy="50" r="4" fill="#4DC3C0" />
        </svg>
      </div>

      {/* Brand Text */}
      <div className="flex flex-col">
        <div className="flex items-baseline tracking-tight font-extrabold leading-none">
          <span className={`text-xl font-extrabold tracking-wide ${isLight ? 'text-white' : 'text-[#0B5CAD]'}`}>
            HAITONG
          </span>
          <span className={`text-xl font-bold ml-1.5 ${isLight ? 'text-[#F6D9A8]' : 'text-[#0A2A43]'}`}>
            BANK
          </span>
        </div>
        {showTagline && (
          <span
            className={`text-[9px] uppercase tracking-[0.2em] font-semibold mt-1 ${
              isLight ? 'text-white/80' : 'text-[#0A2A43]/70'
            }`}
          >
            Investment Banking
          </span>
        )}
      </div>
    </div>
  );
};
