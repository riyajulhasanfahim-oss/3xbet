export type Language = 'bn' | 'en';

export type CategoryId =
  | 'hot'
  | 'cricket'
  | 'casino'
  | 'slot'
  | 'table'
  | 'sports'
  | 'fishing'
  | 'crash';

export type DrawerNavId =
  | 'home'
  | CategoryId
  | 'promotions'
  | 'referral';

export type GameModeType = 'crash' | 'cricket' | 'wheel' | 'slot' | 'table';

export interface GameItem {
  id: string;
  title: string;
  provider: string;
  categories: CategoryId[];
  isHot?: boolean;
  image?: string;
  accentFrom: string;
  accentTo: string;
  mode: GameModeType;
  badgeText?: string;
  subtitleBn: string;
  subtitleEn: string;
}

export interface BannerSlide {
  id: string;
  image: string;
  kickerBn: string;
  kickerEn: string;
  titleBn: string;
  titleEn: string;
  rolloverBn: string;
  rolloverEn: string;
  formulaBn: string;
  formulaEn: string;
  ctaBn: string;
  ctaEn: string;
  highlightNum: string;
  highlightLabelBn: string;
  highlightLabelEn: string;
  targetAction: 'deposit' | 'cricket' | 'crash';
}

export interface PromoOffer {
  id: string;
  titleBn: string;
  titleEn: string;
  rate: string;
  descBn: string;
  descEn: string;
  turnoverBn: string;
  turnoverEn: string;
}

export interface UserSession {
  username: string;
  phone: string;
  balance: number;
  bonusClaimed: number;
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw';
  channel: 'bKash' | 'Nagad' | 'Rocket' | 'Upay';
  amount: number;
  bonus: number;
  trxId: string;
  createdAt: string;
}
