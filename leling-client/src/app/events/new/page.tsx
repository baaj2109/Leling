'use client';
import { useLocale } from '@/i18n/LocaleProvider';
import { RequireAuth } from '@/lib/AuthProvider';
import { EventForm } from '@/components/EventForm';

export default function NewEventPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { t } = useLocale();
  return (
    <div>
      <div className="page-head">
        <h1>{t('events.create')}</h1>
      </div>
      <EventForm redirectTo="/events" />
    </div>
  );
}
