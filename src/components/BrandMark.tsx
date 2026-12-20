import type { BrandDivision } from '../types';

interface BrandMarkProps {
  division?: BrandDivision | 'parent';
  className?: string;
}

export function BrandMark({ division = 'parent', className = 'w-9 h-9' }: BrandMarkProps) {
  if (division === 'decor') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#8E3E35" />
        <path d="M24 10C27.5 14 29 18 24 23C19 18 20.5 14 24 10Z" fill="#FAF8F4" fillOpacity="0.95" />
        <path d="M36 22C32 25.5 28 27 23 22C28 17 32 18.5 36 22Z" fill="#F0D4A8" fillOpacity="0.92" />
        <path d="M12 22C16 18.5 20 17 25 22C20 27 16 25.5 12 22Z" fill="#F0D4A8" fillOpacity="0.92" />
        <path
          d="M24 23V37M24 31C20.5 30 18 28.5 16.5 26.5M24 33C27.5 32 30 30.5 31.5 28.5"
          stroke="#FAF8F4"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="24" cy="22" r="2.4" fill="#C69B4B" />
      </svg>
    );
  }

  if (division === 'aprende') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#23395B" />
        <path
          d="M11 19L24 12.5L37 19L24 25.5L11 19Z"
          stroke="#FAF8F4"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M16 22V30.5C16 32.5 19.6 34.5 24 34.5C28.4 34.5 32 32.5 32 30.5V22"
          stroke="#F0D4A8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M37 19V28" stroke="#C69B4B" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="37" cy="29.5" r="1.8" fill="#C69B4B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#1C3A2E" />
      <circle cx="24" cy="24" r="14.5" stroke="#C69B4B" strokeWidth="1.4" strokeOpacity="0.85" />
      <path
        d="M24 12C29.5 17 30 25 24 35C18 25 18.5 17 24 12Z"
        stroke="#FAF8F4"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M24 16V35M24 23C27 21.5 29 19.5 30.5 17M24 27C21 25.5 19 23.5 17.5 21"
        stroke="#C69B4B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
