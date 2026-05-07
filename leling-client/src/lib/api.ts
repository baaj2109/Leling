import type {
  AppEvent,
  Booking,
  Collection,
  DimensionInfo,
  EventCategory,
  EventStatus,
  MemberTierInfo,
  Recommendation,
  RecommendationStatusInfo,
  Service,
  User,
  WalletSummary,
  WalletTransaction,
} from './types';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api';
const TOKEN_KEY = 'leling_token';

export const tokenStore = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  set(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function req<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  let body: BodyInit | undefined = init?.body ?? undefined;
  if (init?.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(init.json);
  }
  const tok = tokenStore.get();
  if (tok) headers['Authorization'] = `Bearer ${tok}`;

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    body,
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new APIError(res.status, text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    req<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      json: { email, password },
    }),
  signup: (input: {
    email: string;
    password: string;
    name: string;
    age?: number;
    phone?: string;
    familyContact?: string;
  }) =>
    req<{ user: User; token: string }>('/auth/signup', {
      method: 'POST',
      json: input,
    }),
  authMe: () => req<User>('/auth/me'),

  // Profile
  me: () => req<User>('/users/me'),
  updateMe: (patch: Partial<User>) =>
    req<User>('/users/me', { method: 'PATCH', json: patch }),

  // Catalog of services / collections
  services: (dimension?: string) =>
    req<Service[]>(`/services${dimension ? `?dimension=${dimension}` : ''}`),
  service: (id: string) => req<Service>(`/services/${id}`),
  collections: () => req<Collection[]>('/collections'),
  collection: (id: string) => req<Collection>(`/collections/${id}`),

  // Recommendations
  currentRecommendation: () => req<Recommendation>('/recommendations/current'),
  toggleRecommendationItem: (itemId: string, selected: boolean) =>
    req<Recommendation>(`/recommendations/items/${itemId}`, {
      method: 'PATCH',
      json: { selected },
    }),
  confirmRecommendation: () =>
    req<Recommendation>('/recommendations/confirm', { method: 'POST', json: {} }),

  // Wallet
  wallet: () => req<WalletSummary>('/wallet'),
  topup: (amount: number, source: 'self' | 'family') =>
    req<WalletTransaction>('/wallet/topup', {
      method: 'POST',
      json: { amount, source },
    }),

  // Bookings
  bookings: () => req<Booking[]>('/bookings'),
  booking: (id: string) => req<Booking>(`/bookings/${id}`),
  createBooking: (serviceId: string, note?: string) =>
    req<Booking>('/bookings', { method: 'POST', json: { serviceId, note } }),
  cancelBooking: (id: string) =>
    req<Booking>(`/bookings/${id}/cancel`, { method: 'POST', json: {} }),

  // Events
  events: () => req<AppEvent[]>('/events'),
  event: (id: string) => req<AppEvent>(`/events/${id}`),
  createEvent: (input: {
    title: string;
    description: string;
    category: EventCategory;
    startsAt: string;
    location: string;
    maxParticipants?: number;
  }) => req<AppEvent>('/events', { method: 'POST', json: input }),
  updateEvent: (id: string, patch: Partial<AppEvent>) =>
    req<AppEvent>(`/events/${id}`, { method: 'PATCH', json: patch }),
  deleteEvent: (id: string) =>
    req<{ deleted: string }>(`/events/${id}`, { method: 'DELETE' }),
  joinEvent: (id: string) =>
    req<AppEvent>(`/events/${id}/join`, { method: 'POST', json: {} }),
  leaveEvent: (id: string) =>
    req<AppEvent>(`/events/${id}/leave`, { method: 'POST', json: {} }),
  setEventStatus: (id: string, status: EventStatus) =>
    req<AppEvent>(`/events/${id}`, { method: 'PATCH', json: { status } }),

  // Catalog
  catalogDimensions: () => req<DimensionInfo[]>('/catalog/dimensions'),
  catalogTiers: () => req<MemberTierInfo[]>('/catalog/tiers'),
  catalogStatuses: () => req<RecommendationStatusInfo[]>('/catalog/statuses'),
};
