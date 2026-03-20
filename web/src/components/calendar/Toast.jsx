import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { colors } from '../../theme';

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const bgMap = {
    info: colors.accentLight,
    success: colors.successLight,
    error: colors.dangerLight,
    swap: '#F3E8FF',
  };

  const textMap = {
    info: colors.accent,
    success: colors.success,
    error: colors.danger,
    swap: '#7C3AED',
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div
          key={toast.id}
          style={{
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            background: bgMap[toast.type] || bgMap.info,
            color: textMap[toast.type] || textMap.info,
            padding: '10px 24px',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            zIndex: 9999,
            animation: 'toastIn 0.25s ease-out',
          }}
        >
          {toast.message}
          <style>{`
            @keyframes toastIn {
              from { opacity: 0; transform: translateX(-50%) translateY(16px); }
              to   { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
          `}</style>
        </div>
      )}
    </ToastContext.Provider>
  );
}
