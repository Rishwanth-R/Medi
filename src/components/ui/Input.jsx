import { forwardRef, useState } from 'react';
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

const Input = forwardRef(({
  label,
  type = 'text',
  error,
  success,
  leftIcon,
  rightIcon,
  helperText,
  className = '',
  id,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${inputId}-error`;
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-caption font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`
            w-full px-4 py-3 rounded-card text-body
            bg-[var(--color-surface)] border-2 
            font-body text-[var(--color-text)]
            placeholder:text-[var(--color-muted)]
            transition-all duration-200
            focus:outline-none focus:ring-0
            ${leftIcon ? 'pl-10' : ''}
            ${isPassword || rightIcon || success ? 'pr-10' : ''}
            ${error
              ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] bg-[var(--color-danger-light)]'
              : success
                ? 'border-[var(--color-success)] focus:border-[var(--color-success)]'
                : 'border-[var(--color-border)] focus:border-[var(--color-primary)] hover:border-[var(--color-muted)]'
            }
          `}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-text)] transition-colors p-1"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        {success && !isPassword && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-success)]">
            <Check size={18} />
          </span>
        )}
        {rightIcon && !isPassword && !success && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]">
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-caption text-[var(--color-danger)]" role="alert">
          <AlertCircle size={14} />
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-caption text-[var(--color-muted)]">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
