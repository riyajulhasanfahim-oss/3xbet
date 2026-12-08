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
      className="w-full bg-[#F4F5F7] pt-2 pb-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={language === 'bn' ? 'প্রমোশনাল ব্যানার' : 'Promotional Banners'}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <div className="relative overflow-hidden rounded-xl shadow-sm bg-[#241309] h-[168px] sm:h-[230px] lg:h-[280px] group">
          {/* Background generated art with graceful dark gradient fallback */}
          <img
            src={slide.image}
            alt={language === 'bn' ? slide.titleBn : slide.titleEn}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />

          {/* Contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0D04]/95 via-[#241206]/75 to-[#1A0D04]/25" />

          {/* Banner Foreground Content */}
          <div className="relative z-10 h-full px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
            <div className="max-w-[66%] sm:max-w-[58%] flex flex-col items-start">
              <p className="text-[11px] sm:text-sm font-medium text-[#FFD97D] tracking-wide leading-tight">
                {language === 'bn' ? slide.kickerBn : slide.kickerEn}
              </p>
              <h2 className="text-base sm:text-2xl lg:text-3xl font-bold text-white leading-snug mt-0.5 text-balance">
                {language === 'bn' ? slide.titleBn : slide.titleEn}
              </h2>

              <div className="mt-1.5 sm:mt-2.5 flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-white">
                <span className="bg-[#ED6E0A] px-2.5 py-0.5 rounded-md shadow-sm whitespace-nowrap">
                  {language === 'bn' ? slide.rolloverBn : slide.rolloverEn}
                </span>
              </div>

              <div className="mt-1.5 sm:mt-2 px-3 py-1 rounded-lg border border-[#F59E0B]/70 bg-black/45 text-[#FFD166] font-display font-bold text-sm sm:text-xl tracking-wide tabular-nums">
                {language === 'bn' ? slide.formulaBn : slide.formulaEn}
              </div>

              <button
                type="button"
                onClick={() => onAction(slide.targetAction)}
                className="mt-2 sm:mt-3 px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full bg-gradient-to-b from-[#FFD54F] to-[#F59E0B] text-[#2A1400] font-bold text-[11px] sm:text-sm shadow hover:brightness-105 active:scale-[0.98] transition-transform whitespace-nowrap"
              >
                {language === 'bn' ? slide.ctaBn : slide.ctaEn}
              </button>
            </div>

            {/* Right Bold Percentage Callout matching Screenshot 1 */}
            <div className="flex flex-col items-center justify-center text-right select-none shrink-0 pr-1 sm:pr-6">
              <span className="font-display font-extrabold italic text-4xl sm:text-6xl lg:text-7xl leading-none bg-gradient-to-b from-[#FFF3A1] via-[#FFC107] to-[#E65100] bg-clip-text text-transparent drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)] tabular-nums">
                {slide.highlightNum}
              </span>
              <span className="font-display font-extrabold text-xs sm:text-xl tracking-widest text-[#FFE082] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] mt-0.5">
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
            className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length)}
            aria-label={language === 'bn' ? 'পরবর্তী ব্যানার' : 'Next banner'}
            className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dash Pagination Indicators matching Screenshot 1 */}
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
                    active ? 'w-7 bg-[#ED6E0A]' : 'w-5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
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
