'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { useLocale } from '@/i18n/LocaleProvider';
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
  dim: (id: Dimension) => DimensionInfo | undefined;
  dimLabel: (id: Dimension) => string;
  dimSubtitle: (id: Dimension) => string;
  dimTint: (id: Dimension) => string;
  dimEmoji: (id: Dimension) => string;
  tierLabel: (id: MemberTier) => string;
  statusLabel: (id: RecommendationStatus) => string;
};

const CatalogCtx = createContext<Ctx | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const { pick } = useLocale();
  const [dimensions, setDimensions] = useState<DimensionInfo[]>([]);
  const [tiers, setTiers] = useState<MemberTierInfo[]>([]);
  const [statuses, setStatuses] = useState<RecommendationStatusInfo[]>([]);

  useEffect(() => {
    Promise.all([api.catalogDimensions(), api.catalogTiers(), api.catalogStatuses()])
      .then(([d, t, s]) => {
        setDimensions(d);
        setTiers(t);
        setStatuses(s);
      })
      .catch(() => {});
  }, []);

  const dim = (id: Dimension) => dimensions.find((d) => d.id === id);
  const dimLabel = (id: Dimension) => {
    const x = dim(id);
    return x ? pick(x.label) : id;
  };
  const dimSubtitle = (id: Dimension) => {
    const x = dim(id);
    return x ? pick(x.subtitle) : '';
  };
  const dimTint = (id: Dimension) => dim(id)?.tintHex ?? '#888888';
  const dimEmoji = (id: Dimension) => dim(id)?.emoji ?? '•';
  const tierLabel = (id: MemberTier) => {
    const x = tiers.find((t) => t.id === id);
    return x ? pick(x.label) : id;
  };
  const statusLabel = (id: RecommendationStatus) => {
    const x = statuses.find((s) => s.id === id);
    return x ? pick(x.label) : id;
  };

  return (
    <CatalogCtx.Provider
      value={{
        dimensions,
        tiers,
        statuses,
        dim,
        dimLabel,
        dimSubtitle,
        dimTint,
        dimEmoji,
        tierLabel,
        statusLabel,
      }}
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
