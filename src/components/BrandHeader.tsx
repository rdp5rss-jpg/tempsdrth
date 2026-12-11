import { useEffect, useState } from 'react';
import { UiTextConfig } from '../types/demo';

interface BrandHeaderProps {
  config: UiTextConfig;
}

export function BrandHeader({ config }: BrandHeaderProps) {
  const [imageError, setImageError] = useState(false);
  const logoUrl = config.branding.logoUrl?.trim();

  useEffect(() => {
    setImageError(false);
  }, [logoUrl]);

  const showCustomLogo = Boolean(logoUrl) && !imageError;
  const logoHeight = Math.min(Math.max(config.branding.logoHeightPx || 40, 24), 64);
  const showBrandName = config.branding.showBrandName !== false;

  return (
    <header className="w-full select-none">
      {/* Top White Logo Area */}
      <div className="flex items-center justify-between gap-3 bg-white px-5 py-4 sm:px-7 sm:py-5">
        <div className="flex items-center gap-3 min-w-0">
          {showCustomLogo ? (
            <img
              src={logoUrl}
              alt={config.branding.logoAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              style={{ height: `${logoHeight}px` }}
              className="w-auto max-w-[190px] shrink-0 object-contain"
            />
          ) : (
            <svg
              viewBox="0 0 48 48"
              style={{ height: `${logoHeight}px`, width: `${logoHeight}px` }}
              className="shrink-0"
              role="img"
              aria-label={config.branding.logoAlt}
            >
              <path
                d="M24 4C27 10 31 12 35 11C35 16 39 19 44 20C40 24 40 29 43 34C37 35 34 39 33 44C28 41 20 41 15 44C14 39 11 35 5 34C8 29 8 24 4 20C9 19 13 16 13 11C17 12 21 10 24 4Z"
                fill="#F47920"
              />
              <circle cx="24" cy="25" r="10.5" fill="#FFFFFF" />
              <circle cx="24" cy="25" r="6" fill="#F47920" />
              <path
                d="M15.5 29.5C18 27.5 21 26.8 24 26.8C27 26.8 30 27.5 32.5 29.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M24 14.5V16.8M17.2 17.6L18.8 19.2M30.8 17.6L29.2 19.2"
                stroke="#F47920"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}

          {showBrandName && (
            <span className="font-serif-brand text-xl sm:text-[22px] font-medium tracking-tight text-[#F47920] truncate">
              {config.branding.name}
            </span>
          )}
        </div>

        <span className="shrink-0 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#9A5B25]">
          {config.branding.badge}
        </span>
      </div>

      {/* Vibrant Orange Feature Banner */}
      <div className="flex items-center gap-3.5 bg-gradient-to-r from-[#F47920] to-[#EA6912] px-5 py-3.5 sm:px-7 text-white">
        <div
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/10"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-white translate-x-1.5" />
        </div>
        <p className="text-xs sm:text-sm font-bold tracking-[0.06em] uppercase leading-snug text-white">
          {config.branding.bannerTitle}
        </p>
      </div>
    </header>
  );
}
