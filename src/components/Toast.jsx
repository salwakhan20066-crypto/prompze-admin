import { createContext, useContext, useState, useCallback } from 'react';

const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div style={s.wrap}>
        {toasts.map((t) => (
          <div key={t.id} style={{ ...s.toast, ...(t.type === 'error' ? s.error : s.success) }}>
            <span style={s.icon}>{t.type === 'error' ? '✕' : '✓'}</span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

const s = {
  wrap: { position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 9999 },
  toast: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', borderRadius: 12, fontSize: 14, fontWeight: 600, boxShadow: '0 8px 24px rgba(0,0,0,0.15)', minWidth: 240, animation: 'slideIn 0.2s ease' },
  success: { backgroundColor: '#11D67B1a', color: '#11D67B', border: '1px solid #11D67B44' },
  error: { backgroundColor: '#FF6B6B1a', color: '#FF6B6B', border: '1px solid #FF6B6B44' },
  icon: { fontWeight: 900, fontSize: 12 },
};