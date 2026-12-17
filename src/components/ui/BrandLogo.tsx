import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  dark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, dark = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
          dark
            ? 'border-white/15 bg-white/10 text-white'
            : 'border-navy-800/15 bg-navy-900 text-white'
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L4 6.5V12.5C4 17.2 7.4 20.9 12 22C16.6 20.9 20 17.2 20 12.5V6.5L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 7V17M8.5 10.5H15.5"
            stroke="#14B8A6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div
            className={`font-display text-sm font-bold tracking-tight leading-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            BCA Connect
          </div>
          <div
            className={`text-[11px] font-medium truncate ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Benevolence Christian Academy
          </div>
        </div>
      )}
    </div>
  );
};
