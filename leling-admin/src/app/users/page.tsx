'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useCatalog } from '@/lib/CatalogProvider';
import { type User } from '@/lib/types';

export default function UsersPage() {
  const { tierLabel } = useCatalog();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listUsers()
      .then(setUsers)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2>會員管理</h2>
      {error && <div className="error">{error}</div>}
      {loading ? (
        <div className="empty">載入中…</div>
      ) : users.length === 0 ? (
        <div className="empty">尚無會員</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>姓名</th>
              <th>年齡</th>
              <th>會員等級</th>
              <th>聯絡電話</th>
              <th>家屬</th>
              <th style={{ textAlign: 'right' }}>錢包餘額</th>
              <th>到期日</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><code>{u.id}</code></td>
                <td>{u.name}</td>
                <td>{u.age}</td>
                <td><span className="tag">{tierLabel(u.tier)}</span></td>
                <td>{u.phone}</td>
                <td>{u.familyContact}</td>
                <td style={{ textAlign: 'right' }}>NT$ {u.walletBalance}</td>
                <td>{u.yearlyFeeExpiresAt}</td>
                <td>
                  <Link className="btn small" href={`/users/${u.id}`}>編輯</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
