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
  name: string;
  age: number;
  phone: string;
  tier: MemberTier;
  walletBalance: number;
  yearlyFeeExpiresAt: string;
  familyContact: string;
}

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

export interface MemberTierInfo {
  id: MemberTier;
  label: LocalizedTrio;
  order: number;
}

export interface RecommendationStatusInfo {
  id: RecommendationStatus;
  label: LocalizedTrio;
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

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  open: '報名中',
  full: '已額滿',
  cancelled: '已取消',
  completed: '已結束',
};

export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  walking: '散步健走',
  reading: '讀書會',
  dining: '聚餐',
  exercise: '運動健身',
  learning: '學習進修',
  social: '聯誼交流',
  travel: '旅遊',
  other: '其他',
};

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

export const emptyTrio = (): LocalizedTrio => ({
  'zh-Hant': '',
  'zh-Hans': '',
  en: '',
});
