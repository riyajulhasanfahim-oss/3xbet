import React, { useEffect } from 'react';
import { Briefcase, ShieldCheck, X } from 'lucide-react';
import { DRAWER_ITEMS } from '../data/jaya9Data';
import { DrawerNavId, Language } from '../types/jaya9';
import { CategoryIcon, Jaya9Logo } from './JayaIcons';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  activeNav: DrawerNavId;
  onSelectNav: (id: DrawerNavId) => void;
  onOpenAgent?: () => void;
  onOpenAdmin?: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  isOpen,
  onClose,
  language,
  activeNav,
  onSelectNav,
  onOpenAgent,
  onOpenAdmin,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={language === 'bn' ? 'প্রধান মেনু' : 'Main Navigation'}
        className={`relative z-10 h-full w-[68vw] max-w-[280px] bg-white shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Charcoal Logo Block matching Screenshot 2 */}
        <div className="bg-[#2B2B2B] px-5 py-6 flex items-center justify-center relative shrink-0">
          <Jaya9Logo className="h-9" />
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'bn' ? 'মেনু বন্ধ করুন' : 'Close menu'}
            className="absolute right-2 top-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-white/70 hover:text-white rounded-lg focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-1">
          {DRAWER_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            const label = language === 'bn' ? item.labelBn : item.labelEn;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onClose();
                }}
                className={`w-full min-h-[52px] px-6 py-3 flex items-center gap-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#ED6E0A] ${
                  isActive
                    ? 'bg-[#ECECEC] font-semibold'
                    : 'bg-white hover:bg-[#F7F7F7]'
                }`}
              >
                <CategoryIcon id={item.id} className="w-6 h-6 shrink-0" />
                <span className="text-[16px] text-[#ED6E0A] whitespace-nowrap truncate">
                  {label}
                </span>
              </button>
            );
          })}
          {onOpenAgent && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAgent();
              }}
              className="w-full min-h-[52px] px-6 py-3 flex items-center gap-5 text-left border-t border-slate-200 bg-emerald-50/70 hover:bg-emerald-100/70 transition-colors duration-150"
            >
              <Briefcase className="w-6 h-6 shrink-0 text-emerald-700" />
              <span className="text-[16px] font-semibold text-emerald-800 whitespace-nowrap truncate">
                {language === 'bn' ? 'এজেন্ট ড্যাশবোর্ড' : 'Agent Dashboard'}
              </span>
            </button>
          )}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="w-full min-h-[52px] px-6 py-3 flex items-center gap-5 text-left border-t border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors duration-150"
            >
              <ShieldCheck className="w-6 h-6 shrink-0 text-[#18237D]" />
              <span className="text-[16px] font-semibold text-[#18237D] whitespace-nowrap truncate">
                {language === 'bn' ? 'এডমিন প্যানেল' : 'Admin Panel'}
              </span>
            </button>
          )}
        </nav>
      </aside>
    </div>
  );
};
