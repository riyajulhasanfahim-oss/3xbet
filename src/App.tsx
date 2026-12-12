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
import { AdminPanelView } from './components/AdminPanelView';
import { AgentDashboardView } from './components/AgentDashboardView';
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
import { DEFAULT_ADMIN_CONFIG } from './data/adminDefaults';
import { CATEGORY_TABS, GAMES_CATALOG, UI_COPY } from './data/jaya9Data';
import {
  AgentApplication,
  BankAccountInfo,
  CategoryId,
  CompanySharePurchase,
  DrawerNavId,
  GameItem,
  Language,
  MemberAccountRecord,
  MemberPageView,
  PlatformControlConfig,
  UserSession,
  WalletTransaction,
} from './types/jaya9';

const STORAGE_LANG_KEY = 'jaya9_lang';
const STORAGE_USER_KEY = 'jaya9_demo_user';
const STORAGE_TX_KEY = 'jaya9_wallet_txs';
const STORAGE_SHARES_KEY = 'jaya9_company_shares';
const STORAGE_ADMIN_CFG_KEY = 'joya9_admin_config';
const STORAGE_MEMBERS_KEY = 'joya9_members_registry';
const STORAGE_AGENT_APPS_KEY = 'joya9_agent_apps';
const STORAGE_CURRENT_AGENT_ID_KEY = 'joya9_current_agent_id';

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
  const [sharePageOpen, setSharePageOpen] = useState(() => {
    try {
      return window.location.hash === '#company-share';
    } catch {
      return false;
    }
  });
  const [agentPageOpen, setAgentPageOpen] = useState(() => {
    try {
      return window.location.hash === '#agent-dashboard';
    } catch {
      return false;
    }
  });
  const [adminPageOpen, setAdminPageOpen] = useState(() => {
    try {
      return window.location.hash === '#admin';
    } catch {
      return false;
    }
  });
  const [agentApplications, setAgentApplications] = useState<AgentApplication[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AGENT_APPS_KEY);
      return saved ? (JSON.parse(saved) as AgentApplication[]) : [];
    } catch {
      return [];
    }
  });
  const [currentAgentId, setCurrentAgentId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_CURRENT_AGENT_ID_KEY);
    } catch {
      return null;
    }
  });
  const [companyShares, setCompanyShares] = useState<CompanySharePurchase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SHARES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [adminConfig, setAdminConfig] = useState<PlatformControlConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ADMIN_CFG_KEY);
      if (!saved) return DEFAULT_ADMIN_CONFIG;
      const parsed = JSON.parse(saved) as Partial<PlatformControlConfig>;
      const merged: PlatformControlConfig = {
        ...DEFAULT_ADMIN_CONFIG,
        ...parsed,
        paymentNumbers: {
          ...DEFAULT_ADMIN_CONFIG.paymentNumbers,
          ...(parsed.paymentNumbers || {}),
        },
        nagadEnabled:
          typeof parsed.nagadEnabled === 'boolean' ? parsed.nagadEnabled : false,
      };
      if (merged.paymentNumbers.bKash === '01799-448812') {
        merged.paymentNumbers.bKash = DEFAULT_ADMIN_CONFIG.paymentNumbers.bKash;
      }
      if (merged.paymentNumbers.Nagad === '01888-552209') {
        merged.paymentNumbers.Nagad = '';
        merged.nagadEnabled = false;
      }
      if (!localStorage.getItem('joya9_share_manual_v2')) {
        merged.autoApproveShares = false;
        localStorage.setItem('joya9_share_manual_v2', '1');
      }
      return merged;
    } catch {
      return DEFAULT_ADMIN_CONFIG;
    }
  });
  const [membersRegistry, setMembersRegistry] = useState<MemberAccountRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MEMBERS_KEY);
      if (saved) return JSON.parse(saved) as MemberAccountRecord[];
    } catch {
      // ignore
    }
    return [];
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

  // Keep current session synced into membersRegistry
  useEffect(() => {
    if (!session) return;
    setMembersRegistry((prev) => {
      const idx = prev.findIndex(
        (m) => m.username.toLowerCase() === session.username.toLowerCase()
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], ...session };
        return updated;
      }
      return [
        {
          ...session,
          id: `mem-${Date.now()}`,
          status: 'active',
          joinedAt: new Date().toLocaleDateString(),
        },
        ...prev,
      ];
    });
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ADMIN_CFG_KEY, JSON.stringify(adminConfig));
    } catch {
      // ignore storage errors
    }
  }, [adminConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(membersRegistry));
    } catch {
      // ignore storage errors
    }
  }, [membersRegistry]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AGENT_APPS_KEY, JSON.stringify(agentApplications));
    } catch {
      // ignore storage errors
    }
  }, [agentApplications]);

  useEffect(() => {
    try {
      if (currentAgentId) {
        localStorage.setItem(STORAGE_CURRENT_AGENT_ID_KEY, currentAgentId);
      } else {
        localStorage.removeItem(STORAGE_CURRENT_AGENT_ID_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [currentAgentId]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_SHARES_KEY) {
          setCompanyShares(JSON.parse(e.newValue) as CompanySharePurchase[]);
        } else if (e.key === STORAGE_AGENT_APPS_KEY) {
          setAgentApplications(JSON.parse(e.newValue) as AgentApplication[]);
        } else if (e.key === STORAGE_ADMIN_CFG_KEY) {
          setAdminConfig((prev) => ({
            ...prev,
            ...(JSON.parse(e.newValue!) as Partial<PlatformControlConfig>),
          }));
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  const currentAgent = useMemo(() => {
    if (currentAgentId) {
      const byId = agentApplications.find((a) => a.id === currentAgentId);
      if (byId) return byId;
    }
    if (session) {
      const bySession = agentApplications.find(
        (a) =>
          (a.username && a.username.toLowerCase() === session.username.toLowerCase()) ||
          a.phone === session.phone
      );
      if (bySession) return bySession;
    }
    return null;
  }, [agentApplications, currentAgentId, session]);

  const copy = UI_COPY[language];
  const demoBalance = session ? session.balance : 1500;
  const unreadInboxCount = (session?.inboxMessages || []).filter((m) => !m.read).length;

  const openAdminPage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    setAgentPageOpen(false);
    setAdminPageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#admin') {
      window.history.pushState({ page: 'admin' }, '', '#admin');
    }
  };

  const closeAdminPage = () => {
    setAdminPageOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAgentPage = () => {
    setSelectedGame(null);
    setSharePageOpen(false);
    setAdminPageOpen(false);
    setAgentPageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (window.location.hash !== '#agent-dashboard') {
      window.history.pushState({ page: 'agent-dashboard' }, '', '#agent-dashboard');
    }
  };

  const closeAgentPage = () => {
    setAgentPageOpen(false);
    if (window.location.hash === '#agent-dashboard') {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openSharePage = () => {
    setSelectedGame(null);
    setAdminPageOpen(false);
    setAgentPageOpen(false);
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
    setAdminPageOpen(false);
    setAgentPageOpen(false);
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
    setAdminPageOpen(false);
    setAgentPageOpen(false);
    if (
      window.location.hash.startsWith('#game/') ||
      window.location.hash === '#company-share' ||
      window.location.hash === '#agent-dashboard' ||
      window.location.hash === '#admin'
    ) {
      window.history.replaceState(null, '', '#lobby');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeCatalog = useMemo(() => {
    const merged = [...adminConfig.customGames, ...GAMES_CATALOG];
    return merged
      .filter((g) => !adminConfig.disabledGameIds.includes(g.id))
      .map((g) => ({
        ...g,
        isHot:
          adminConfig.hotOverrideIds[g.id] !== undefined
            ? adminConfig.hotOverrideIds[g.id]
            : g.isHot,
      }));
  }, [adminConfig.customGames, adminConfig.disabledGameIds, adminConfig.hotOverrideIds]);

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === '#admin') {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAgentPageOpen(false);
        setAdminPageOpen(true);
      } else if (h === '#agent-dashboard') {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(true);
      } else if (h.startsWith('#game/')) {
        const id = h.slice('#game/'.length);
        const found = activeCatalog.find((g) => g.id === id) || null;
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
        setSelectedGame(found);
      } else if (h === '#company-share') {
        setSelectedGame(null);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
        setSharePageOpen(true);
      } else {
        setSelectedGame(null);
        setSharePageOpen(false);
        setAdminPageOpen(false);
        setAgentPageOpen(false);
      }
    };
    const onShortcut = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminPage();
      }
    };
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('keydown', onShortcut);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('keydown', onShortcut);
    };
  }, [activeCatalog]);

  useEffect(() => {
    setSelectedProvider('all');
  }, [activeCategory]);

  const availableProviders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const game of activeCatalog) {
      if (game.categories.includes(activeCategory)) {
        counts.set(game.provider, (counts.get(game.provider) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategory, activeCatalog]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((game) => {
      const matchesCat = game.categories.includes(activeCategory);
      const matchesProvider =
        selectedProvider === 'all' || game.provider === selectedProvider;
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.provider.toLowerCase().includes(q);
      return matchesCat && matchesProvider && matchesQuery;
    });
  }, [activeCategory, selectedProvider, searchQuery, activeCatalog]);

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
    const autoCredit = adminConfig.autoApproveDeposits;
    if (autoCredit) {
      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          balance: prev.balance + amount + bonus,
          bonusClaimed: prev.bonusClaimed + bonus,
          turnoverRequired: (prev.turnoverRequired ?? 0) + amount + bonus,
        };
      });
    }
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        type: 'deposit',
        channel,
        subChannel,
        amount,
        bonus,
        trxId,
        status: autoCredit ? 'approved' : 'pending',
        username: session?.username || 'Member',
        phone: session?.phone,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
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
        status: 'pending',
        username: session?.username || 'Member',
        phone: session?.phone,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleClaimVoucher = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const matched = adminConfig.vouchers.find((v) => v.code.toUpperCase() === code && v.enabled);
    const rewardAmount = matched ? matched.amount : 0;
    if (!rewardAmount) {
      const sampleCodes = adminConfig.vouchers
        .filter((v) => v.enabled)
        .map((v) => v.code)
        .slice(0, 2)
        .join(' / ');
      return {
        ok: false,
        message:
          language === 'bn'
            ? `সঠিক ভাউচার কোড নয়। চেষ্টা করুন: ${sampleCodes || 'JOYA9100'}`
            : `Invalid voucher code. Try ${sampleCodes || 'JOYA9100'}.`,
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

  const handleAdminTxDecision = (txId: string, decision: 'approved' | 'rejected') => {
    const target = transactions.find((t) => t.id === txId);
    if (!target || target.status === decision) return;

    setTransactions((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: decision } : t))
    );

    const deltaForMember = (() => {
      if (target.type === 'deposit') {
        const creditAmt = target.amount + (target.bonus || 0);
        if (decision === 'approved' && target.status === 'pending') return creditAmt;
        if (decision === 'rejected' && target.status !== 'pending') return -creditAmt;
      } else if (target.type === 'withdraw') {
        if (decision === 'rejected' && target.status !== 'rejected') return target.amount;
        if (decision === 'approved' && target.status === 'rejected') return -target.amount;
      }
      return 0;
    })();

    if (deltaForMember !== 0 && target.username) {
      setMembersRegistry((prev) =>
        prev.map((m) =>
          m.username === target.username
            ? { ...m, balance: Math.max(0, m.balance + deltaForMember) }
            : m
        )
      );
      setSession((prev) =>
        prev && prev.username === target.username
          ? { ...prev, balance: Math.max(0, prev.balance + deltaForMember) }
          : prev
      );
    }
  };

  const handleAdminManualWalletAdjust = (
    username: string,
    mode: 'credit' | 'debit',
    amount: number,
    channel: WalletTransaction['channel'],
    note: string
  ) => {
    const delta = mode === 'credit' ? amount : -amount;
    setMembersRegistry((prev) =>
      prev.map((m) =>
        m.username === username ? { ...m, balance: Math.max(0, m.balance + delta) } : m
      )
    );
    setSession((prev) =>
      prev && prev.username === username
        ? { ...prev, balance: Math.max(0, prev.balance + delta) }
        : prev
    );
    setTransactions((prev) => [
      {
        id: `adm-${Date.now()}`,
        type: mode === 'credit' ? 'deposit' : 'withdraw',
        channel,
        amount,
        bonus: 0,
        trxId: note,
        status: 'approved',
        username,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleAdminSendMessage = (memberId: string, title: string, body: string) => {
    const targetMember = membersRegistry.find((m) => m.id === memberId);
    const newMsg = {
      id: `adm-msg-${Date.now()}`,
      titleBn: title,
      titleEn: title,
      bodyBn: body,
      bodyEn: body,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setMembersRegistry((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, inboxMessages: [newMsg, ...(m.inboxMessages || [])] }
          : m
      )
    );
    if (targetMember) {
      setSession((prev) =>
        prev && prev.username === targetMember.username
          ? { ...prev, inboxMessages: [newMsg, ...(prev.inboxMessages || [])] }
          : prev
      );
    }
  };

  const activeCategoryMeta = CATEGORY_TABS.find((c) => c.id === activeCategory);

  if (adminPageOpen) {
    return (
      <AdminPanelView
        language={language}
        onToggleLanguage={toggleLanguage}
        config={adminConfig}
        onUpdateConfig={(updater) => setAdminConfig((prev) => updater(prev))}
        onResetConfig={() => setAdminConfig(DEFAULT_ADMIN_CONFIG)}
        transactions={transactions}
        onTransactionDecision={handleAdminTxDecision}
        onDeleteTransaction={(txId) =>
          setTransactions((prev) => prev.filter((t) => t.id !== txId))
        }
        onManualWalletAdjust={handleAdminManualWalletAdjust}
        shares={companyShares}
        onShareDecision={(shareId, decision) =>
          setCompanyShares((prev) =>
            prev.map((s) =>
              s.id === shareId
                ? {
                    ...s,
                    status: decision,
                    approvedAt:
                      decision === 'approved'
                        ? new Date().toLocaleDateString()
                        : s.approvedAt,
                  }
                : s
            )
          )
        }
        onPayShareDividend={(shareId) =>
          setCompanyShares((prev) =>
            prev.map((s) =>
              s.id === shareId
                ? {
                    ...s,
                    dividendPaid:
                      (s.dividendPaid || 0) + s.percent * adminConfig.shareMonthlyProfitPerPercent,
                  }
                : s
            )
          )
        }
        onDeleteShare={(shareId) =>
          setCompanyShares((prev) => prev.filter((s) => s.id !== shareId))
        }
        members={membersRegistry}
        onToggleMemberStatus={(memberId) =>
          setMembersRegistry((prev) =>
            prev.map((m) =>
              m.id === memberId
                ? { ...m, status: m.status === 'active' ? 'suspended' : 'active' }
                : m
            )
          )
        }
        onSendMemberMessage={handleAdminSendMessage}
        onCreateMember={(username, phone, balance) => {
          const created: MemberAccountRecord = {
            id: `mem-${Date.now()}`,
            username,
            phone,
            balance,
            bonusClaimed: 0,
            referralCode: `J9VIP${Math.floor(10000 + Math.random() * 89999)}`,
            vouchersClaimed: [],
            turnoverRequired: 0,
            turnoverCompleted: 0,
            betRecords: [],
            inboxMessages: [],
            status: 'active',
            joinedAt: new Date().toLocaleDateString(),
          };
          setMembersRegistry((prev) => [created, ...prev]);
        }}
        agents={agentApplications}
        onAgentDecision={(agentId, decision) =>
          setAgentApplications((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? {
                    ...a,
                    status: decision,
                    approvedAt:
                      decision === 'approved'
                        ? new Date().toLocaleDateString()
                        : a.approvedAt,
                  }
                : a
            )
          )
        }
        onCreditAgentCommission={(agentId, amount) =>
          setAgentApplications((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, commissionBalance: a.commissionBalance + amount }
                : a
            )
          )
        }
        onDeleteAgent={(agentId) =>
          setAgentApplications((prev) => prev.filter((a) => a.id !== agentId))
        }
        onExitAdmin={closeAdminPage}
      />
    );
  }

  if (selectedGame) {
    return (
      <GamePlayModal
        game={selectedGame}
        language={language}
        balance={demoBalance}
        onUpdateBalance={handleUpdateBalance}
        onOpenDeposit={() => {
          closeGamePage();
          openMemberView('deposit');
        }}
        onOpenPromotions={() => {
          closeGamePage();
          openMemberView('promotions');
        }}
        onSelectGame={(nextGame) => openGamePage(nextGame)}
        onClose={closeGamePage}
      />
    );
  }

  const isHomeLobby =
    !agentPageOpen && !sharePageOpen && !(session && activeMemberView !== 'home');

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isHomeLobby
          ? 'bg-[#061112] text-emerald-50'
          : 'bg-[#F4F5F7] text-[#1E2235]'
      }`}
    >
      {/* Dismissible Top App Download Bar */}
      {showAppBanner && (
        <div className="bg-[#0A1A1D] border-b border-emerald-400/15 px-2.5 sm:px-4 h-12 flex items-center justify-between gap-2">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowAppBanner(false)}
                aria-label={language === 'bn' ? 'ব্যানার বন্ধ করুন' : 'Dismiss app banner'}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-emerald-200/60 hover:text-white hover:bg-emerald-400/10 rounded-lg shrink-0 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <J9AppIcon className="w-8 h-8" />
              <p className="text-xs sm:text-sm font-medium text-emerald-50/90 leading-tight truncate">
                {language === 'en' ? copy.appBannerText : 'Download our APP Version now!'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInfoModal('app')}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#F6D068] to-[#D9910F] hover:brightness-105 active:scale-[0.98] text-[#160F02] font-display font-extrabold text-xs tracking-wide shrink-0 shadow-[0_2px_10px_rgba(234,179,8,0.28)] transition-all"
            >
              {copy.downloadBtn}
            </button>
          </div>
        </div>
      )}

      {/* Main Sticky Emerald-Obsidian Header */}
      <header className="sticky top-0 z-30 bg-[#08171A]/95 backdrop-blur-md text-emerald-50 border-b border-emerald-400/18 shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Mobile Left Hamburger + Centered Logo / Desktop Zone 1 */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={language === 'bn' ? 'মেনু খুলুন' : 'Open menu'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-emerald-100 hover:bg-emerald-400/12 border border-transparent hover:border-emerald-400/20 rounded-xl focus-visible:outline-2 focus-visible:outline-amber-300 transition-colors"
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
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-emerald-100/85">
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
                className="w-9 h-9 rounded-xl bg-emerald-400/10 border border-emerald-400/15 hover:border-amber-400/40 flex items-center justify-center text-emerald-100 hover:text-amber-300 transition-colors"
              >
                <Smartphone className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openMemberView('profile', 'inbox')}
                aria-label="Inbox Messages"
                className="relative w-9 h-9 rounded-xl bg-emerald-400/10 border border-emerald-400/15 hover:border-amber-400/40 flex items-center justify-center text-emerald-100 hover:text-amber-300 transition-colors"
              >
                <Mail className="w-4 h-4" />
                {unreadInboxCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#08171A]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => openMemberView('deposit')}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#F6D068] to-[#D9910F] hover:brightness-105 text-[#160F02] text-xs font-extrabold tabular-nums whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-[0_2px_12px_rgba(234,179,8,0.28)] transition-all"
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
                className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl bg-emerald-400/12 border border-emerald-400/25 hover:bg-emerald-400/20 text-emerald-50 text-xs font-bold whitespace-nowrap transition-colors"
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
                className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#F6D068] to-[#D9910F] hover:brightness-105 text-[#160F02] text-xs font-extrabold whitespace-nowrap shrink-0 shadow-[0_2px_12px_rgba(234,179,8,0.28)] transition-all"
              >
                {language === 'bn' ? 'নিবন্ধন করুন' : 'Register'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area: Agent Dashboard OR Company Share Page OR Dedicated Game Page OR Member Pages OR Public Lobby */}
      {agentPageOpen ? (
        <AgentDashboardView
          language={language}
          session={session}
          currentAgent={currentAgent}
          agentFee={adminConfig.agentFee}
          minWithdraw={adminConfig.minWithdraw}
          paymentNumbers={{
            bKash: adminConfig.paymentNumbers.bKash,
            Nagad: adminConfig.paymentNumbers.Nagad,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          onSubmitApplication={(data) => {
            const nextId = `agt-${Date.now()}`;
            const nextApp: AgentApplication = {
              id: nextId,
              agentCode: `J9AGT${Math.floor(1000 + Math.random() * 8999)}`,
              applicantName: data.applicantName,
              phone: data.phone,
              email: data.email,
              username: session?.username,
              feeAmount: adminConfig.agentFee,
              method: data.method,
              trxId: data.trxId,
              status: 'pending',
              commissionBalance: 0,
              totalWithdrawn: 0,
              invitedCount: 0,
              teamVolume: 0,
              createdAt: new Date().toLocaleDateString(),
            };
            setAgentApplications((prev) => [nextApp, ...prev]);
            setCurrentAgentId(nextId);
          }}
          onAgentAddPlayerDeposit={(agentId, _playerName, _playerPhone, depositAmount) => {
            const commissionEarned = 229 + Math.round(depositAmount * 0.0077);
            setAgentApplications((prev) =>
              prev.map((a) =>
                a.id === agentId
                  ? {
                      ...a,
                      commissionBalance: a.commissionBalance + commissionEarned,
                      invitedCount: a.invitedCount + 1,
                      teamVolume: a.teamVolume + depositAmount,
                    }
                  : a
              )
            );
            return commissionEarned;
          }}
          onAgentWithdrawCommission={(agentId, amount, method, accountPhone) => {
            const agent = agentApplications.find((a) => a.id === agentId);
            setAgentApplications((prev) =>
              prev.map((a) =>
                a.id === agentId
                  ? {
                      ...a,
                      commissionBalance: Math.max(0, a.commissionBalance - amount),
                      totalWithdrawn: a.totalWithdrawn + amount,
                    }
                  : a
              )
            );
            setTransactions((prev) => [
              {
                id: `agw-${Date.now()}`,
                type: 'withdraw',
                channel: method,
                amount,
                bonus: 0,
                trxId: accountPhone,
                status: 'pending',
                username: agent?.applicantName || agent?.agentCode || 'Agent',
                phone: accountPhone,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 49),
            ]);
          }}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onBack={closeAgentPage}
        />
      ) : sharePageOpen ? (
        <CompanyShareView
          language={language}
          session={session}
          shares={companyShares}
          paymentNumbers={{
            bKash: adminConfig.paymentNumbers.bKash,
            Nagad: adminConfig.paymentNumbers.Nagad,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          pricePerPercent={adminConfig.sharePricePerPercent}
          monthlyProfitPerPercent={adminConfig.shareMonthlyProfitPerPercent}
          minWithdraw={adminConfig.minWithdraw}
          autoApproveShares={adminConfig.autoApproveShares}
          onPurchaseShare={(purchase) => setCompanyShares((prev) => [purchase, ...prev])}
          onWithdrawProfit={(shareId, amount, method, accountPhone) => {
            const targetShare = companyShares.find((s) => s.id === shareId);
            setCompanyShares((prev) =>
              prev.map((s) =>
                s.id === shareId
                  ? {
                      ...s,
                      dividendWithdrawn: (s.dividendWithdrawn || 0) + amount,
                    }
                  : s
              )
            );
            setTransactions((prev) => [
              {
                id: `shw-${Date.now()}`,
                type: 'withdraw',
                channel: method,
                amount,
                bonus: 0,
                trxId: accountPhone,
                status: 'pending',
                username: targetShare?.holderName || 'Shareholder',
                phone: accountPhone,
                createdAt: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev.slice(0, 49),
            ]);
          }}
          onOpenChat={() => setChatOpenSignal((n) => n + 1)}
          onBack={closeSharePage}
        />
      ) : session && activeMemberView === 'profile' ? (
        <MemberProfileView
          language={language}
          session={session}
          transactions={transactions}
          nagadEnabled={adminConfig.nagadEnabled}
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
          paymentNumbers={{
            Nagad: adminConfig.paymentNumbers.Nagad,
            bKash: adminConfig.paymentNumbers.bKash,
          }}
          nagadEnabled={adminConfig.nagadEnabled}
          minDeposit={adminConfig.minDeposit}
          minWithdraw={adminConfig.minWithdraw}
          nagadBonusPercent={adminConfig.nagadBonusPercent}
          reloadBonusPercent={adminConfig.reloadBonusPercent}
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
        <main
          id="top"
          className="flex-1 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.12)_0%,_rgba(6,17,18,0)_52%)]"
        >
          {/* Guest Prompt Strip if not logged in */}
          {!session && (
            <div className="bg-gradient-to-r from-[#0B2225] via-[#0F2C30] to-[#0B2225] border-b border-amber-400/20 px-3 py-2 text-xs text-emerald-50">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-emerald-100/90">
                  {language === 'bn'
                    ? 'আমানত, উত্তোলন, ৩৫০% প্রমোশন, সুপারিশ ও প্রোফাইল দেখতে অ্যাকাউন্ট খুলুন।'
                    : 'Register an account to access Deposit, Withdraw, 350% Promos, Referral & Profile.'}
                </span>
                <button
                  type="button"
                  onClick={() => openAuthPrompt('register')}
                  className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#F6D068] to-[#D9910F] hover:brightness-105 text-[#160F02] font-extrabold text-xs shrink-0 shadow-xs transition-all"
                >
                  {language === 'bn' ? 'নিবন্ধন করুন' : 'Register Now'}
                </button>
              </div>
            </div>
          )}

          {adminConfig.maintenanceMode && (
            <div className="bg-rose-600 text-white px-3 py-2 text-xs font-semibold text-center">
              {language === 'bn'
                ? 'সিস্টেম রক্ষণাবেক্ষণ চলছে — সাময়িকভাবে কিছু সেবা ধীর হতে পারে।'
                : 'Scheduled system maintenance is active — some services may be slower.'}
            </div>
          )}

          {/* Hero Promotional Carousel */}
          <HeroCarousel language={language} onAction={handleBannerAction} />

          {/* Announcement Marquee Bar */}
          <div className="max-w-7xl mx-auto px-2.5 sm:px-4 pt-1 pb-2.5">
            <div className="bg-[#0B1E21] border border-emerald-400/18 rounded-xl text-emerald-50 h-9 px-3 flex items-center gap-2.5 overflow-hidden shadow-inner">
              <Megaphone className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <div className="flex-1 overflow-hidden relative">
                <div className="animate-jaya-marquee text-xs sm:text-sm font-medium text-emerald-50/90 whitespace-nowrap">
                  <span className="pr-12">
                    {language === 'bn' ? adminConfig.marqueeTextBn : adminConfig.marqueeTextEn}
                  </span>
                  <span className="pr-12" aria-hidden="true">
                    {language === 'bn' ? adminConfig.marqueeTextBn : adminConfig.marqueeTextEn}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Obsidian-Jade Category Tabs Dock */}
          <div className="max-w-7xl mx-auto px-2.5 sm:px-4 pb-1">
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar py-1">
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
                    className={`min-w-[80px] sm:min-w-[102px] flex-1 py-2.5 px-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-200 shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FCE08B] via-[#E5A922] to-[#C8840E] text-[#160F02] border-amber-200/75 shadow-[0_6px_18px_rgba(229,169,34,0.28)]'
                        : 'bg-[#0B1E21] text-emerald-100/80 border-emerald-400/15 hover:bg-[#10292D] hover:border-emerald-400/35 hover:text-white'
                    }`}
                  >
                    <CategoryIcon
                      id={cat.id}
                      active={isActive}
                      tone="gold-tab"
                      className="w-6 h-6 sm:w-7 sm:h-7"
                    />
                    <span
                      className={`text-[11px] sm:text-[13px] leading-tight whitespace-nowrap ${
                        isActive ? 'font-extrabold' : 'font-semibold'
                      }`}
                    >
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
              <div className="flex items-center gap-2.5">
                <span
                  className="w-1 h-5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 shrink-0"
                  aria-hidden="true"
                />
                <h2 className="text-base sm:text-lg font-display font-bold tracking-tight text-white">
                  {activeCategoryMeta
                    ? language === 'bn'
                      ? activeCategoryMeta.labelBn
                      : activeCategoryMeta.labelEn
                    : ''}
                </h2>
                <span className="text-emerald-200/60 font-medium text-xs tabular-nums">
                  ({filteredGames.length} {copy.allGamesCount})
                </span>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-emerald-300/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-36 sm:w-56 pl-8.5 pr-3 py-1.5 rounded-xl bg-[#0B1E21] border border-emerald-400/20 text-xs text-emerald-50 placeholder:text-emerald-200/45 focus:outline-none focus:border-amber-400/65 focus:ring-1 focus:ring-amber-400/30 transition-colors"
                  />
                </div>

                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1E21] border border-emerald-400/20 text-xs font-medium text-emerald-50 hover:border-amber-400/45 hover:bg-[#10292D] shrink-0 transition-colors"
                >
                  <BangladeshFlagIcon className="w-4 h-4" />
                  <span>{language === 'bn' ? 'বাংলা / EN' : 'EN / বাংলা'}</span>
                </button>
                {!session && (
                  <button
                    type="button"
                    onClick={() => openAuthPrompt('register')}
                    className="hidden md:inline-flex px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#F6D068] to-[#D9910F] hover:brightness-105 text-[#160F02] text-xs font-extrabold whitespace-nowrap shrink-0 shadow-[0_2px_10px_rgba(234,179,8,0.22)] transition-all"
                  >
                    {copy.registerBtn}
                  </button>
                )}
              </div>
            </div>

            {/* Provider Filter Bar */}
            {availableProviders.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedProvider('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-all ${
                    selectedProvider === 'all'
                      ? 'bg-emerald-500/20 text-amber-300 border-amber-400/60 shadow-[0_2px_10px_rgba(234,179,8,0.14)]'
                      : 'bg-[#0B1E21] text-emerald-100/75 border-emerald-400/15 hover:border-emerald-400/40 hover:text-white'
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
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-all flex items-center gap-1.5 ${
                        active
                          ? 'bg-gradient-to-r from-[#F6D068] to-[#D9910F] text-[#160F02] border-amber-200/70 font-bold shadow-[0_2px_10px_rgba(234,179,8,0.25)]'
                          : 'bg-[#0B1E21] text-emerald-100/75 border-emerald-400/15 hover:border-amber-400/45 hover:text-amber-200'
                      }`}
                    >
                      <span>{prov.name}</span>
                      <span
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-[#160F02]/80 font-bold' : 'text-emerald-300/55'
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
            nagadEnabled={adminConfig.nagadEnabled}
            onOpenAbout={() => setInfoModal('about')}
            onOpenShare={openSharePage}
            onOpenAgent={openAgentPage}
          />
        </main>
      )}

      {/* Fixed Bottom Navigation: 4-Tab Member Nav when Logged In OR 3-Tab Guest Bar */}
      {session ? (
        <nav
          aria-label={language === 'bn' ? 'সদস্য নেভিগেশন বার' : 'Member Navigation Bar'}
          className="fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#071517]/95 backdrop-blur-md border-t border-emerald-400/20 text-emerald-100 grid grid-cols-4 shadow-[0_-6px_24px_rgba(0,0,0,0.45)]"
        >
          <button
            type="button"
            onClick={() => openMemberView('home')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'home'
                ? 'text-amber-300 font-bold'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {activeMemberView === 'home' && (
              <span className="absolute top-0 inset-x-6 h-[2.5px] rounded-b-full bg-amber-400" />
            )}
            <Home className="w-5 h-5" />
            <span>{language === 'bn' ? 'বাড়ি' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('promotions')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'promotions'
                ? 'text-amber-300 font-bold'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {activeMemberView === 'promotions' && (
              <span className="absolute top-0 inset-x-6 h-[2.5px] rounded-b-full bg-amber-400" />
            )}
            <Flame className="w-5 h-5" />
            <span>{language === 'bn' ? 'প্রমোশন' : 'Promotion'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('deposit')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'deposit' || activeMemberView === 'withdraw'
                ? 'text-amber-300 font-bold'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {(activeMemberView === 'deposit' || activeMemberView === 'withdraw') && (
              <span className="absolute top-0 inset-x-6 h-[2.5px] rounded-b-full bg-amber-400" />
            )}
            <Wallet className="w-5 h-5" />
            <span>{language === 'bn' ? 'আমানত' : 'Deposit'}</span>
          </button>

          <button
            type="button"
            onClick={() => openMemberView('profile')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              activeMemberView === 'profile' || activeMemberView === 'referral'
                ? 'text-amber-300 font-bold'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {(activeMemberView === 'profile' || activeMemberView === 'referral') && (
              <span className="absolute top-0 inset-x-6 h-[2.5px] rounded-b-full bg-amber-400" />
            )}
            <User className="w-5 h-5" />
            <span>{language === 'bn' ? 'প্রোফাইল' : 'Profile'}</span>
          </button>
        </nav>
      ) : (
        <nav
          aria-label={language === 'bn' ? 'নিচের অ্যাকশন বার' : 'Bottom Action Bar'}
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-13 bg-[#071517] border-t border-emerald-400/20 grid grid-cols-3 shadow-[0_-6px_24px_rgba(0,0,0,0.45)]"
        >
          <button
            type="button"
            onClick={toggleLanguage}
            className="bg-[#0B1E21] active:bg-[#112A2E] px-2 flex items-center justify-center gap-2 text-left"
          >
            <BangladeshFlagIcon className="w-6 h-6" />
            <div className="flex flex-col leading-tight text-[11px]">
              <span className={language === 'en' ? 'font-bold text-amber-300' : 'text-emerald-200/60'}>
                English
              </span>
              <span className={language === 'bn' ? 'font-bold text-amber-300' : 'text-emerald-200/60'}>
                Bengali
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openAuthPrompt('login')}
            className="bg-[#103035] active:bg-[#164147] border-l border-emerald-400/15 text-emerald-50 font-bold text-sm flex items-center justify-center whitespace-nowrap px-2"
          >
            {copy.loginBtn}
          </button>

          <button
            type="button"
            onClick={() => openAuthPrompt('register')}
            className="bg-gradient-to-r from-[#F6D068] to-[#D9910F] active:brightness-95 text-[#160F02] font-extrabold text-sm flex items-center justify-center whitespace-nowrap px-2"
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
        onOpenAgent={openAgentPage}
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
        paymentNumbers={adminConfig.paymentNumbers}
        nagadEnabled={adminConfig.nagadEnabled}
        minDeposit={adminConfig.minDeposit}
        minWithdraw={adminConfig.minWithdraw}
        nagadBonusPercent={adminConfig.nagadBonusPercent}
        reloadBonusPercent={adminConfig.reloadBonusPercent}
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
