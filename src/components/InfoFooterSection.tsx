import React from 'react';
import { INFO_SECTIONS, UI_COPY } from '../data/jaya9Data';
import { Language } from '../types/jaya9';
import { BkashLogoSvg, NagadLogoSvg } from './MemberPaymentBadges';

interface InfoFooterSectionProps {
  language: Language;
  onOpenAbout: () => void;
  onOpenShare: () => void;
  onOpenAgent: () => void;
  onOpenAdmin: () => void;
}

export const InfoFooterSection: React.FC<InfoFooterSectionProps> = ({
  language,
  onOpenAbout,
  onOpenShare,
  onOpenAgent,
  onOpenAdmin,
}) => {
  const info = INFO_SECTIONS[language];
  const copy = UI_COPY[language];

  return (
    <footer className="mt-8 pt-6 pb-20 md:pb-10 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {info.blocks.map((block, index) => (
            <article key={index} className="space-y-1.5">
              <h3 className="text-base font-bold text-[#1E2235] leading-snug">
                {block.heading}
              </h3>
              <p className="text-[13px] sm:text-sm text-[#4B5563] leading-relaxed">
                {block.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenAbout}
              className="text-[#2D328C] underline underline-offset-4 hover:text-[#ED6E0A] font-medium py-1"
            >
              {copy.aboutLink}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenShare}
              className="text-[#ED6E0A] underline underline-offset-4 hover:text-[#2D328C] font-semibold py-1"
            >
              {language === 'bn' ? 'কোম্পানি শেয়ার' : 'Company Share'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAgent}
              className="text-emerald-700 underline underline-offset-4 hover:text-[#ED6E0A] font-semibold py-1"
            >
              {language === 'bn' ? 'এজেন্ট ড্যাশবোর্ড' : 'Agent Dashboard'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#18237D] underline underline-offset-4 hover:text-[#ED6E0A] font-semibold py-1"
            >
              {language === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
            </button>
            <span aria-hidden="true">·</span>
            <span>Joya9 Exchange</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5" title="bKash & Nagad">
              <BkashLogoSvg className="w-5 h-5" />
              <NagadLogoSvg className="w-5 h-5" />
            </span>
          </div>
          <p className="text-slate-500">{copy.copyright}</p>
        </div>
      </div>
    </footer>
  );
};
