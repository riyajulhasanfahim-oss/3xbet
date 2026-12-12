import { PlatformControlConfig } from '../types/jaya9';

export const DEFAULT_ADMIN_CONFIG: PlatformControlConfig = {
  adminPin: 'admin99',
  paymentNumbers: {
    bKash: '01884267928',
    Nagad: '',
    Rocket: '01977-331144',
    Upay: '01666-774420',
  },
  nagadEnabled: false,
  minDeposit: 100,
  minWithdraw: 100,
  nagadBonusPercent: 3,
  reloadBonusPercent: 9,
  sharePricePerPercent: 10000,
  shareMonthlyProfitPerPercent: 5000,
  agentFee: 1000,
  autoApproveDeposits: true,
  autoApproveShares: false,
  marqueeTextBn:
    'স্বাগতম: বিশ্বস্ত ক্রিকেট এক্সচেঞ্জ এবং বেটিং প্ল্যাটফর্ম Joya9-এ • তাৎক্ষণিক ডিপোজিট ও উত্তোলন • ১২% দৈনিক বোনাস এবং ২৪/৭ লাইভ সাপোর্ট •',
  marqueeTextEn:
    'Welcome: Trusted Cricket Exchange & Gaming Platform Joya9 • Instant Deposit & Withdrawal • 12% Daily Reload Bonus & 24/7 Live Support •',
  maintenanceMode: false,
  disabledGameIds: [],
  hotOverrideIds: {},
  customGames: [],
  vouchers: [
    { code: 'JOYA9100', amount: 100, enabled: true },
    { code: 'WELCOME500', amount: 500, enabled: true },
    { code: '3XBET100', amount: 100, enabled: true },
  ],
};
