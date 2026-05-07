import type {
  AppEvent,
  Collection,
  DimensionInfo,
  MemberTierInfo,
  Recommendation,
  RecommendationItem,
  RecommendationStatus,
  RecommendationStatusInfo,
  Service,
  User,
} from './types';

const BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api';

async function req<T>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  let body: BodyInit | undefined = init?.body ?? undefined;
  if (init?.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(init.json);
  }
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    body,
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Services
  listServices: (dimension?: string) =>
    req<Service[]>(
      `/services${dimension ? `?dimension=${dimension}` : ''}`,
    ),
  getService: (id: string) => req<Service>(`/services/${id}`),
  createService: (svc: Partial<Service>) =>
    req<Service>(`/services`, { method: 'POST', json: svc }),
  updateService: (id: string, patch: Partial<Service>) =>
    req<Service>(`/services/${id}`, { method: 'PATCH', json: patch }),
  deleteService: (id: string) =>
    req<{ deleted: string }>(`/services/${id}`, { method: 'DELETE' }),

  // Users
  listUsers: () => req<User[]>(`/users`),
  getUser: (id: string) => req<User>(`/users/${id}`),
  updateUser: (id: string, patch: Partial<User>) =>
    req<User>(`/users/${id}`, { method: 'PATCH', json: patch }),

  // Recommendations
  listRecommendations: () => req<Recommendation[]>(`/recommendations`),
  getRecommendation: (id: string) =>
    req<Recommendation>(`/recommendations/${id}`),
  createRecommendation: (rec: Partial<Recommendation>) =>
    req<Recommendation>(`/recommendations`, { method: 'POST', json: rec }),
  updateRecommendation: (
    id: string,
    patch: { weekOf?: string; plannerName?: string; status?: RecommendationStatus },
  ) =>
    req<Recommendation>(`/recommendations/${id}`, { method: 'PATCH', json: patch }),
  deleteRecommendation: (id: string) =>
    req<{ deleted: string }>(`/recommendations/${id}`, { method: 'DELETE' }),
  addRecommendationItem: (
    id: string,
    item: Omit<RecommendationItem, 'id'> & { id?: string },
  ) => req<Recommendation>(`/recommendations/${id}/items`, { method: 'POST', json: item }),
  toggleRecommendationItem: (id: string, itemId: string, selected: boolean) =>
    req<Recommendation>(`/recommendations/${id}/items/${itemId}`, {
      method: 'PATCH',
      json: { selected },
    }),
  removeRecommendationItem: (id: string, itemId: string) =>
    req<Recommendation>(`/recommendations/${id}/items/${itemId}`, {
      method: 'DELETE',
    }),

  // Collections
  listCollections: () => req<Collection[]>(`/collections`),
  getCollection: (id: string) => req<Collection>(`/collections/${id}`),
  createCollection: (c: Partial<Collection>) =>
    req<Collection>(`/collections`, { method: 'POST', json: c }),
  updateCollection: (id: string, patch: Partial<Collection>) =>
    req<Collection>(`/collections/${id}`, { method: 'PATCH', json: patch }),
  deleteCollection: (id: string) =>
    req<{ deleted: string }>(`/collections/${id}`, { method: 'DELETE' }),

  // Events (admin force-manage)
  listEvents: () => req<AppEvent[]>(`/events`),
  getEvent: (id: string) => req<AppEvent>(`/events/${id}`),
  adminUpdateEvent: (id: string, patch: Partial<AppEvent>) =>
    req<AppEvent>(`/events/admin/${id}`, { method: 'PATCH', json: patch }),
  adminDeleteEvent: (id: string) =>
    req<{ deleted: string; by: string }>(`/events/admin/${id}`, { method: 'DELETE' }),

  // Catalog (editable enum-like definitions)
  listDimensions: () => req<DimensionInfo[]>(`/catalog/dimensions`),
  updateDimension: (id: string, patch: Partial<DimensionInfo>) =>
    req<DimensionInfo>(`/catalog/dimensions/${id}`, { method: 'PATCH', json: patch }),
  listTiers: () => req<MemberTierInfo[]>(`/catalog/tiers`),
  updateTier: (id: string, patch: Partial<MemberTierInfo>) =>
    req<MemberTierInfo>(`/catalog/tiers/${id}`, { method: 'PATCH', json: patch }),
  listStatuses: () => req<RecommendationStatusInfo[]>(`/catalog/statuses`),
  updateStatus: (id: string, patch: Partial<RecommendationStatusInfo>) =>
    req<RecommendationStatusInfo>(`/catalog/statuses/${id}`, {
      method: 'PATCH',
      json: patch,
    }),
};
