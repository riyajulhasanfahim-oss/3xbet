import React from 'react';
import { INFO_SECTIONS, UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

interface InfoFooterSectionProps {
  language: Language;
  nagadEnabled?: boolean;
  onOpenAbout: () => void;
  onOpenShare: () => void;
  onOpenAgent: () => void;
}

export const InfoFooterSection: React.FC<InfoFooterSectionProps> = ({
  language,
  nagadEnabled = false,
  onOpenAbout,
  onOpenShare,
  onOpenAgent,
}) => {
  const info = INFO_SECTIONS[language];
  const copy = UI_COPY[language];

  return (
    <footer className="mt-10 pt-8 pb-22 md:pb-12 border-t border-emerald-400/15 bg-[#050E10]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {info.blocks.map((block, index) => (
            <article
              key={index}
              className="space-y-2 rounded-2xl bg-[#0A1A1D]/80 border border-emerald-400/12 p-4 sm:p-5"
            >
              <h3 className="text-base font-display font-bold text-white leading-snug">
                {block.heading}
              </h3>
              <p className="text-[13px] sm:text-sm text-emerald-100/70 leading-relaxed">
                {block.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-emerald-400/12 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200/65">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenAbout}
              className="text-emerald-200 underline underline-offset-4 hover:text-amber-300 font-medium py-1 transition-colors"
            >
              {copy.aboutLink}
            </button>
            <span aria-hidden="true" className="text-emerald-500/50">·</span>
            <button
              type="button"
              onClick={onOpenShare}
              className="text-amber-300 underline underline-offset-4 hover:text-amber-200 font-semibold py-1 transition-colors"
            >
              {language === 'bn' ? 'কোম্পানি শেয়ার' : 'Company Share'}
            </button>
            <span aria-hidden="true" className="text-emerald-500/50">·</span>
            <button
              type="button"
              onClick={onOpenAgent}
              className="text-emerald-300 underline underline-offset-4 hover:text-amber-300 font-semibold py-1 transition-colors"
            >
              {language === 'bn' ? 'এজেন্ট ড্যাশবোর্ড' : 'Agent Dashboard'}
            </button>
            <span aria-hidden="true" className="text-emerald-500/50">·</span>
            <span className="text-emerald-100/75 font-medium">Joya9 Exchange</span>
            <span aria-hidden="true" className="text-emerald-500/50">·</span>
            <span
              className="inline-flex items-center gap-1.5"
              title={nagadEnabled ? 'bKash & Nagad' : 'bKash'}
            >
              <BkashLogoSvg className="w-5 h-5" />
              {nagadEnabled && <NagadLogoSvg className="w-5 h-5" />}
            </span>
          </div>
          <p className="text-emerald-200/50">{copy.copyright}</p>
        </div>
      </div>
    </footer>
  );
};
