import React from 'react';

export default function SkeletonLoader({
  variant = 'text',
  className = '',
  count = 1,
  ...props
}) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full w-12 h-12';
      case 'card':
        return 'rounded-[var(--radius-card)] w-full h-32';
      case 'chart':
        return 'rounded-[var(--radius-card)] w-full h-64';
      case 'text':
      default:
        return 'rounded-md w-full h-4';
    }
  };

  const items = Array.from({ length: count });

  return (
    <>
      {items.map((_, index) => (
        <div
          key={index}
          className={`shimmer bg-[var(--color-border)] ${getVariantClasses()} ${className} ${index > 0 ? 'mt-2' : ''}`}
          {...props}
        />
      ))}
    </>
  );
}
