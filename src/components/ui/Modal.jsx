'use client';

import { createContext, useContext, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

const ModalContext = createContext({ onClose: () => {} });

export function Modal({ isOpen, onClose, className, children }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ModalContext.Provider value={{ onClose }}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Modal Dialog Card */}
        <div
          role="dialog"
          aria-modal="true"
          className={cn(
            'relative w-full max-w-lg rounded-xl border border-dark-700 bg-dark-900 shadow-2xl z-10 overflow-hidden text-gray-100 animate-slide-up',
            className
          )}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
}

Modal.Header = function ModalHeader({ className, children }) {
  const { onClose } = useContext(ModalContext);
  return (
    <div className={cn('flex items-center justify-between p-6 border-b border-dark-750', className)}>
      <div>{children}</div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1.5 text-gray-400 hover:text-white hover:bg-dark-800 transition-colors focus-ring"
        aria-label="Tutup modal"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
};

Modal.Title = function ModalTitle({ className, children }) {
  return (
    <h3 className={cn('text-lg font-bold text-white tracking-tight', className)}>
      {children}
    </h3>
  );
};

Modal.Description = function ModalDescription({ className, children }) {
  return (
    <p className={cn('text-sm text-gray-400 mt-0.5', className)}>
      {children}
    </p>
  );
};

Modal.Body = function ModalBody({ className, children }) {
  return <div className={cn('p-6 space-y-4 max-h-[70vh] overflow-y-auto', className)}>{children}</div>;
};

Modal.Footer = function ModalFooter({ className, children }) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 p-6 pt-4 border-t border-dark-750 bg-dark-950/40',
        className
      )}
    >
      {children}
    </div>
  );
};
