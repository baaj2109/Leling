export type LocalizedTrio = {
  'zh-Hant': string;
  'zh-Hans': string;
  en: string;
};

export const ALL_DIMENSIONS = [
  'food',
  'housing',
  'transport',
  'travel',
  'entertainment',
  'health',
  'endoflife',
] as const;
export type Dimension = (typeof ALL_DIMENSIONS)[number];

export interface DimensionInfo {
  id: Dimension;
  label: LocalizedTrio;
  subtitle: LocalizedTrio;
  iconSystemName: string;
  emoji: string;
  tintHex: string;
  order: number;
}

export interface MemberTierInfo {
  id: MemberTier;
  label: LocalizedTrio;
  order: number;
}

export interface RecommendationStatusInfo {
  id: RecommendationStatus;
  label: LocalizedTrio;
}

export interface Service {
  id: string;
  dimension: Dimension;
  name: LocalizedTrio;
  description: LocalizedTrio;
  provider: LocalizedTrio;
  price: number;
  iconSystemName: string;
  tags?: string[];
  themeColorHex?: string;
}

export interface Collection {
  id: string;
  title: LocalizedTrio;
  subtitle: LocalizedTrio;
  serviceIds: string[];
  iconSystemName: string;
  heroColorHex: string;
  order: number;
}

export type MemberTier = 'basic' | 'silver' | 'gold';

export interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  phone: string;
  tier: MemberTier;
  walletBalance: number;
  yearlyFeeExpiresAt: string;
  familyContact: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  priceAtBooking: number;
  status: BookingStatus;
  note?: string;
  createdAt: string;
}

export const EVENT_CATEGORIES = [
  'walking',
  'reading',
  'dining',
  'exercise',
  'learning',
  'social',
  'travel',
  'other',
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type EventStatus = 'open' | 'full' | 'cancelled' | 'completed';

export interface AppEvent {
  id: string;
  hostUserId: string;
  hostName: string;
  title: string;
  description: string;
  category: EventCategory;
  startsAt: string;
  location: string;
  maxParticipants: number;
  participantIds: string[];
  status: EventStatus;
  iconSystemName: string;
  themeColorHex: string;
  createdAt: string;
}

export const EVENT_CATEGORY_DEFAULTS: Record<EventCategory, { emoji: string; hex: string }> = {
  walking: { emoji: '🚶', hex: '#81B29A' },
  reading: { emoji: '📚', hex: '#0077B6' },
  dining: { emoji: '🍽️', hex: '#E07A5F' },
  exercise: { emoji: '🏃', hex: '#D62828' },
  learning: { emoji: '🎓', hex: '#3D405B' },
  social: { emoji: '👥', hex: '#F4A261' },
  travel: { emoji: '✈️', hex: '#0077B6' },
  other: { emoji: '✨', hex: '#6A4C93' },
};

export type RecommendationStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'completed';

export interface RecommendationItem {
  id: string;
  serviceId: string;
  plannerNote: LocalizedTrio;
  selected: boolean;
}

export interface Recommendation {
  id: string;
  weekOf: string;
  plannerName: string;
  status: RecommendationStatus;
  createdAt: string;
  items: RecommendationItem[];
}

export type WalletTxType = 'topup' | 'spend' | 'refund';

export interface WalletTransaction {
  id: string;
  type: WalletTxType;
  amount: number;
  description: LocalizedTrio;
  createdAt: string;
}

export interface WalletSummary {
  balance: number;
  transactions: WalletTransaction[];
}
