import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from 'lucide-react';

export function Toggle({ label, hint, checked, onChange }: { label: ReactNode; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" data-scan aria-checked={checked} className="toggle" onClick={() => onChange(!checked)}>
      <span className="toggle__body">
        <span className="field__label">{label}</span>
        {hint && <span className="field__hint">{hint}</span>}
      </span>
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
    </button>
  );
}

export function Segmented<T extends string | number>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: ReactNode;
  hint?: ReactNode;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="field">
      <legend className="field__label">{label}</legend>
      {hint && <span className="field__hint">{hint}</span>}
      <div className="segmented">
        {options.map((o) => (
          <button key={String(o.value)} type="button" data-scan aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const BANNER_ICON = { info: Info, warning: AlertTriangle, danger: OctagonAlert, success: CheckCircle2 };

export function Banner({ tone = 'info', title, children, role }: { tone?: keyof typeof BANNER_ICON; title?: ReactNode; children?: ReactNode; role?: 'alert' | 'status' | 'note' }) {
  const Icon = BANNER_ICON[tone];
  return (
    <div className={`banner banner--${tone}`} role={role}>
      <Icon aria-hidden="true" />
      <div className="banner__body">
        {title && <strong>{title}</strong>}
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="empty">
      {icon}
      <div>{children}</div>
    </div>
  );
}
