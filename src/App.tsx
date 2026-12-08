import React, { useEffect, useMemo, useState } from 'react';
import { Megaphone, Menu, Search, Wallet, X } from 'lucide-react';
import { AuthModalTab, AuthWalletModal } from './components/AuthWalletModal';
import { GameGrid } from './components/GameGrid';
import { GamePlayModal } from './components/GamePlayModal';
import { HeroCarousel } from './components/HeroCarousel';
import { InfoFooterSection } from './components/InfoFooterSection';
import {
  BangladeshFlagIcon,
  CategoryIcon,
  J9AppIcon,
  Jaya9Logo,
} from './components/JayaIcons';
import { LiveChatWidget } from './components/LiveChatWidget';
import { InfoModalType, PromoReferralModal } from './components/PromoReferralModal';
import { SidebarDrawer } from './components/SidebarDrawer';
import { CATEGORY_TABS, GAMES_CATALOG, UI_COPY } from './data/jaya9Data';
import {
  CategoryId,
  DrawerNavId,
  GameItem,
  Language,
  UserSession,
  WalletTransaction,
} from './types/jaya9';

const STORAGE_LANG_KEY = 'jaya9_lang';
const STORAGE_USER_KEY = 'jaya9_demo_user';
const STORAGE_TX_KEY = 'jaya9_wallet_txs';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? (JSON.parse(raw) as UserSession) : null;
    } catch {
      return null;
    }
  });

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TX_KEY);
      return raw ? (JSON.parse(raw) as WalletTransaction[]) : [];
    } catch {
      return [];
    }
  });

  const [showAppBanner, setShowAppBanner] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('hot');
  const [drawerActiveNav, setDrawerActiveNav] = useState<DrawerNavId>('home');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: AuthModalTab }>({
    open: false,
    tab: 'login',
  });
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch {
      // ignore storage errors
    }
  }, [transactions]);

  const copy = UI_COPY[language];
  const demoBalance = session?.balance ?? 1500;

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((game) => {
      const matchesCat = game.categories.includes(activeCategory);
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.provider.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const handleDrawerSelect = (id: DrawerNavId) => {
    setDrawerActiveNav(id);
    if (id === 'home') {
      setActiveCategory('hot');
      return;
    }
    if (id === 'promotions' || id === 'referral') {
      setInfoModal(id);
      return;
    }
    setActiveCategory(id);
  };

  const handleBannerAction = (target: 'deposit' | 'cricket' | 'crash') => {
    if (target === 'deposit') {
      setAuthModal({ open: true, tab: 'deposit' });
    } else if (target === 'cricket') {
      setActiveCategory('cricket');
      setDrawerActiveNav('cricket');
    } else if (target === 'crash') {
      setActiveCategory('crash');
      setDrawerActiveNav('crash');
    }
  };

  const handleUpdateBalance = (delta: number) => {
    setSession((prev) => {
      const base: UserSession = prev ?? {
        username: 'Guest',
        phone: '01700000000',
        balance: 1500,
        bonusClaimed: 0,
      };
      return {
        ...base,
        balance: Math.max(0, base.balance + delta),
      };
    });
  };

  const handleDepositSuccess = (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string
  ) => {
    setSession((prev) => {
      const base: UserSession = prev ?? {
        username: 'JayaPlayer',
        phone: '01700000000',
        balance: 1500,
        bonusClaimed: 0,
      };
      return {
        ...base,
        balance: base.balance + amount + bonus,
        bonusClaimed: base.bonusClaimed + bonus,
      };
    });
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'deposit',
        channel,
        amount,
        bonus,
        trxId,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
  };

  const handleWithdrawSuccess = (
    amount: number,
    channel: WalletTransaction['channel'],
    accountNo: string
  ) => {
    setSession((prev) => {
      const base: UserSession = prev ?? {
        username: 'JayaPlayer',
        phone: accountNo,
        balance: 1500,
        bonusClaimed: 0,
      };
      return {
        ...base,
        balance: Math.max(0, base.balance - amount),
      };
    });
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'withdraw',
        channel,
        amount,
        bonus: 0,
        trxId: accountNo,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
  };

  const activeCategoryMeta = CATEGORY_TABS.find((c) => c.id === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#1E2235]">
      {/* Dismissible Top App Download Bar matching Screenshot 1 */}
      {showAppBanner && (
        <div className="bg-white border-b border-slate-200 px-2.5 sm:px-4 h-12 flex items-center justify-between gap-2">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowAppBanner(false)}
                aria-label={language === 'bn' ? 'ব্যানার বন্ধ করুন' : 'Dismiss app banner'}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-md shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
              <J9AppIcon className="w-8 h-8" />
              <p className="text-xs sm:text-sm font-medium text-[#1E2235] leading-tight truncate">
                {language === 'en' ? copy.appBannerText : 'Download our APP Version now!'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInfoModal('app')}
              className="px-3.5 py-1.5 rounded-md bg-[#7B6EF6] hover:bg-[#695be6] text-white font-display font-bold text-xs tracking-wide shrink-0 shadow-xs"
            >
              {copy.downloadBtn}
            </button>
          </div>
        </div>
      )}

      {/* Main Sticky Indigo Header */}
      <header className="sticky top-0 z-30 bg-[#2D328C] text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Mobile Left Hamburger + Centered Logo / Desktop Zone 1 */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={language === 'bn' ? 'মেনু খুলুন' : 'Open menu'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:bg-white/10 rounded-lg focus-visible:outline-2 focus-visible:outline-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('hot');
                setDrawerActiveNav('home');
              }}
              className="hidden md:inline-flex items-center shrink-0"
            >
              <Jaya9Logo className="h-8" />
            </a>
          </div>

          {/* Mobile Centered Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveCategory('hot');
              setDrawerActiveNav('home');
            }}
            className="md:hidden absolute left-1/2 -translate-x-1/2 inline-flex items-center"
          >
            <Jaya9Logo className="h-7" />
          </a>

          {/* Desktop Zone 2: 5 concise single-line text links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('cricket');
                setDrawerActiveNav('cricket');
              }}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'ক্রিকেট' : 'Cricket'}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('casino');
                setDrawerActiveNav('casino');
              }}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'ক্যাসিনো' : 'Casino'}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('slot');
                setDrawerActiveNav('slot');
              }}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'স্লট' : 'Slots'}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('promotions')}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'প্রমোশন' : 'Promotions'}
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('referral')}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'সুপারিশ' : 'Referral'}
            </button>
          </nav>

          {/* Zone 3: Direct Deposit & Wallet Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAuthModal({ open: true, tab: 'deposit' })}
              className="px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>
                {copy.depositBtn} · ৳{demoBalance.toLocaleString()}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {/* Hero Promotional Carousel */}
        <HeroCarousel language={language} onAction={handleBannerAction} />

        {/* Announcement Marquee Bar matching Screenshot 1 */}
        <div className="bg-[#2D328C] text-white h-9 flex items-center overflow-hidden">
          <div className="max-w-7xl mx-auto w-full flex items-center px-2.5 sm:px-4 gap-2.5">
            <Megaphone className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            <div className="flex-1 overflow-hidden relative">
              <div className="animate-jaya-marquee text-xs sm:text-sm font-medium whitespace-nowrap">
                <span className="pr-12">{copy.marqueeText}</span>
                <span className="pr-12" aria-hidden="true">
                  {copy.marqueeText}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Category Tabs Strip matching Screenshot 1 */}
        <div className="bg-white border-b border-slate-200 shadow-xs">
          <div className="max-w-7xl mx-auto flex items-stretch overflow-x-auto no-scrollbar">
            {CATEGORY_TABS.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setDrawerActiveNav(cat.id);
                  }}
                  className={`min-w-[82px] sm:min-w-[104px] flex-1 py-2.5 px-2 flex flex-col items-center justify-center gap-1 border-r border-slate-100 last:border-r-0 transition-colors duration-150 shrink-0 ${
                    isActive
                      ? 'bg-[#ED6E0A] text-white'
                      : 'bg-white text-[#ED6E0A] hover:bg-orange-50/60'
                  }`}
                >
                  <CategoryIcon id={cat.id} active={isActive} className="w-7 h-7" />
                  <span className="text-[12px] sm:text-[13px] font-semibold leading-tight whitespace-nowrap">
                    {language === 'bn' ? cat.labelBn : cat.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Games Showcase Section */}
        <section className="max-w-7xl mx-auto px-2.5 sm:px-4 pt-3.5 sm:pt-5">
          {/* Compact Utility Bar (search + desktop language/register access) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E2235]">
              <span>
                {activeCategoryMeta
                  ? language === 'bn'
                    ? activeCategoryMeta.labelBn
                    : activeCategoryMeta.labelEn
                  : ''}
              </span>
              <span className="text-slate-400 font-normal text-xs tabular-nums">
                ({filteredGames.length} {copy.allGamesCount})
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-36 sm:w-52 pl-8 pr-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#2D328C]"
                />
              </div>

              {/* Desktop-only Language & Register actions (mobile has bottom fixed bar) */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium hover:bg-slate-50 shrink-0"
              >
                <BangladeshFlagIcon className="w-4 h-4" />
                <span>{language === 'bn' ? 'বাংলা / EN' : 'EN / বাংলা'}</span>
              </button>
              {!session && (
                <button
                  type="button"
                  onClick={() => setAuthModal({ open: true, tab: 'register' })}
                  className="hidden md:inline-flex px-3.5 py-1.5 rounded-lg bg-[#E66400] hover:bg-[#cf5900] text-white text-xs font-bold whitespace-nowrap shrink-0"
                >
                  {copy.registerBtn}
                </button>
              )}
            </div>
          </div>

          <GameGrid
            games={filteredGames}
            language={language}
            onSelectGame={(game) => setSelectedGame(game)}
          />
        </section>

        {/* Informational Content & Footer Section */}
        <InfoFooterSection
          language={language}
          onOpenAbout={() => setInfoModal('about')}
        />
      </main>

      {/* Mobile Fixed Bottom 3-Segment Action Bar matching Screenshot 1 */}
      <nav
        aria-label={language === 'bn' ? 'নিচের অ্যাকশন বার' : 'Bottom Action Bar'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-12 grid grid-cols-3 shadow-[0_-2px_10px_rgba(0,0,0,0.12)]"
      >
        <button
          type="button"
          onClick={toggleLanguage}
          className="bg-[#E5E5E5] active:bg-[#d8d8d8] px-2 flex items-center justify-center gap-2 text-left"
        >
          <BangladeshFlagIcon className="w-6 h-6" />
          <div className="flex flex-col leading-tight text-[11px]">
            <span className={language === 'en' ? 'font-bold text-[#1E2235]' : 'text-slate-600'}>
              English
            </span>
            <span className={language === 'bn' ? 'font-bold text-[#1E2235]' : 'text-slate-600'}>
              Bengali
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setAuthModal({ open: true, tab: 'login' })}
          className="bg-[#424799] active:bg-[#353982] text-white font-bold text-sm flex items-center justify-center whitespace-nowrap px-2"
        >
          {session ? `৳ ${session.balance.toLocaleString()}` : copy.loginBtn}
        </button>

        <button
          type="button"
          onClick={() =>
            setAuthModal({ open: true, tab: session ? 'deposit' : 'register' })
          }
          className="bg-[#E66400] active:bg-[#cf5900] text-white font-bold text-sm flex items-center justify-center whitespace-nowrap px-2"
        >
          {session ? copy.depositBtn : copy.registerBtn}
        </button>
      </nav>

      {/* Slide-out Navigation Drawer */}
      <SidebarDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        language={language}
        activeNav={drawerActiveNav}
        onSelectNav={handleDrawerSelect}
      />

      {/* Interactive Game Preview / Demo Modal */}
      <GamePlayModal
        game={selectedGame}
        language={language}
        balance={demoBalance}
        onUpdateBalance={handleUpdateBalance}
        onOpenDeposit={() => {
          setSelectedGame(null);
          setAuthModal({ open: true, tab: 'deposit' });
        }}
        onClose={() => setSelectedGame(null)}
      />

      {/* Auth & 12% Deposit Bonus Modal */}
      <AuthWalletModal
        isOpen={authModal.open}
        initialTab={authModal.tab}
        language={language}
        session={session}
        balance={demoBalance}
        transactions={transactions}
        onLoginSuccess={(user) => setSession(user)}
        onDepositSuccess={handleDepositSuccess}
        onWithdrawSuccess={handleWithdrawSuccess}
        onLogout={() => setSession(null)}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Promotions, Referral, App Download & About Modal */}
      <PromoReferralModal
        modalType={infoModal}
        language={language}
        onClaimPromo={() => setAuthModal({ open: true, tab: 'deposit' })}
        onClose={() => setInfoModal(null)}
      />

      {/* Floating 24/7 Live Chat Support Widget */}
      <LiveChatWidget language={language} />
    </div>
  );
}
