import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BANNER_SLIDES } from '../data/jaya9Data';
import { BannerSlide, Language } from '../types/jaya9';

interface HeroCarouselProps {
  language: Language;
  onAction: (target: BannerSlide['targetAction']) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ language, onAction }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const slide = BANNER_SLIDES[activeIndex];

  return (
    <section
      className="w-full pt-2.5 pb-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={language === 'bn' ? 'প্রমোশনাল ব্যানার' : 'Promotional Banners'}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/25 shadow-[0_14px_36px_rgba(0,0,0,0.5)] bg-[#07181A] h-[168px] sm:h-[230px] lg:h-[280px] group">
          {/* Background art */}
          <img
            src={slide.image}
            alt={language === 'bn' ? slide.titleBn : slide.titleEn}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />

          {/* Emerald-obsidian directional contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#041112]/95 via-[#071E20]/78 to-[#041112]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041112]/55 via-transparent to-transparent pointer-events-none" />

          {/* Banner Foreground Content */}
          <div className="relative z-10 h-full px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
            <div className="max-w-[66%] sm:max-w-[58%] flex flex-col items-start">
              <p className="text-[11px] sm:text-sm font-semibold text-emerald-300 tracking-wide leading-tight">
                {language === 'bn' ? slide.kickerBn : slide.kickerEn}
              </p>
              <h2 className="text-base sm:text-2xl lg:text-3xl font-display font-bold text-white leading-snug mt-0.5 text-balance drop-shadow-xs">
                {language === 'bn' ? slide.titleBn : slide.titleEn}
              </h2>

              <div className="mt-1.5 sm:mt-2.5 flex items-center gap-2 text-[11px] sm:text-xs font-semibold">
                <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-2.5 py-0.5 rounded-md whitespace-nowrap">
                  {language === 'bn' ? slide.rolloverBn : slide.rolloverEn}
                </span>
              </div>

              <div className="mt-1.5 sm:mt-2 px-3 py-1 rounded-lg border border-amber-400/50 bg-[#041214]/70 backdrop-blur-xs text-amber-300 font-display font-bold text-sm sm:text-xl tracking-wide tabular-nums">
                {language === 'bn' ? slide.formulaBn : slide.formulaEn}
              </div>

              <button
                type="button"
                onClick={() => onAction(slide.targetAction)}
                className="mt-2 sm:mt-3 px-4 py-1.5 sm:px-5 sm:py-2 rounded-xl bg-gradient-to-r from-[#FCE08B] via-[#EAB308] to-[#CA8A04] text-[#170F02] font-extrabold text-[11px] sm:text-sm shadow-[0_4px_14px_rgba(234,179,8,0.32)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                {language === 'bn' ? slide.ctaBn : slide.ctaEn}
              </button>
            </div>

            {/* Right Bold Percentage Callout */}
            <div className="flex flex-col items-center justify-center text-right select-none shrink-0 pr-1 sm:pr-6">
              <span className="font-display font-extrabold italic text-4xl sm:text-6xl lg:text-7xl leading-none bg-gradient-to-b from-[#FFF7CC] via-[#FACC15] to-[#D97706] bg-clip-text text-transparent drop-shadow-[0_3px_8px_rgba(0,0,0,0.85)] tabular-nums">
                {slide.highlightNum}
              </span>
              <span className="font-display font-extrabold text-xs sm:text-xl tracking-widest text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] mt-0.5">
                {language === 'bn' ? slide.highlightLabelBn : slide.highlightLabelEn}
              </span>
            </div>
          </div>

          {/* Desktop prev/next controls */}
          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length)
            }
            aria-label={language === 'bn' ? 'পূর্ববর্তী ব্যানার' : 'Previous banner'}
            className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#07191B]/80 border border-emerald-400/25 text-emerald-50 items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:border-amber-400/60 hover:text-amber-300"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length)}
            aria-label={language === 'bn' ? 'পরবর্তী ব্যানার' : 'Next banner'}
            className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#07191B]/80 border border-emerald-400/25 text-emerald-50 items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:border-amber-400/60 hover:text-amber-300"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dash Pagination Indicators */}
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {BANNER_SLIDES.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className="py-1.5 px-0.5 flex items-center"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-200 ${
                    active ? 'w-7 bg-amber-400' : 'w-5 bg-emerald-900/90 hover:bg-emerald-700'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
