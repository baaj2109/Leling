'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Collection } from '@/lib/types';
import { CollectionForm } from '@/components/CollectionForm';

export default function EditCollectionPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const [c, setC] = useState<Collection | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getCollection(id)
      .then(setC)
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!c) return <div className="empty">載入中…</div>;

  return (
    <div>
      <h2>編輯特集</h2>
      <CollectionForm initial={c} />
    </div>
  );
}
