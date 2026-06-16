import React from 'react';

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg font-semibold',
  xl: 'w-20 h-20 text-2xl font-bold',
};

const indicatorSizes = {
  sm: 'w-2 h-2 border',
  md: 'w-2.5 h-2.5 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4.5 h-4.5 border-2',
};

export default function Avatar({
  src,
  alt = '',
  name = '',
  size = 'md',
  isOnline = false,
  className = '',
  ...props
}) {
  const getInitials = (n) => {
    if (!n) return '';
    const parts = n.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const hasImage = !!src;
  const initials = getInitials(name || alt);

  return (
    <div className={`relative inline-block flex-shrink-0 ${className}`} {...props}>
      <div
        className={`${sizes[size] || sizes.md} rounded-full overflow-hidden flex items-center justify-center bg-[var(--color-primary-light)]/20 text-[var(--color-primary)] font-medium border border-[var(--color-border)]`}
      >
        {hasImage ? (
          <img
            src={src}
            alt={alt || name}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Hide image on error to trigger fallback initials
              e.target.style.display = 'none';
              e.target.parentElement.dataset.error = 'true';
            }}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {isOnline && (
        <span
          className={`absolute bottom-0 right-0 ${indicatorSizes[size] || indicatorSizes.md} rounded-full bg-[var(--color-success)] border-[var(--color-card)]`}
          title="Online"
        />
      )}
    </div>
  );
}
