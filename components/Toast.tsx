'use client';
import { createContext, useCallback, useContext, useState, ReactNode } from 'react';

type Toast = { id: number; kind: 'success' | 'error' | 'info'; msg: string };
const Ctx = createContext<(msg: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((msg: string, kind: Toast['kind'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, kind, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-5 sm:bottom-5 z-[120] flex flex-col items-stretch sm:items-end gap-2 pointer-events-none" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in pointer-events-auto flex items-start gap-2.5 rounded-2xl px-4 py-3 shadow-lift text-sm font-medium max-w-sm ${t.kind === 'error' ? 'bg-white text-red-700 border border-red-200' : t.kind === 'info' ? 'bg-deep text-white' : 'bg-white text-ink border border-mint'}`}>
            <span className={`mt-0.5 grid place-items-center w-5 h-5 rounded-full shrink-0 text-[11px] font-bold ${t.kind === 'error' ? 'bg-red-100 text-red-600' : 'bg-mint text-deep'}`}>{t.kind === 'error' ? '!' : '✓'}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
