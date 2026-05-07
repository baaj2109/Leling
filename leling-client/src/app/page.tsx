'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/i18n/LocaleProvider';
import { useCatalog } from '@/lib/CatalogProvider';
import { useAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import {
  type Collection,
  type Recommendation,
  type Service,
  type WalletSummary,
} from '@/lib/types';
import { HeroBlock } from '@/components/HeroBlock';

export default function HomePage() {
  const { t, pick } = useLocale();
  const { dimensions, dimLabel, statusLabel } = useCatalog();
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);

  useEffect(() => {
    api.services().then(setServices);
    api.collections().then((c) => setCollections(c.sort((a, b) => a.order - b.order)));
  }, []);

  // Authed-only data
  useEffect(() => {
    if (!user) return;
    api.currentRecommendation().then(setRec).catch(() => {});
    api.wallet().then(setWallet).catch(() => {});
  }, [user]);

  function countFor(dim: string) {
    return services.filter((s) => s.dimension === dim).length;
  }

  return (
    <div>
      <div className="hero">
        <div className="greeting">
          {user
            ? t('home.greeting', { name: user.name })
            : t('app.slogan')}
        </div>
        <h2>{t('home.hero.title')}</h2>
        <p>{t('home.hero.subtitle')}</p>
        <div className="quick">
          <Link href="/services">🛍️ {t('nav.market')}</Link>
          <Link href="/events">🎉 {t('nav.events')}</Link>
          <Link href="/collections">✨ {t('nav.collections')}</Link>
          {user ? (
            <Link href="/orders">📋 {t('nav.orders')}</Link>
          ) : (
            <Link href="/login">👤 {t('auth.login')}</Link>
          )}
        </div>
      </div>

      {user && rec && rec.items.length > 0 && (
        <div className="section">
          <Link href="/recommendation" className="card rec-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="iconbox">✓</div>
            <div>
              <h3>{t('home.section.recommendation')}</h3>
              <div className="sub">{t('rec.subtitle', { planner: rec.plannerName })}</div>
              <div className="cta">{t('home.recommendation.cta')} →</div>
            </div>
            <span
              className={`pill ${
                rec.status === 'confirmed' ? 'pill-ok' :
                rec.status === 'completed' ? 'pill-mute' : 'pill-warn'
              }`}
            >
              {statusLabel(rec.status)}
            </span>
          </Link>
        </div>
      )}

      {collections.length > 0 && (
        <div className="section">
          <div className="row-head">
            <h2>{t('home.section.collections')}</h2>
            <Link href="/collections">{t('home.section.collections.cta')} →</Link>
          </div>
          <div className="h-scroll">
            {collections.map((c) => (
              <Link
                key={c.id}
                href={`/collections/${encodeURIComponent(c.id)}`}
                className="card col-card"
                style={{ color: 'inherit' }}
              >
                <HeroBlock emoji="✨" color={c.heroColorHex} height={120} />
                <div className="body">
                  <h3>{pick(c.title)}</h3>
                  <div className="sub">{pick(c.subtitle)}</div>
                  <div className="count" style={{ color: c.heroColorHex }}>
                    {t('collections.included', { n: c.serviceIds.length })}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="section">
        <h2 style={{ marginBottom: 14 }}>{t('home.section.dimensions')}</h2>
        <div className="dim-grid">
          {dimensions.map((d) => (
            <Link
              key={d.id}
              href={`/services?dimension=${d.id}`}
              className="dim-tile"
              style={{ color: 'inherit' }}
            >
              <div
                className="ring"
                style={{ background: `${d.tintHex}26`, color: d.tintHex }}
              >
                {d.emoji}
              </div>
              <div className="label">{dimLabel(d.id)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {countFor(d.id)}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {user && (
        <div className="section">
          <Link href="/wallet" className="wallet-teaser" style={{ color: 'inherit' }}>
            <div className="iconbox">💳</div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {t('home.wallet.balance')}
              </div>
              <div className="balance">
                NT$ {wallet?.balance ?? user.walletBalance ?? 0}
              </div>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {t('profile.expires')}
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-secondary)' }}>
                {user.yearlyFeeExpiresAt}
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
