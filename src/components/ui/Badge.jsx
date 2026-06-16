import React from 'react';

const variants = {
  success: 'bg-[var(--color-success-light)] text-[var(--color-success)] border border-[var(--color-success)]/10',
  warning: 'bg-[var(--color-warning-light)] text-[var(--color-warning)] border border-[var(--color-warning)]/10',
  danger: 'bg-[var(--color-danger-light)] text-[var(--color-danger)] border border-[var(--color-danger)]/10',
  info: 'bg-[var(--color-primary-light)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/10',
  neutral: 'bg-[var(--color-muted)]/10 text-[var(--color-text-secondary)] border border-[var(--color-border)]',
};

const sizes = {
  sm: 'px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-md',
  md: 'px-2.5 py-1 text-xs font-semibold rounded-full',
};

export default function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  ...props
}) {
  const badgeClass = `${variants[variant] || variants.neutral} ${sizes[size] || sizes.md} inline-flex items-center justify-center font-medium ${className}`;

  return (
    <span className={badgeClass} {...props}>
      {children}
    </span>
  );
}
