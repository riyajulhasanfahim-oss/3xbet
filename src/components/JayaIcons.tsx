import React from 'react';
import { CategoryId, DrawerNavId } from '../types/jaya9';

const JOYA9_LOGO_IMG = '/assets/aistudio/IMG_20261209_092457_130_1cb615cb.jpg';

export const Jaya9Logo: React.FC<{ className?: string }> = ({ className = 'h-7' }) => (
  <div className={`${className} inline-flex items-center gap-1.5 select-none`} aria-label="Joya9">
    <img
      src={JOYA9_LOGO_IMG}
      alt="Joya9 J9 Logo"
      className="h-full aspect-square rounded-md object-cover bg-white shadow-xs shrink-0"
    />
    <span className="font-display font-black italic text-xl sm:text-2xl tracking-wide leading-none bg-gradient-to-b from-[#FFE600] via-[#FF9D00] to-[#F25200] bg-clip-text text-transparent drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
      Joya9
    </span>
  </div>
);

export const J9AppIcon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <img
    src={JOYA9_LOGO_IMG}
    alt="Joya9 App Icon"
    className={`${className} rounded-lg object-cover bg-white shadow-sm border border-orange-200 shrink-0`}
  />
);

export const BangladeshFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={`${className} rounded-full shrink-0`} aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#006A4E" />
    <circle cx="11" cy="12" r="5.5" fill="#F42A41" />
  </svg>
);

export const CategoryIcon: React.FC<{
  id: DrawerNavId | CategoryId;
  active?: boolean;
  tone?: 'gold-tab' | 'dark-row';
  className?: string;
}> = ({ id, active = false, tone = 'gold-tab', className = 'w-7 h-7' }) => {
  const stroke =
    tone === 'dark-row'
      ? active
        ? '#FCD34D'
        : '#6EE7B7'
      : active
        ? '#140E02'
        : '#7DD3C0';
  const fill = stroke;
  const flameInner =
    tone === 'dark-row'
      ? active
        ? '#0E2326'
        : '#6EE7B7'
      : active
        ? '#E5A922'
        : '#7DD3C0';
  const cardBg =
    tone === 'dark-row'
      ? active
        ? '#132B2E'
        : '#0A191C'
      : active
        ? '#E5A922'
        : '#0B1E21';

  switch (id) {
    case 'hot':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.5 2.5C12.5 2.5 16.5 6.2 16.5 10.2C16.5 11.4 16 12.4 15.2 13.1C15.9 12.3 16.1 11.2 15.8 10.3C17.8 11.7 19 13.8 19 16.1C19 19.6 15.9 22 12 22C8.1 22 5 19.4 5 15.8C5 12.5 7.4 9.7 9.6 7.4C10.9 6 12.1 4.4 12.5 2.5Z"
            fill={active ? fill : 'none'}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 20C10.1 20 8.8 18.7 8.8 17C8.8 15.5 10 14.3 11.2 13.2C11.9 14.3 13 15 13.7 16.1C14.3 15.4 14.4 14.6 14.3 14C15.1 14.8 15.5 15.9 15.5 17C15.5 18.7 14 20 12 20Z"
            fill={flameInner}
          />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H14.5V15H9.5V21H4C3.45 21 3 20.55 3 20V10.5Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'cricket':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.8 4.2L19.8 9.2L10.3 18.7L5.3 13.7L14.8 4.2Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M7.5 16.5L4 20" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17.5" cy="18" r="2.2" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'casino':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="3.5"
            y="6"
            width="9.5"
            height="13.5"
            rx="1.6"
            transform="rotate(-12 3.5 6)"
            stroke={stroke}
            strokeWidth="1.7"
          />
          <rect
            x="11"
            y="5"
            width="9.5"
            height="13.5"
            rx="1.6"
            transform="rotate(8 11 5)"
            fill={cardBg}
            stroke={stroke}
            strokeWidth="1.7"
          />
          <path
            d="M15.4 10.2C14.7 9.4 13.4 9.7 13.4 10.8C13.4 12.1 15.4 13.5 15.4 13.5C15.4 13.5 17.4 12.1 17.4 10.8C17.4 9.7 16.1 9.4 15.4 10.2Z"
            fill={fill}
          />
        </svg>
      );
    case 'slot':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 5H17.5L11.5 19H8L13.5 8H6V5Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M18.5 7L14 19" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="11.5"
            y="2.5"
            width="9"
            height="16.5"
            rx="1.8"
            transform="rotate(28 11.5 2.5)"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line x1="8.2" y1="9.6" x2="14.2" y2="12.8" stroke={stroke} strokeWidth="1.6" />
          <circle cx="13.5" cy="7.5" r="1.2" fill={fill} />
          <circle cx="9.2" cy="14.5" r="1.2" fill={fill} />
        </svg>
      );
    case 'sports':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke={stroke} strokeWidth="1.8" />
          <polygon points="12,7.5 15.8,10.3 14.3,14.8 9.7,14.8 8.2,10.3" stroke={stroke} strokeWidth="1.5" />
          <line x1="12" y1="3.5" x2="12" y2="7.5" stroke={stroke} strokeWidth="1.4" />
          <line x1="15.8" y1="10.3" x2="20" y2="9" stroke={stroke} strokeWidth="1.4" />
          <line x1="8.2" y1="10.3" x2="4" y2="9" stroke={stroke} strokeWidth="1.4" />
          <line x1="9.7" y1="14.8" x2="7" y2="18.8" stroke={stroke} strokeWidth="1.4" />
          <line x1="14.3" y1="14.8" x2="17" y2="18.8" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'fishing':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 15.5C6.5 11.2 10.5 9.8 14 11.5C15.5 12.2 16.5 13.5 17 15C14.5 16.8 9.5 17.8 4.5 15.5Z"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M17 15L20 12.5V17.5L17 15Z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10 10.5C10 6.5 13.5 4.5 17 5.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="13.5" r="0.9" fill={fill} />
        </svg>
      );
    case 'crash':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M20 4L14 10L16 19L13 20L10.5 13.5L6.5 17.5L7 20L5 21L4 17.5L1 16.5L2 14.5L4.5 15L8.5 11L2 8.5L3 5.5L12 7.5L18 2L20 4Z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'promotions':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.5 3C12.5 3 18 7.2 18 13C18 16.9 15.3 20 12 20C8.7 20 6 16.9 6 13C6 9.8 8.3 7 10.5 5.2L12.5 3Z"
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M9.8 15.5L14.2 10.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="10" cy="11.2" r="1" fill={fill} />
          <circle cx="14" cy="15" r="1" fill={fill} />
        </svg>
      );
    case 'referral':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="5.5" r="2.5" stroke={stroke} strokeWidth="1.7" />
          <circle cx="5.5" cy="17.5" r="2.5" stroke={stroke} strokeWidth="1.7" />
          <circle cx="18.5" cy="17.5" r="2.5" stroke={stroke} strokeWidth="1.7" />
          <path d="M10.5 7.8L6.8 15.2M13.5 7.8L17.2 15.2M8 17.5H16" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    default:
      return null;
  }
};
