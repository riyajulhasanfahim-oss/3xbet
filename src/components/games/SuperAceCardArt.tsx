import React from 'react';

export type SuperAceSymbolId =
  | 'ace'
  | 'king'
  | 'queen'
  | 'jack'
  | 'spade'
  | 'heart'
  | 'diamond'
  | 'club'
  | 'joker_small'
  | 'joker_big'
  | 'scatter';

export const SuperAceLogoSvg: React.FC<{ className?: string }> = ({
  className = 'h-8',
}) => (
  <svg
    viewBox="0 0 216 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="SuperAce"
  >
    <defs>
      <linearGradient id="saGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="38%" stopColor="#FDE047" />
        <stop offset="72%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#9A4E06" />
      </linearGradient>
    </defs>
    <text
      x="108"
      y="34"
      textAnchor="middle"
      fill="url(#saGoldGrad)"
      stroke="#1A0902"
      strokeWidth="4"
      paintOrder="stroke"
      fontFamily="Outfit, sans-serif"
      fontWeight="900"
      fontSize="32"
      letterSpacing="-0.5"
    >
      SuperAce
    </text>
  </svg>
);

export const BuyBonusGemSvg: React.FC<{ className?: string }> = ({
  className = 'w-14 h-12',
}) => (
  <svg
    viewBox="0 0 88 76"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="saRubyGem" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="45%" stopColor="#DC2626" />
        <stop offset="100%" stopColor="#7F1D1D" />
      </linearGradient>
      <linearGradient id="saBuyText" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="55%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    {/* Octagonal faceted ruby crystal */}
    <polygon
      points="28,6 60,6 78,24 78,52 60,70 28,70 10,52 10,24"
      fill="url(#saRubyGem)"
      stroke="#FCA5A5"
      strokeWidth="2.5"
    />
    <polygon
      points="32,14 56,14 68,26 68,50 56,62 32,62 20,50 20,26"
      fill="#B91C1C"
      stroke="#FDA4AF"
      strokeWidth="1"
      opacity="0.7"
    />
    <text
      x="44"
      y="35"
      textAnchor="middle"
      fill="url(#saBuyText)"
      stroke="#450A0A"
      strokeWidth="3"
      paintOrder="stroke"
      fontFamily="Outfit, sans-serif"
      fontWeight="900"
      fontSize="20"
    >
      BUY
    </text>
    <text
      x="44"
      y="56"
      textAnchor="middle"
      fill="url(#saBuyText)"
      stroke="#450A0A"
      strokeWidth="3"
      paintOrder="stroke"
      fontFamily="Outfit, sans-serif"
      fontWeight="900"
      fontSize="16"
    >
      BONUS
    </text>
  </svg>
);

export const CardBackArt: React.FC = () => (
  <div className="w-full h-full rounded-[4px] bg-gradient-to-br from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] p-1 border border-[#FCA5A5]/60 flex items-center justify-center">
    <div className="w-full h-full rounded-[2px] border border-amber-200/50 bg-[radial-gradient(circle_at_center,rgba(254,240,138,0.22),transparent_70%)] flex items-center justify-center">
      <div className="w-4 h-4 rotate-45 border border-amber-200/75 flex items-center justify-center">
        <div className="w-1.5 h-1.5 bg-amber-200/80" />
      </div>
    </div>
  </div>
);

export const SuperAceCardArt: React.FC<{
  symbolId: SuperAceSymbolId;
  isGolden?: boolean;
}> = ({ symbolId, isGolden }) => {
  switch (symbolId) {
    case 'ace':
      return (
        <div className="relative w-full h-full flex items-center justify-center p-1">
          <span className="absolute top-0.5 left-1 font-serif font-black text-[14px] sm:text-[15px] text-[#172030] leading-none">
            A
          </span>
          <svg viewBox="0 0 64 72" className="w-[82%] h-[82%] drop-shadow-xs">
            <defs>
              <linearGradient id="aceGoldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id="aceBlackSpade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="60%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
            </defs>
            <path
              d="M32 6 C20 21 6 31 6 44 C6 54 14 60 22 60 C26.5 60 29.5 58 31 55.5 L27 67 L37 67 L33 55.5 C34.5 58 37.5 60 42 60 C50 60 58 54 58 44 C58 31 44 21 32 6 Z"
              fill="url(#aceBlackSpade)"
              stroke="url(#aceGoldTrim)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <text
              x="32"
              y="44"
              textAnchor="middle"
              fill="#FDE047"
              fontFamily="Outfit, sans-serif"
              fontWeight="900"
              fontSize="11.5"
              letterSpacing="0.8"
            >
              ACE
            </text>
          </svg>
        </div>
      );

    case 'king':
      return (
        <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
          <span
            className={`absolute top-0.5 left-1 z-10 font-serif font-black text-[14px] sm:text-[15px] leading-none ${
              isGolden ? 'text-[#78350F]' : 'text-[#172030]'
            }`}
          >
            K
          </span>
          <svg
            viewBox="0 0 74 92"
            preserveAspectRatio="xMidYMax meet"
            className="w-full h-full"
          >
            {/* Flowing Golden-Amber Side Hair Curls */}
            <path
              d="M21,28 C14,29 12,35 15,39 C12,42 12,47 16,50 C14,53 16,58 20,59 L23,30 Z"
              fill="#D97706"
              stroke="#111827"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M57,28 C64,29 66,35 63,39 C66,42 66,47 62,50 C64,53 62,58 58,59 L55,30 Z"
              fill="#D97706"
              stroke="#111827"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Inner curl highlights */}
            <path d="M16,35 Q19,37 17,41 M17,45 Q20,47 18,51" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeLinecap="round" />
            <path d="M62,35 Q59,37 61,41 M61,45 Q58,47 60,51" fill="none" stroke="#FEF3C7" strokeWidth="1" strokeLinecap="round" />

            {/* Royal Crown */}
            <polygon
              points="20,24 19,9 28,17 34,7 40,17 46,7 52,17 59,9 58,24"
              fill="#FBBF24"
              stroke="#111827"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Dark Crown Inner Triangles */}
            <polygon points="24,23 28,17 32,23" fill="#7C2D12" />
            <polygon points="36,23 40,17 44,23" fill="#7C2D12" />
            <polygon points="48,23 52,17 56,23" fill="#7C2D12" />
            {/* Dark Studded Crown Band */}
            <rect x="20" y="22.5" width="38" height="6" rx="1" fill="#1E293B" stroke="#111827" strokeWidth="1.5" />
            <circle cx="25" cy="25.5" r="1.4" fill="#FDE68A" />
            <circle cx="32" cy="25.5" r="1.4" fill="#FDE68A" />
            <circle cx="39" cy="25.5" r="1.4" fill="#FDE68A" />
            <circle cx="46" cy="25.5" r="1.4" fill="#FDE68A" />
            <circle cx="53" cy="25.5" r="1.4" fill="#FDE68A" />

            {/* Face */}
            <path
              d="M23,28.5 H55 V47 C55,55 48,62 39,62 C30,62 23,55 23,47 Z"
              fill="#FFF1E6"
              stroke="#111827"
              strokeWidth="1.6"
            />
            {/* Eyebrows & Detailed Eyes */}
            <path d="M27,36 Q31,34 35,36.5" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M43,36.5 Q47,34 51,36" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="31.5" cy="39.5" rx="3" ry="1.8" fill="#FFFFFF" stroke="#111827" strokeWidth="1" />
            <circle cx="31.8" cy="39.5" r="1.3" fill="#111827" />
            <ellipse cx="46.5" cy="39.5" rx="3" ry="1.8" fill="#FFFFFF" stroke="#111827" strokeWidth="1" />
            <circle cx="46.8" cy="39.5" r="1.3" fill="#111827" />
            {/* Nose */}
            <path d="M39,37 L38,45.5 L40.5,46" fill="none" stroke="#9A3412" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Brown Outer Beard Rim */}
            <path
              d="M20,49 C18,55 22,61 27,63 C31,66 35,68 39,68 C43,68 47,66 51,63 C56,61 60,55 58,49 C55,53 49,55 39,55 C29,55 23,53 20,49 Z"
              fill="#7C2D12"
              stroke="#111827"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Segmented White Curled Beard */}
            <path
              d="M24,49 C23,54 26,59 31,61 C34,63 36,64 39,64 C42,64 44,63 47,61 C52,59 55,54 54,49 L47,52 L39,51 L31,52 Z"
              fill="#F8FAFC"
              stroke="#111827"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line x1="33" y1="53" x2="32" y2="61" stroke="#334155" strokeWidth="1" />
            <line x1="39" y1="53" x2="39" y2="63.5" stroke="#334155" strokeWidth="1" />
            <line x1="45" y1="53" x2="46" y2="61" stroke="#334155" strokeWidth="1" />

            {/* Curled White Mustache */}
            <path
              d="M39,48.5 C35,46.5 29,48 25.5,51.5 C28,53 34,52 39,50.5 C44,52 50,53 52.5,51.5 C49,48 43,46.5 39,48.5 Z"
              fill="#FFFFFF"
              stroke="#111827"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M36.5,52.5 Q39,54 41.5,52.5" fill="none" stroke="#991B1B" strokeWidth="1.3" strokeLinecap="round" />

            {/* Royal Blue/White Checkered Sleeves & Red/Gold Chest */}
            <path d="M4,92 L14,62 H60 L70,92 Z" fill="#1D4ED8" stroke="#111827" strokeWidth="1.8" strokeLinejoin="round" />
            {/* White Diamond Checks on Left Sleeve */}
            <polygon points="15,65 22,71 15,77 8,71" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            <polygon points="9,77 16,84 9,91 2,84" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            <polygon points="22,77 29,84 22,91 15,84" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            {/* White Diamond Checks on Right Sleeve */}
            <polygon points="59,65 66,71 59,77 52,71" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            <polygon points="65,77 72,84 65,91 58,84" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            <polygon points="52,77 59,84 52,91 45,84" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            {/* Center Crimson & Gold Royal Lattice */}
            <polygon points="27,64 39,64 39,92 24,92" fill="#DC2626" stroke="#111827" strokeWidth="1.4" />
            <polygon points="39,64 51,64 54,92 39,92" fill="#7C2D12" stroke="#111827" strokeWidth="1.4" />
            <polygon points="39,66 47,76 39,86 31,76" fill="#F59E0B" stroke="#111827" strokeWidth="1.4" />
            <polygon points="39,71 43,76 39,81 35,76" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
            <line x1="39" y1="64" x2="39" y2="92" stroke="#111827" strokeWidth="1.6" />
          </svg>
        </div>
      );

    case 'queen':
      return (
        <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
          <span
            className={`absolute top-0.5 left-1 z-10 font-serif font-black text-[14px] sm:text-[15px] leading-none ${
              isGolden ? 'text-[#78350F]' : 'text-[#172030]'
            }`}
          >
            Q
          </span>
          <svg
            viewBox="0 0 74 92"
            preserveAspectRatio="xMidYMax meet"
            className="w-full h-full"
          >
            {/* Deep Crimson / Dark Maroon Royal Veil */}
            <path
              d="M21,21 L55,21 L66,76 L8,76 Z"
              fill="#7F1D1D"
              stroke="#111827"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Flowing Inner Crimson Veil Drapes */}
            <path d="M19,29 L24,29 L19,70 L11,70 Z" fill="#DC2626" stroke="#111827" strokeWidth="1.3" />
            <path d="M51,29 L56,29 L63,70 L55,70 Z" fill="#DC2626" stroke="#111827" strokeWidth="1.3" />

            {/* Flat-Topped Burgundy Queen Crown */}
            <path
              d="M20,12 L25,9 L51,9 L56,12 L55,23 L21,23 Z"
              fill="#6B1018"
              stroke="#111827"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Crown Band with 5 Cross Studs */}
            <rect x="21" y="16" width="34" height="7" fill="#991B1B" stroke="#111827" strokeWidth="1.4" />
            {[25, 31.5, 38, 44.5, 51].map((cx) => (
              <g key={cx}>
                <line x1={cx - 1.8} y1="19.5" x2={cx + 1.8} y2="19.5" stroke="#FECACA" strokeWidth="1.4" />
                <line x1={cx} y1="17.7" x2={cx} y2="21.3" stroke="#FECACA" strokeWidth="1.4" />
              </g>
            ))}

            {/* Pale Curly Forehead Veil / Hair Trim */}
            <path
              d="M22,23 C22,27 25,28 28,26 C31,28 35,28 38,26 C41,28 45,28 48,26 C51,28 54,27 54,23 Z"
              fill="#E2E8F0"
              stroke="#111827"
              strokeWidth="1.4"
            />

            {/* Serene Ivory Oval Face */}
            <path
              d="M25,27 H51 V45 C51,54 45,60 38,60 C31,60 25,54 25,45 Z"
              fill="#F8FAFC"
              stroke="#111827"
              strokeWidth="1.6"
            />
            {/* Eyes, Brows, Nose & Lips */}
            <path d="M29,35.5 Q32.5,33.5 36,36" fill="none" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M40,36 Q43.5,33.5 47,35.5" fill="none" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="32.5" cy="39" rx="2.6" ry="1.6" fill="#FFFFFF" stroke="#111827" strokeWidth="1" />
            <circle cx="32.5" cy="39" r="1.2" fill="#111827" />
            <ellipse cx="43.5" cy="39" rx="2.6" ry="1.6" fill="#FFFFFF" stroke="#111827" strokeWidth="1" />
            <circle cx="43.5" cy="39" r="1.2" fill="#111827" />
            <path d="M38,37 L37.2,44.5 L39.2,45" fill="none" stroke="#64748B" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M35,50 Q38,52.5 41,50" fill="none" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" />

            {/* White Pleated Neck Ruff */}
            <path
              d="M21,57 C20,66 28,70 38,70 C48,70 56,66 55,57 L50,58 C48,63 43,65 38,65 C33,65 28,63 26,58 Z"
              fill="#FFFFFF"
              stroke="#111827"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <line x1="27" y1="62" x2="25" y2="66" stroke="#334155" strokeWidth="1.1" />
            <line x1="33" y1="64" x2="32" y2="68.5" stroke="#334155" strokeWidth="1.1" />
            <line x1="38" y1="65" x2="38" y2="69.5" stroke="#334155" strokeWidth="1.1" />
            <line x1="43" y1="64" x2="44" y2="68.5" stroke="#334155" strokeWidth="1.1" />
            <line x1="49" y1="62" x2="51" y2="66" stroke="#334155" strokeWidth="1.1" />

            {/* Crimson Royal Gown & White V-Collar */}
            <path d="M5,92 L16,66 L26,66 L38,70 L50,66 L60,66 L70,92 Z" fill="#DC2626" stroke="#111827" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Dark Patterned Gown Panels */}
            <polygon points="10,92 17,69 24,71 18,92" fill="#7F1D1D" stroke="#111827" strokeWidth="1.2" />
            <polygon points="64,92 57,69 50,71 56,92" fill="#7F1D1D" stroke="#111827" strokeWidth="1.2" />
            {/* Sharp White V-Neckline */}
            <polygon points="27,67 38,91 49,67 43,67 38,80 33,67" fill="#FFFFFF" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="34,69 38,79 42,69" fill="#991B1B" stroke="#111827" strokeWidth="1.2" />
          </svg>
        </div>
      );

    case 'jack':
      return (
        <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
          <span
            className={`absolute top-0.5 left-1 z-10 font-serif font-black text-[14px] sm:text-[15px] leading-none ${
              isGolden ? 'text-[#78350F]' : 'text-[#172030]'
            }`}
          >
            J
          </span>
          <svg
            viewBox="0 0 74 92"
            preserveAspectRatio="xMidYMax meet"
            className="w-full h-full"
          >
            {/* Pale Blonde Wavy Ringlets Cascading Back Right */}
            <path
              d="M44,24 C56,24 61,30 58,36 C63,39 62,46 57,49 C61,53 58,59 52,59 L42,57 Z"
              fill="#FEF08A"
              stroke="#111827"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="33" r="4" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
            <circle cx="54" cy="43" r="4.2" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
            <circle cx="52" cy="53" r="3.8" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
            <path d="M51,32 Q53,33 51,35 M53,42 Q55,43 53,45 M51,52 Q53,53 51,55" fill="none" stroke="#78350F" strokeWidth="1" strokeLinecap="round" />

            {/* Flat Royal Navy Cap with White Band */}
            <path
              d="M21,15 H61 L59,23 H18 Z"
              fill="#1E3A8A"
              stroke="#111827"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <rect x="20" y="23" width="38" height="4.5" fill="#F8FAFC" stroke="#111827" strokeWidth="1.5" />

            {/* Left-Facing Side Profile Face */}
            <path
              d="M24,27.5 H48 C48,37 46,45 45,51 L48,60 H31 L27,55 C25,54 24,52 25,50 L23.5,48.5 L25,46 L20.5,44.5 L24,36 Z"
              fill="#FFF5EB"
              stroke="#111827"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Profile Eye, Eyebrow & Mouth */}
            <path d="M26,35 Q30,33.5 33,35.5" fill="none" stroke="#334155" strokeWidth="1.3" strokeLinecap="round" />
            <ellipse cx="29.5" cy="38" rx="2.4" ry="1.4" fill="#FFFFFF" stroke="#111827" strokeWidth="1" />
            <circle cx="28.8" cy="38" r="1.1" fill="#111827" />
            <path d="M25,49 H28.5" fill="none" stroke="#9A3412" strokeWidth="1.3" strokeLinecap="round" />

            {/* Ear / Hair Curl Peek */}
            <path d="M41,37 C43.5,37 44.5,41 42,44" fill="none" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />

            {/* Royal Blue & White Diagonal Collar Tunic */}
            <path d="M6,92 L18,62 L30,58 L49,59 L62,65 L70,92 Z" fill="#1E3A8A" stroke="#111827" strokeWidth="1.8" strokeLinejoin="round" />
            {/* White Diagonal Lapel / Collar */}
            <polygon points="27,59 51,60 44,92 14,92" fill="#F8FAFC" stroke="#111827" strokeWidth="1.6" strokeLinejoin="round" />
            <line x1="21" y1="68" x2="36" y2="92" stroke="#1E3A8A" strokeWidth="2.4" />
            <line x1="25" y1="64" x2="41" y2="92" stroke="#111827" strokeWidth="1.3" />
            {/* Right Shoulder Blue/White Accent */}
            <polygon points="49,64 60,67 65,92 49,92" fill="#2563EB" stroke="#111827" strokeWidth="1.3" />
            <polygon points="52,72 58,80 52,88 46,80" fill="#F8FAFC" stroke="#111827" strokeWidth="1.1" />
          </svg>
        </div>
      );

    case 'spade':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-3xl sm:text-4xl text-[#172030] leading-none drop-shadow-xs select-none">
            ♠
          </span>
        </div>
      );

    case 'heart':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-3xl sm:text-4xl text-[#DC2626] leading-none drop-shadow-xs select-none">
            ♥
          </span>
        </div>
      );

    case 'diamond':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-3xl sm:text-4xl text-[#E11D48] leading-none drop-shadow-xs select-none">
            ♦
          </span>
        </div>
      );

    case 'club':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-3xl sm:text-4xl text-[#0F172A] leading-none drop-shadow-xs select-none">
            ♣
          </span>
        </div>
      );

    case 'joker_small':
    case 'joker_big': {
      const isBig = symbolId === 'joker_big';
      return (
        <div
          className={`w-full h-full flex flex-col items-center justify-center rounded-[4px] ${
            isBig
              ? 'bg-gradient-to-b from-[#7E22CE] via-[#A21CAF] to-[#4C1D95]'
              : 'bg-gradient-to-b from-[#DC2626] via-[#B91C1C] to-[#7F1D1D]'
          } text-white p-1 relative overflow-hidden`}
        >
          <span className="text-xl sm:text-2xl leading-none drop-shadow">
            {isBig ? '👑' : '🃏'}
          </span>
          <span className="mt-0.5 px-1 py-[1px] rounded bg-amber-300 text-[#1F0F03] font-display font-black text-[8px] sm:text-[9px] tracking-tight">
            {isBig ? 'BIG WILD' : 'WILD'}
          </span>
        </div>
      );
    }

    case 'scatter':
      return (
        <div className="w-full h-full flex flex-col items-center justify-center rounded-[4px] bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] text-[#451A03] p-1">
          <span className="text-xl sm:text-2xl leading-none drop-shadow">🌟</span>
          <span className="mt-0.5 px-1 py-[1px] rounded bg-[#451A03] text-amber-200 font-display font-black text-[7px] sm:text-[8px] tracking-wide">
            SCATTER
          </span>
        </div>
      );
  }
};
