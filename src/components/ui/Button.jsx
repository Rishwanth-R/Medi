import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white shadow-sm hover:shadow-md',
  secondary: 'bg-[var(--color-secondary)] hover:opacity-90 text-white shadow-sm',
  ghost: 'bg-transparent hover:bg-[var(--color-border)] text-[var(--color-text)]',
  outline: 'bg-transparent border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white',
  danger: 'bg-[var(--color-danger)] hover:opacity-90 text-white shadow-sm',
  emergency: 'bg-gradient-to-br from-[#E74C3C] to-[#C0392B] text-white shadow-lg animate-pulse-glow',
  accent: 'bg-[var(--color-accent)] hover:opacity-90 text-white shadow-sm',
};

const sizes = {
  sm: 'px-3 py-1.5 text-caption rounded-md min-h-[32px]',
  md: 'px-4 py-2.5 text-body rounded-card min-h-[40px]',
  lg: 'px-6 py-3 text-body-lg rounded-card min-h-[48px]',
  xl: 'px-8 py-4 text-body-lg rounded-card min-h-[56px] font-bold',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        transition-all duration-200 cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        focus-visible:outline-3 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </motion.button>
  );
}
