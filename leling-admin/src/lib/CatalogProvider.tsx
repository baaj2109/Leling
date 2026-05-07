'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
import type {
  Dimension,
  DimensionInfo,
  MemberTier,
  MemberTierInfo,
  RecommendationStatus,
  RecommendationStatusInfo,
} from './types';

type Ctx = {
  dimensions: DimensionInfo[];
  tiers: MemberTierInfo[];
  statuses: RecommendationStatusInfo[];
  reload: () => Promise<void>;
  // Lookups (always return something — falls back to id when catalog not loaded)
  dimension: (id: Dimension) => DimensionInfo | undefined;
  dimLabel: (id: Dimension) => string;
  tierLabel: (id: MemberTier) => string;
  statusLabel: (id: RecommendationStatus) => string;
};

const CatalogCtx = createContext<Ctx | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [dimensions, setDimensions] = useState<DimensionInfo[]>([]);
  const [tiers, setTiers] = useState<MemberTierInfo[]>([]);
  const [statuses, setStatuses] = useState<RecommendationStatusInfo[]>([]);

  async function reload() {
    const [d, t, s] = await Promise.all([
      api.listDimensions(),
      api.listTiers(),
      api.listStatuses(),
    ]);
    setDimensions(d);
    setTiers(t);
    setStatuses(s);
  }

  useEffect(() => {
    reload().catch(() => {});
  }, []);

  const dimension = (id: Dimension) => dimensions.find((d) => d.id === id);
  const dimLabel = (id: Dimension) => dimension(id)?.label['zh-Hant'] ?? id;
  const tierLabel = (id: MemberTier) =>
    tiers.find((t) => t.id === id)?.label['zh-Hant'] ?? id;
  const statusLabel = (id: RecommendationStatus) =>
    statuses.find((s) => s.id === id)?.label['zh-Hant'] ?? id;

  return (
    <CatalogCtx.Provider
      value={{ dimensions, tiers, statuses, reload, dimension, dimLabel, tierLabel, statusLabel }}
    >
      {children}
    </CatalogCtx.Provider>
  );
}

export function useCatalog(): Ctx {
  const v = useContext(CatalogCtx);
  if (!v) throw new Error('useCatalog must be inside CatalogProvider');
  return v;
}
