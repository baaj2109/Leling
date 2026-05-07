'use client';
import type { LocalizedTrio } from '@/lib/types';

type Props = {
  label: string;
  value: LocalizedTrio;
  onChange: (next: LocalizedTrio) => void;
  multiline?: boolean;
};

export function LocalizedTrioInput({ label, value, onChange, multiline }: Props) {
  const Field = multiline ? 'textarea' : 'input';
  return (
    <label className="field">
      <span>{label}</span>
      <div className="trio">
        <div>
          <label className="muted">繁體中文</label>
          <Field
            value={value['zh-Hant']}
            onChange={(e: any) =>
              onChange({ ...value, 'zh-Hant': e.target.value })
            }
          />
        </div>
        <div>
          <label className="muted">简体中文</label>
          <Field
            value={value['zh-Hans']}
            onChange={(e: any) =>
              onChange({ ...value, 'zh-Hans': e.target.value })
            }
          />
        </div>
        <div>
          <label className="muted">English</label>
          <Field
            value={value.en}
            onChange={(e: any) =>
              onChange({ ...value, en: e.target.value })
            }
          />
        </div>
      </div>
    </label>
  );
}
