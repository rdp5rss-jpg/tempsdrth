import { useEffect, useState } from 'react';

interface DemoWatermarkProps {
  text: string;
  logoUrl?: string;
}

export function DemoWatermark({ text, logoUrl }: DemoWatermarkProps) {
  const [imageError, setImageError] = useState(false);
  const trimmedUrl = logoUrl?.trim();

  useEffect(() => {
    setImageError(false);
  }, [trimmedUrl]);

  const showCustomBackdrop = Boolean(trimmedUrl) && !imageError;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    >
      {/* Subtle central emblem motif */}
      {showCustomBackdrop ? (
        <img
          src={trimmedUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.045]"
        />
      ) : (
        <svg
          viewBox="0 0 240 240"
          className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 text-[#F47920]/[0.035]"
          fill="currentColor"
        >
          <path d="M120 20C135 50 155 60 175 55C175 80 195 95 220 100C200 120 200 145 215 170C185 175 170 195 165 220C140 205 100 205 75 220C70 195 55 175 25 170C40 145 40 120 20 100C45 95 65 80 65 55C85 60 105 50 120 20Z" />
          <circle cx="120" cy="125" r="46" fill="#FFFCF8" />
          <circle cx="120" cy="125" r="26" fill="currentColor" />
        </svg>
      )}

      {/* Visible Diagonal DEMO Watermark Grid across every step */}
      <div className="absolute -inset-12 grid grid-cols-3 gap-12 -rotate-24 place-items-center opacity-[0.065]">
        {Array.from({ length: 12 }).map((_, idx) => (
          <span
            key={idx}
            className="text-xl sm:text-2xl font-extrabold tracking-[0.28em] uppercase text-[#A8550C]"
          >
            {text}
          </span>
        ))}
      </div>

      {/* Crisp Corner Watermark Stamp */}
      <div className="absolute right-4 top-3 text-[10px] font-bold tracking-[0.22em] uppercase text-[#A8550C]/55">
        {text}
      </div>
    </div>
  );
}
