'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import type { WalletSummary } from '@/lib/types';

const PRESETS = [500, 1000, 2000, 5000];

export default function WalletPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t, pick, locale } = useLocale();
  const [w, setW] = useState<WalletSummary | null>(null);
  const [showSheet, setShowSheet] = useState(false);
  const [amount, setAmount] = useState(1000);
  const [source, setSource] = useState<'self' | 'family'>('self');

  async function load() {
    setW(await api.wallet());
  }
  useEffect(() => {
    load();
  }, []);

  async function topup() {
    try {
      await api.topup(amount, source);
      await load();
      setShowSheet(false);
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function fmtDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' })
      + ' ' + d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="wallet-card-large">
        <div className="label">{t('wallet.balance')}</div>
        <div className="amt">NT$ {w?.balance ?? 0}</div>
        <button
          type="button"
          onClick={() => setShowSheet(true)}
          style={{
            background: 'rgba(255,255,255,0.25)',
            color: '#fff', border: 0, padding: '9px 18px',
            borderRadius: 99, fontWeight: 700, fontSize: 14, cursor: 'pointer',
          }}
        >
          + {t('wallet.topup')}
        </button>
      </div>

      <div className="section" style={{ marginTop: 22 }}>
        <h2>{t('wallet.transactions')}</h2>
        {(w?.transactions ?? []).map((tx) => {
          const up = tx.amount > 0;
          return (
            <div key={tx.id} className="tx-row">
              <div
                className="iconbox"
                style={{
                  background: up ? 'rgba(5,150,105,0.16)' : 'rgba(185,28,28,0.16)',
                  color: up ? '#047857' : '#b91c1c',
                }}
              >
                {up ? '↓' : '↑'}
              </div>
              <div style={{ flex: 1 }}>
                <div className="desc">{pick(tx.description)}</div>
                <div className="when">{fmtDate(tx.createdAt)}</div>
              </div>
              <div className={`amount ${up ? 'up' : 'down'}`}>
                {up ? '+' : ''}{tx.amount}
              </div>
            </div>
          );
        })}
      </div>

      {showSheet && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 50,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          }}
          onClick={() => setShowSheet(false)}
        >
          <div
            style={{
              background: '#fff', borderRadius: '20px 20px 0 0',
              padding: 22, width: '100%', maxWidth: 720,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 14px', fontSize: 18, fontWeight: 800 }}>
              {t('wallet.topup')}
            </h3>
            <div style={{ fontSize: 28, fontWeight: 900, marginBottom: 14, color: 'var(--navy)' }}>
              NT$ {amount}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 14 }}>
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmount(p)}
                  style={{
                    padding: '10px', borderRadius: 10,
                    border: '1px solid var(--border)', cursor: 'pointer',
                    background: amount === p ? 'var(--brand)' : '#fff',
                    color: amount === p ? '#fff' : 'var(--text-primary)',
                    fontWeight: 700,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {(['self', 'family'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSource(s)}
                  style={{
                    padding: '10px', borderRadius: 10,
                    border: '1px solid var(--border)', cursor: 'pointer',
                    background: source === s ? 'var(--navy)' : '#fff',
                    color: source === s ? '#fff' : 'var(--text-primary)',
                    fontWeight: 700,
                  }}
                >
                  {t(`wallet.topup.${s}`)}
                </button>
              ))}
            </div>
            <button type="button" className="btn-primary" onClick={topup}>
              {t('wallet.topup.confirm')}
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => setShowSheet(false)}
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
