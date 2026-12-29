import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}

/** Large, scannable button. Always has a visible text label (never icon-only). */
export function BigButton({ icon, variant = 'primary', children, className = '', ...rest }: Props) {
  return (
    <button type="button" data-scan className={`big-btn big-btn--${variant} ${className}`} {...rest}>
      {icon && (
        <span className="big-btn__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="big-btn__label">{children}</span>
    </button>
  );
}
