import { motion } from 'framer-motion';

export default function Card({
  children,
  hoverable = false,
  glow = false,
  glowColor = 'primary',
  className = '',
  padding = 'md',
  onClick,
  ...props
}) {
  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const glowClasses = {
    primary: 'hover:shadow-glow-primary',
    coral: 'hover:shadow-glow-coral',
    teal: 'hover:shadow-glow-teal',
  };

  return (
    <motion.div
      whileHover={hoverable ? { y: -2, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
      className={`
        bg-[var(--color-card)] rounded-card shadow-sm border border-[var(--color-border)]
        transition-all duration-200
        ${paddings[padding] || paddings.md}
        ${hoverable ? 'cursor-pointer hover:shadow-md' : ''}
        ${glow ? glowClasses[glowColor] || '' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
}
