import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { statusClass, statusLabel } from '../core/types';
import { Icon } from './Icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
}

export function Button({ variant = 'primary', loading = false, children, disabled, className, ...rest }: ButtonProps) {
  const cls = ['btn', `btn-${variant}`, className].filter(Boolean).join(' ');
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading ? <span className={`spinner ${variant === 'primary' ? 'spinner-light' : ''}`} /> : children}
    </button>
  );
}

export function Spinner() {
  return <span className="spinner" />;
}

export function PageSpinner() {
  return (
    <div className="center" style={{ minHeight: '50vh' }}>
      <Spinner />
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${statusClass(status)}`}>{statusLabel(status)}</span>;
}

export function EmptyState({ icon, title, subtitle, children }: { icon: ReactNode; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="center">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {subtitle ? <p className="muted">{subtitle}</p> : null}
      {children}
    </div>
  );
}

/** Fotoğraf yoksa baş harfleri gösteren yuvarlak avatar. */
export function Avatar({ src, name, size = 56, className }: { src?: string; name: string; size?: number; className?: string }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toLocaleUpperCase('tr-TR'))
    .join('');
  return (
    <div className={className ? `avatar ${className}` : 'avatar'} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {src ? <img src={src} alt={name} /> : initials || <Icon name="scissors" size={size * 0.4} />}
    </div>
  );
}
