'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useLocale } from '@/i18n/LocaleProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { api } from '@/lib/api';
import { type AppEvent } from '@/lib/types';
import { EventForm } from '@/components/EventForm';

export default function EditEventPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { t } = useLocale();
  const [evt, setEvt] = useState<AppEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.event(id).then(setEvt).catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <div className="empty">{error}</div>;
  if (!evt) return <div className="empty">{t('common.loading')}</div>;

  return (
    <div>
      <div className="page-head">
        <h1>{t('events.edit')}</h1>
      </div>
      <EventForm initial={evt} redirectTo={`/events/${encodeURIComponent(id)}`} />
    </div>
  );
}
