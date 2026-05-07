'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Service } from '@/lib/types';
import { ServiceForm } from '@/components/ServiceForm';

export default function EditServicePage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const [svc, setSvc] = useState<Service | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getService(id)
      .then(setSvc)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!svc) return <div className="empty">載入中…</div>;

  return (
    <div>
      <h2>編輯服務</h2>
      <ServiceForm initial={svc} />
    </div>
  );
}
