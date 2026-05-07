export type LocalizedString = {
  'zh-Hant': string;
  'zh-Hans': string;
  en: string;
};

export type Dimension =
  | 'food'
  | 'housing'
  | 'transport'
  | 'travel'
  | 'entertainment'
  | 'health'
  | 'endoflife';

export const ALL_DIMENSIONS: Dimension[] = [
  'food',
  'housing',
  'transport',
  'travel',
  'entertainment',
  'health',
  'endoflife',
];

export interface Service {
  id: string;
  dimension: Dimension;
  name: LocalizedString;
  description: LocalizedString;
  provider: LocalizedString;
  price: number;
  iconSystemName: string;
  tags?: string[];
  themeColorHex?: string;
}

export interface Collection {
  id: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  serviceIds: string[];
  iconSystemName: string;
  /** Hex color for the hero/banner background. */
  heroColorHex: string;
  /** Display order, lower = earlier on home strip. */
  order: number;
}

/** Editable definition of one of the seven life dimensions. */
export interface DimensionInfo {
  id: Dimension;
  label: LocalizedString;
  subtitle: LocalizedString;
  iconSystemName: string; // SF Symbol for iOS
  emoji: string;          // Used by web client
  tintHex: string;
  order: number;
}

export interface MemberTierInfo {
  id: MemberTier;
  label: LocalizedString;
  order: number;
}

export interface RecommendationStatusInfo {
  id: RecommendationStatus;
  label: LocalizedString;
}

export type MemberTier = 'basic' | 'silver' | 'gold';

export interface User {
  id: string;
  email: string;
  /** bcrypt hash; never returned by API. */
  passwordHash?: string;
  name: string;
  age: number;
  phone: string;
  tier: MemberTier;
  walletBalance: number;
  yearlyFeeExpiresAt: string;
  familyContact: string;
}

/** Public-facing user shape (no password hash). */
export type PublicUser = Omit<User, 'passwordHash'>;

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  serviceId: string;
  /** Snapshot of price at booking time so later catalog edits don't change history. */
  priceAtBooking: number;
  status: BookingStatus;
  note?: string;
  createdAt: string;
}

export type EventCategory =
  | 'walking'
  | 'reading'
  | 'dining'
  | 'exercise'
  | 'learning'
  | 'social'
  | 'travel'
  | 'other';

export type EventStatus = 'open' | 'full' | 'cancelled' | 'completed';

export interface Event {
  id: string;
  hostUserId: string;
  /** Snapshotted at create time so display doesn't break after rename/delete. */
  hostName: string;
  title: string;
  description: string;
  category: EventCategory;
  /** ISO8601 datetime when the event starts. */
  startsAt: string;
  /** Free-text venue / meeting point. */
  location: string;
  /** 0 = unlimited. */
  maxParticipants: number;
  participantIds: string[];
  status: EventStatus;
  iconSystemName: string;
  themeColorHex: string;
  createdAt: string;
}

export interface RecommendationItem {
  id: string;
  serviceId: string;
  plannerNote: LocalizedString;
  selected: boolean;
}

export type RecommendationStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'completed';

export interface Recommendation {
  id: string;
  weekOf: string;
  plannerName: string;
  status: RecommendationStatus;
  items: RecommendationItem[];
  createdAt: string;
}

export type WalletTxType = 'topup' | 'spend' | 'refund';

export interface WalletTransaction {
  id: string;
  type: WalletTxType;
  amount: number;
  description: LocalizedString;
  createdAt: string;
}
