import React from 'react';

export const NagadLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="20" fill="#FFF7ED" opacity="0.15" />
    <path
      d="M24 8 C32.5 8 39 14.5 39 23 C39 31.5 32.5 38 24 38 C16.5 38 11 32.5 11 25 C11 19 15.5 14 21.5 14 C26.5 14 30 17.5 30 22 C30 25.5 27.5 28 24 28 C21.5 28 19.5 26 19.5 23.5 C19.5 21.5 21 20 23 20"
      stroke="#F97316"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    <path
      d="M28 9 C31 11 33 13 34.5 15"
      stroke="#EF4444"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

export const BkashLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    {/* Stylized origami bird emblem */}
    <polygon points="10,12 24,20 18,32" fill="#E2136E" />
    <polygon points="24,20 38,14 28,28" fill="#D1105E" />
    <polygon points="18,32 28,28 24,40" fill="#F43F8E" />
    <polygon points="24,20 16,10 28,12" fill="#BE185D" />
    <polygon points="36,14 42,16 34,21" fill="#F43F8E" />
  </svg>
);

export const TakaChannelLogoSvg: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <div
    className={`${className} rounded bg-white flex items-center justify-center shadow-xs shrink-0`}
  >
    <div className="w-[78%] h-[78%] rounded-full bg-[#E11D48] flex items-center justify-center text-white font-bold text-sm leading-none">
      ৳
    </div>
  </div>
);

export const BankPillarBadgeSvg: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <path d="M5 15 L20 6 L35 15 Z" stroke="#ED6E0A" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="20" cy="11.5" r="3" fill="#FFF7ED" stroke="#ED6E0A" strokeWidth="1.6" />
    <text x="20" y="13" textAnchor="middle" fill="#ED6E0A" fontSize="5" fontWeight="bold">
      $
    </text>
    <line x1="9" y1="18" x2="9" y2="29" stroke="#ED6E0A" strokeWidth="2.2" />
    <line x1="16" y1="18" x2="16" y2="29" stroke="#ED6E0A" strokeWidth="2.2" />
    <line x1="24" y1="18" x2="24" y2="29" stroke="#ED6E0A" strokeWidth="2.2" />
    <line x1="31" y1="18" x2="31" y2="29" stroke="#ED6E0A" strokeWidth="2.2" />
    <line x1="5" y1="31" x2="35" y2="31" stroke="#ED6E0A" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="3" y1="35" x2="37" y2="35" stroke="#ED6E0A" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const Support24hBadgeSvg: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <path
      d="M8 20 A12 12 0 1 1 20 32"
      stroke="#ED6E0A"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <polyline points="5,17 8,21 12,18" stroke="#ED6E0A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 12 V20 L25 23" stroke="#ED6E0A" strokeWidth="2.2" strokeLinecap="round" />
    <text x="11" y="34" fill="#ED6E0A" fontSize="8" fontWeight="900" fontFamily="Outfit, sans-serif">
      24h
    </text>
  </svg>
);

export const MemberFooterTrustRow: React.FC<{
  language: 'bn' | 'en';
  onOpenChat: () => void;
}> = ({ language, onOpenChat }) => (
  <div className="mt-6 pt-5 border-t border-slate-200 px-3 sm:px-4 pb-8 grid grid-cols-2 gap-x-4 gap-y-6 text-[#374151]">
    {/* Payment Method */}
    <div>
      <p className="text-[12px] font-semibold mb-2">
        {language === 'bn' ? 'মূল্য পরিশোধ পদ্ধতি' : 'Payment Methods'}
      </p>
      <div className="flex items-center gap-2">
        <BankPillarBadgeSvg className="w-8 h-8" />
        <NagadLogoSvg className="w-7 h-7" />
        <BkashLogoSvg className="w-7 h-7" />
      </div>
    </div>

    {/* Customer Support */}
    <div>
      <p className="text-[12px] font-semibold mb-2">
        {language === 'bn' ? 'গ্রাহক সমর্থন' : 'Customer Support'}
      </p>
      <button
        type="button"
        onClick={onOpenChat}
        className="flex items-center gap-2 text-left hover:opacity-85 transition-opacity"
      >
        <Support24hBadgeSvg className="w-8 h-8 shrink-0" />
        <span className="text-xs font-bold text-[#ED6E0A]">
          {language === 'bn' ? 'এখন চ্যাট' : 'Chat Now'}
        </span>
      </button>
    </div>

    {/* Certification */}
    <div>
      <p className="text-[12px] font-semibold mb-2">
        {language === 'bn' ? 'সার্টিফিকেশন' : 'Certification'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="px-2 py-1 rounded bg-[#111827] text-white flex items-center gap-1.5 text-[9px] leading-tight">
          <span className="w-4 h-4 rounded-full border border-white/70 flex items-center justify-center text-[8px]">
            ♠
          </span>
          <div>
            <div className="text-[7px] text-slate-300">Verified By</div>
            <div className="font-bold tracking-tight">CASINOS ANALYZER</div>
          </div>
        </div>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#1E3A8A] text-white flex flex-col items-center justify-center text-[7px] font-bold leading-none shadow-xs">
          <span>iTech</span>
          <span>Labs</span>
        </div>
      </div>
    </div>

    {/* Community Website */}
    <div>
      <p className="text-[12px] font-semibold mb-2">
        {language === 'bn' ? 'কমিউনিটি ওয়েবসাইট' : 'Community & Trust'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-8 h-8 rounded-full border-2 border-[#ED6E0A] text-[#ED6E0A] font-display font-black text-xs flex items-center justify-center">
          18+
        </span>
        <span className="px-1.5 py-0.5 rounded border border-[#ED6E0A] text-[#ED6E0A] font-display font-black text-[9px]">
          GAMCARE
        </span>
        <div className="flex items-center gap-1">
          <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-rose-600 via-purple-600 to-cyan-500 text-white font-black text-[9px]">
            GC
          </span>
          <span className="text-[8px] font-bold text-slate-400 leading-tight">
            GAMING
            <br />
            CURACAO
          </span>
        </div>
      </div>
    </div>
  </div>
);
