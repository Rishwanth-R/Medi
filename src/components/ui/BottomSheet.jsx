import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  showClose = true,
  maxHeight = '90vh',
}) {
  // Prevent body scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Bottom Sheet Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.1, bottom: 0.8 }}
            onDragEnd={(event, info) => {
              if (info.offset.y > 150 || info.velocity.y > 400) {
                onClose();
              }
            }}
            style={{ maxHeight }}
            className="relative w-full max-w-lg bg-[var(--color-card)] rounded-t-[var(--radius-sheet)] shadow-[var(--shadow-xl)] border-t border-[var(--color-border)] z-10 flex flex-col pointer-events-auto"
          >
            {/* Drag Handle Indicator */}
            <div className="w-full flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing">
              <div className="w-12 h-1.5 rounded-full bg-[var(--color-border)]" />
            </div>

            {/* Header */}
            {(title || showClose) && (
              <div className="flex items-center justify-between px-6 pb-4 pt-1 border-b border-[var(--color-border)]">
                {title ? (
                  <h3 className="text-lg font-bold text-[var(--color-text)] font-display">
                    {title}
                  </h3>
                ) : (
                  <div />
                )}
                {showClose && (
                  <button
                    onClick={onClose}
                    className="text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)] p-2 rounded-full transition-colors touch-target flex items-center justify-center"
                    aria-label="Close bottom sheet"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            {/* Scrollable Content */}
            <div className="px-6 py-6 overflow-y-auto flex-1 text-[var(--color-text)] max-h-[calc(90vh-100px)]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
