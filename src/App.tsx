import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Home,
  Mail,
  Megaphone,
  Menu,
  Search,
  Smartphone,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { AuthModalTab, AuthWalletModal } from './components/AuthWalletModal';
import { CompanyShareView } from './components/CompanyShareView';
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
import { MemberDepositView } from './components/MemberDepositView';
import { MemberNoticesModal, MemberNoticeType } from './components/MemberNoticesModal';
import { MemberProfileView, ProfileSubPanel } from './components/MemberProfileView';
import { MemberPromosView } from './components/MemberPromosView';
import { MemberReferralView } from './components/MemberReferralView';
import { InfoModalType, PromoReferralModal } from './components/PromoReferralModal';
import { SidebarDrawer } from './components/SidebarDrawer';
import { CATEGORY_TABS, GAMES_CATALOG, UI_COPY } from './data/jaya9Data';
import {
  BankAccountInfo,
  CategoryId,
  CompanySharePurchase,
  DrawerNavId,
  GameItem,
  Language,
  MemberPageView,
  UserSession,
  WalletTransaction,
} from './types/jaya9';

const STORAGE_LANG_KEY = 'jaya9_lang';
const STORAGE_USER_KEY = 'jaya9_demo_user';
const STORAGE_TX_KEY = 'jaya9_wallet_txs';
const STORAGE_SHARES_KEY = 'jaya9_company_shares';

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
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Member View & Gating State
  const [activeMemberView, setActiveMemberView] = useState<MemberPageView>('home');
  const [pendingMemberView, setPendingMemberView] = useState<MemberPageView | null>(null);
  const [preselectedPromoBonus, setPreselectedPromoBonus] = useState<string>('none');
  const [noticeModal, setNoticeModal] = useState<MemberNoticeType>(null);
  const [hasShownDepositNotice, setHasShownDepositNotice] = useState(false);
  const [profileSubPanel, setProfileSubPanel] = useState<ProfileSubPanel>(null);
  const [chatOpenSignal, setChatOpenSignal] = useState(0);
  const [authGateNotice, setAuthGateNotice] = useState('');

  // Modals & Internal Pages
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [sharePageOpen, setSharePageOpen] = useState(false);
  const [companyShares, setCompanyShares] = useState<CompanySharePurchase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHARES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SHARES_KEY, JSON.stringify(companyShares));
    } catch {
      // ignore storage errors
    }
  }, [companyShares]);

  const copy = UI_COPY[language];
  const demoBalance = session ? session.balance : 1500;
  const unreadInboxCount = (session?.inboxMessages || []).filter((m) => !m.read).length;

  const openSharePage = () => {
    setSelectedGame(null);
    setSharePageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#company-share') {
      window.history.pushState({ page: 'company-share' }, '', '#company-share');
    }
  };

  const closeSharePage = () => {
    setSharePageOpen(false);
    if (window.location.hash === '#company-share') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openGamePage = (game: GameItem) => {
    setSharePageOpen(false);
    setSelectedGame(game);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const nextHash = `#game/${game.id}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({ gameId: game.id }, '', nextHash);
    }
  };

  const closeGamePage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    if (window.location.hash.startsWith('#game/') || window.location.hash === '#company-share') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    const onPopState = () => {
      const h = window.location.hash;
      if (h.startsWith('#game/')) {
        const id = h.slice('#game/'.length);
        const found = GAMES_CATALOG.find((g) => g.id === id) || null;
        setSharePageOpen(false);
        setSelectedGame(found);
      } else if (h === '#company-share') {
        setSelectedGame(null);
        setSharePageOpen(true);
      } else {
        setSelectedGame(null);
        setSharePageOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    setSelectedProvider('all');
  }, [activeCategory]);

  const availableProviders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const game of GAMES_CATALOG) {
      if (game.categories.includes(activeCategory)) {
        counts.set(game.provider, (counts.get(game.provider) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategory]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((game) => {
      const matchesCat = game.categories.includes(activeCategory);
      const matchesProvider =
        selectedProvider === 'all' || game.provider === selectedProvider;
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.provider.toLowerCase().includes(q);
      return matchesCat && matchesProvider && matchesQuery;
    });
  }, [activeCategory, selectedProvider, searchQuery]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const openAuthPrompt = (tab: AuthModalTab, notice?: string) => {
    setAuthGateNotice(notice || '');
    setAuthModal({ open: true, tab });
  };

  const openMemberView = (view: MemberPageView, subPanel?: ProfileSubPanel) => {
    closeGamePage();
    if (view === 'home') {
      setActiveMemberView('home');
      return;
    }

    if (!session) {
      setPendingMemberView(view);
      if (subPanel) setProfileSubPanel(subPanel);
      openAuthPrompt(
        'register',
        language === 'bn'
          ? 'আমানত, প্রমোশন, সুপারিশ ও প্রোফাইল দেখতে অনুগ্রহ করে নিবন্ধন করুন অথবা প্রবেশ করুন।'
          : 'Please register or log in first to view Deposit, Promotions, Referral & Profile.'
      );
      return;
    }

    if (subPanel) setProfileSubPanel(subPanel);
    setActiveMemberView(view);
    if (view === 'deposit' && !hasShownDepositNotice) {
      setHasShownDepositNotice(true);
      setNoticeModal('important');
    }
  };

  const handleDrawerSelect = (id: DrawerNavId) => {
    closeGamePage();
    setDrawerActiveNav(id);
    if (id === 'home') {
      setActiveMemberView('home');
      setActiveCategory('hot');
      return;
    }
    if (id === 'promotions') {
      openMemberView('promotions');
      return;
    }
    if (id === 'referral') {
      openMemberView('referral');
      return;
    }
    setActiveMemberView('home');
    setActiveCategory(id);
  };

  const handleBannerAction = (target: 'deposit' | 'cricket' | 'crash') => {
    closeGamePage();
    if (target === 'deposit') {
      openMemberView('deposit');
    } else if (target === 'cricket') {
      setActiveMemberView('home');
      setActiveCategory('cricket');
      setDrawerActiveNav('cricket');
    } else if (target === 'crash') {
      setActiveMemberView('home');
      setActiveCategory('crash');
      setDrawerActiveNav('crash');
    }
  };

  const handleUpdateBalance = (delta: number) => {
    if (!session) return;
    setSession((prev) => {
      if (!prev) return prev;
      const absDelta = Math.abs(delta);
      const nextBalance = Math.max(0, prev.balance + delta);
      const nextTurnover = (prev.turnoverCompleted ?? 0) + (delta < 0 ? absDelta : 0);
      const nextBets =
        selectedGame && absDelta > 0
          ? [
              {
                id: `bet-${Date.now()}`,
                gameTitle: selectedGame.title,
                stake: delta < 0 ? absDelta : 0,
                payout: delta > 0 ? absDelta : 0,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...(prev.betRecords || []).slice(0, 19),
            ]
          : prev.betRecords || [];

      return {
        ...prev,
        balance: nextBalance,
        turnoverCompleted: nextTurnover,
        betRecords: nextBets,
      };
    });
  };

  const handleDepositSuccess = (
    amount: number,
    bonus: number,
    channel: WalletTransaction['channel'],
    trxId: string,
    subChannel?: WalletTransaction['subChannel']
  ) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        balance: prev.balance + amount + bonus,
        bonusClaimed: prev.bonusClaimed + bonus,
        turnoverRequired: (prev.turnoverRequired ?? 0) + amount + bonus,
      };
    });
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'deposit',
        channel,
        subChannel,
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
      if (!prev) return prev;
      return {
        ...prev,
        balance: Math.max(0, prev.balance - amount),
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

  const handleClaimVoucher = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const rewardAmount =
      code === 'WELCOME500'
        ? 500
        : code === 'JOYA9100' || code === '3XBET100'
        ? 100
        : 0;
    if (!rewardAmount) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'সঠিক ভাউচার কোড নয়। চেষ্টা করুন: JOYA9100 বা WELCOME500'
            : 'Invalid voucher code. Try JOYA9100 or WELCOME500.',
      };
    }
    if ((session?.vouchersClaimed || []).includes(code)) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'এই ভাউচার কোডটি ইতোমধ্যে ব্যবহার করা হয়েছে।'
            : 'This voucher code has already been claimed.',
      };
    }
    setSession((prev) =>
      prev
        ? {
            ...prev,
            balance: prev.balance + rewardAmount,
            bonusClaimed: prev.bonusClaimed + rewardAmount,
            vouchersClaimed: [...(prev.vouchersClaimed || []), code],
          }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `tx-v-${Date.now()}`,
        type: 'voucher',
        channel: 'Voucher',
        amount: rewardAmount,
        bonus: rewardAmount,
        trxId: code,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
    return {
      ok: true,
      message:
        language === 'bn'
          ? `অভিনন্দন! ৳${rewardAmount} ভাউচার বোনাস আপনার ওয়ালেটে যুক্ত হয়েছে।`
          : `Congrats! ৳${rewardAmount} voucher credit added to your wallet.`,
    };
  };

  const handleClaimDailyReward = (): { ok: boolean; message: string } => {
    const todayKey = `DAILY_${new Date().toISOString().slice(0, 10)}`;
    if ((session?.vouchersClaimed || []).includes(todayKey)) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'আজকের দৈনিক পুরস্কার ইতোমধ্যে নেওয়া হয়েছে।'
            : 'Today’s daily reward has already been collected.',
      };
    }
    setSession((prev) =>
      prev
        ? {
            ...prev,
            balance: prev.balance + 50,
            bonusClaimed: prev.bonusClaimed + 50,
            vouchersClaimed: [...(prev.vouchersClaimed || []), todayKey],
          }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `tx-r-${Date.now()}`,
        type: 'bonus',
        channel: 'Bonus',
        amount: 50,
        bonus: 50,
        trxId: 'DAILY50',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ]);
    return {
      ok: true,
      message:
        language === 'bn'
          ? 'দৈনিক পুরস্কার ৳৫০ আপনার প্রধান ওয়ালেটে যুক্ত হয়েছে!'
          : '৳50 daily reward credited to your Main Wallet!',
    };
  };

  const handleSaveBankAccount = (bank: BankAccountInfo) => {
    setSession((prev) => (prev ? { ...prev, bankAccount: bank } : prev));
  };

  const handleChangePassword = (
    oldPass: string,
    newPass: string
  ): { ok: boolean; message: string } => {
    if (session?.password && oldPass !== session.password) {
      return {
        ok: false,
        message:
          language === 'bn'
            ? 'বর্তমান পাসওয়ার্ড সঠিক নয়।'
            : 'Current password does not match.',
      };
    }
    setSession((prev) => (prev ? { ...prev, password: newPass } : prev));
    return {
      ok: true,
      message:
        language === 'bn'
          ? 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!'
          : 'Password updated successfully!',
    };
  };

  const handleMarkInboxRead = () => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            inboxMessages: (prev.inboxMessages || []).map((m) => ({ ...m, read: true })),
          }
        : prev
    );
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
                closeGamePage();
                setActiveMemberView('home');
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
              closeGamePage();
              setActiveMemberView('home');
              setActiveCategory('hot');
              setDrawerActiveNav('home');
            }}
            className="md:hidden absolute left-1/2 -translate-x-1/2 inline-flex items-center"
          >
            <Jaya9Logo className="h-7" />
          </a>

          {/* Desktop Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-white/90">
            <button
              type="button"
              onClick={() => {
                closeGamePage();
                setActiveMemberView('home');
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
                closeGamePage();
                setActiveMemberView('home');
                setActiveCategory('casino');
                setDrawerActiveNav('casino');
              }}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'ক্যাসিনো' : 'Casino'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('promotions')}
              className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'promotions' ? 'text-amber-300 font-bold' : ''
              }`}
            >
              {language === 'bn' ? 'প্রমোশন' : 'Promotions'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('deposit')}
              className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'deposit' || activeMemberView === 'withdraw'
                  ? 'text-amber-300 font-bold'
                  : ''
              }`}
            >
              {language === 'bn' ? 'আমানত' : 'Deposit'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('referral')}
              className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'referral' ? 'text-amber-300 font-bold' : ''
              }`}
            >
              {language === 'bn' ? 'সুপারিশ' : 'Referral'}
            </button>
            <button
              type="button"
              onClick={() => openMemberView('profile')}
              className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 ${
                activeMemberView === 'profile' ? 'text-amber-300 font-bold' : ''
              }`}
            >
              {language === 'bn' ? 'প্রোফাইল' : 'Profile'}
            </button>
          </nav>

          {/* Zone 3: Member Icons (Download, Inbox, Wallet) OR Guest Register Prompt */}
          {session ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setInfoModal('app')}
                aria-label="Download App"
                className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/85 hover:text-white"
              >
                <Smartphone className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => openMemberView('profile', 'inbox')}
                aria-label="Inbox Messages"
                className="relative w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/85 hover:text-white"
              >
                <Mail className="w-5 h-5" />
                {unreadInboxCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#ED6E0A]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openMemberView('deposit')}
                className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1 shadow-sm"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>৳{session.balance.toFixed(0)}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openAuthPrompt('login')}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold whitespace-nowrap"
              >
                {copy.loginBtn}
              </button>
              <button
                type="button"
                onClick={() =>
                  openAuthPrompt(
                    'register',
                    language === 'bn'
                      ? 'আমানত, প্রমোশন ও প্রোফাইল সুবিধা আনলক করতে নিবন্ধন করুন!'
                      : 'Register now to unlock Deposit, Promotions & Member Center!'
                  )
                }
                className="px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#ED6E0A] hover:bg-[#d96207] text-white text-xs font-bold whitespace-nowrap shrink-0 shadow-sm"
              >
                {language === 'bn' ? 'নিবন্ধন করুন' : 'Register'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area: Company Share Page OR Dedicated Game Page OR Member Pages OR Public Lobby */}
      {sharePageOpen ? (
        <CompanyShareView
          language={language}
          session={session}
          shares={companyShares}
          onPurchaseShare={(purchase) => setCompanyShares((prev) => [purchase, ...prev])}
          onBack={closeSharePage}
        />
      ) : selectedGame ? (
        <GamePlayModal
          game={selectedGame}
          language={language}
          balance={demoBalance}
          onUpdateBalance={handleUpdateBalance}
          onOpenDeposit={() => {
            closeGamePage();
            openMemberView('deposit');
          }}
          onClose={closeGamePage}
        />
      ) : session && activeMemberView === 'profile' ? (
        <MemberProfileView
          language={language}
          session={session}
          transactions={transactions}
          initialSubPanel={profileSubPanel}
          onClearInitialSubPanel={() => setProfileSubPanel(null)}
          onNavigate={(v) => openMemberView(v)}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onOpenAppDownload={() => setInfoModal('app')}
          onClaimVoucher={handleClaimVoucher}
          onClaimDailyReward={handleClaimDailyReward}
          onSaveBankAccount={handleSaveBankAccount}
          onChangePassword={handleChangePassword}
          onMarkInboxRead={handleMarkInboxRead}
          onLogout={() => {
            setSession(null);
            setActiveMemberView('home');
            setPendingMemberView(null);
            setHasShownDepositNotice(false);
          }}
        />
      ) : session && (activeMemberView === 'deposit' || activeMemberView === 'withdraw') ? (
        <MemberDepositView
          mode={activeMemberView}
          language={language}
          session={session}
          preselectedBonus={preselectedPromoBonus}
          onModeChange={(nextMode) => setActiveMemberView(nextMode)}
          onOpenNotice={(t) => setNoticeModal(t)}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onDepositSuccess={handleDepositSuccess}
          onWithdrawSuccess={handleWithdrawSuccess}
        />
      ) : session && activeMemberView === 'promotions' ? (
        <MemberPromosView
          language={language}
          onApplyPromo={(bonusKey) => {
            setPreselectedPromoBonus(bonusKey);
            openMemberView('deposit');
          }}
        />
      ) : session && activeMemberView === 'referral' ? (
        <MemberReferralView
          language={language}
          session={session}
          transactions={transactions}
          onBack={() => openMemberView('home')}
          onClaimCommission={(amount, label) => {
            setSession((prev) =>
              prev
                ? {
                    ...prev,
                    balance: prev.balance + amount,
                    bonusClaimed: prev.bonusClaimed + amount,
                  }
                : prev
            );
            setTransactions((prev) => [
              {
                id: `ref-${Date.now()}`,
                type: 'bonus',
                channel: 'Bonus',
                amount,
                bonus: 0,
                trxId: label,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 19),
            ]);
          }}
        />
      ) : (
        <main id="top" className="flex-1">
          {/* Guest Prompt Strip if not logged in */}
          {!session && (
            <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 text-xs text-amber-950">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                  {language === 'bn'
                    ? 'আমানত, উত্তোলন, ৩৫০% প্রমোশন, সুপারিশ ও প্রোফাইল দেখতে অ্যাকাউন্ট খুলুন।'
                    : 'Register an account to access Deposit, Withdraw, 350% Promos, Referral & Profile.'}
                </span>
                <button
                  type="button"
                  onClick={() => openAuthPrompt('register')}
                  className="px-3 py-1 rounded bg-[#ED6E0A] hover:bg-[#d96207] text-white font-bold text-xs shrink-0"
                >
                  {language === 'bn' ? 'নিবন্ধন করুন' : 'Register Now'}
                </button>
              </div>
            </div>
          )}

          {/* Hero Promotional Carousel */}
          <HeroCarousel language={language} onAction={handleBannerAction} />

          {/* Announcement Marquee Bar */}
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

          {/* Horizontal Category Tabs Strip */}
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
                    onClick={() => openAuthPrompt('register')}
                    className="hidden md:inline-flex px-3.5 py-1.5 rounded-lg bg-[#E66400] hover:bg-[#cf5900] text-white text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    {copy.registerBtn}
                  </button>
                )}
              </div>
            </div>

            {/* KU9-style Provider Filter Bar */}
            {availableProviders.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5 mb-2">
                <button
                  type="button"
                  onClick={() => setSelectedProvider('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                    selectedProvider === 'all'
                      ? 'bg-[#2D328C] text-white border-[#2D328C] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#2D328C]/50'
                  }`}
                >
                  {language === 'bn' ? 'সব প্রোভাইডার' : 'All Providers'}
                </button>
                {availableProviders.map((prov) => {
                  const active = selectedProvider === prov.name;
                  return (
                    <button
                      key={prov.name}
                      type="button"
                      onClick={() => setSelectedProvider(prov.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#ED6E0A] text-white border-[#ED6E0A] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#ED6E0A]/60 hover:text-[#ED6E0A]'
                      }`}
                    >
                      <span>{prov.name}</span>
                      <span
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-white/90' : 'text-slate-400'
                        }`}
                      >
                        {prov.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <GameGrid
              games={filteredGames}
              language={language}
              onSelectGame={(game) => openGamePage(game)}
            />
          </section>

          {/* Informational Content & Footer Section */}
          <InfoFooterSection
            language={language}
            onOpenAbout={() => setInfoModal('about')}
            onOpenShare={openSharePage}
          />
        </main>
      )}

      {/* Fixed Bottom Navigation: 4-Tab Member Nav when Logged In OR 3-Tab Guest Bar */}
      {session ? (
        <nav
          aria-label={language === 'bn' ? 'সদস্য নেভিগেশন বার' : 'Member Navigation Bar'}
          className="fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#45429E] text-white grid grid-cols-4 shadow-[0_-2px_10px_rgba(0,0,0,0.18)]"
        >
          <button
            type="button"
            onClick={() => openMemberView('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'home' ? 'text-amber-300 font-bold' : 'text-white/90 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{language === 'bn' ? 'বাড়ি' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('promotions')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'promotions'
                ? 'text-amber-300 font-bold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <Flame className="w-5 h-5" />
            <span>{language === 'bn' ? 'প্রমোশন' : 'Promotion'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('deposit')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'deposit' || activeMemberView === 'withdraw'
                ? 'text-amber-300 font-bold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>{language === 'bn' ? 'আমানত' : 'Deposit'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('profile')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'profile' || activeMemberView === 'referral'
                ? 'text-amber-300 font-bold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <User className="w-5 h-5" />
            <span>{language === 'bn' ? 'প্রোফাইল' : 'Profile'}</span>
          </button>
        </nav>
      ) : (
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
            onClick={() => openAuthPrompt('login')}
            className="bg-[#424799] active:bg-[#353982] text-white font-bold text-sm flex items-center justify-center whitespace-nowrap px-2"
          >
            {copy.loginBtn}
          </button>

          <button
            type="button"
            onClick={() => openAuthPrompt('register')}
            className="bg-[#E66400] active:bg-[#cf5900] text-white font-bold text-sm flex items-center justify-center whitespace-nowrap px-2"
          >
            {language === 'bn' ? 'নিবন্ধন করুন' : copy.registerBtn}
          </button>
        </nav>
      )}

      {/* Slide-out Navigation Drawer */}
      <SidebarDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        language={language}
        activeNav={drawerActiveNav}
        onSelectNav={handleDrawerSelect}
      />

      {/* Auth & Registration Gate Modal */}
      <AuthWalletModal
        isOpen={authModal.open}
        initialTab={authModal.tab}
        language={language}
        session={session}
        balance={demoBalance}
        transactions={transactions}
        noticeMessage={authGateNotice}
        onLoginSuccess={(user) => {
          setSession(user);
          setAuthGateNotice('');
          const target = pendingMemberView;
          setPendingMemberView(null);
          window.setTimeout(() => {
            setAuthModal((prev) => ({ ...prev, open: false }));
            if (target && target !== 'home') {
              setActiveMemberView(target);
              if (target === 'deposit' && !hasShownDepositNotice) {
                setHasShownDepositNotice(true);
                setNoticeModal('important');
              }
            }
          }, 550);
        }}
        onDepositSuccess={handleDepositSuccess}
        onWithdrawSuccess={handleWithdrawSuccess}
        onLogout={() => {
          setSession(null);
          setActiveMemberView('home');
        }}
        onClose={() => {
          setPendingMemberView(null);
          setAuthGateNotice('');
          setAuthModal((prev) => ({ ...prev, open: false }));
        }}
      />

      {/* Important Notice & Deposit/Withdrawal Schedule Modals */}
      <MemberNoticesModal
        noticeType={noticeModal}
        language={language}
        onOpenChat={() => setChatOpenSignal((n) => n + 1)}
        onClose={() => setNoticeModal(null)}
      />

      {/* App Download & About Modal */}
      <PromoReferralModal
        modalType={infoModal}
        language={language}
        onClaimPromo={() => openMemberView('deposit')}
        onClose={() => setInfoModal(null)}
      />

      {/* Floating 24/7 Live Chat Support Widget */}
      <LiveChatWidget language={language} externalOpenSignal={chatOpenSignal} />
    </div>
  );
}
