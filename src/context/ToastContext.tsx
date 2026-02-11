import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

type ToastType = 'success' | 'error' | 'info' | 'loading';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    toast: (message: string, type?: ToastType) => void;
    dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback((message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        if (type !== 'loading') {
            setTimeout(() => dismiss(id), 5000);
        }
    }, [dismiss]);

    return (
        <ToastContext.Provider value={{ toast, dismiss }}>
            {children}
            <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={cn(
                            "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl glass pro-shadow animate-slide-up min-w-[300px] border-l-4",
                            t.type === 'success' && "border-l-emerald-500",
                            t.type === 'error' && "border-l-red-500",
                            t.type === 'info' && "border-l-blue-500",
                            t.type === 'loading' && "border-l-primary"
                        )}
                    >
                        <div className={cn(
                            "shrink-0",
                            t.type === 'success' && "text-emerald-500",
                            t.type === 'error' && "text-red-500",
                            t.type === 'info' && "text-blue-500"
                        )}>
                            {t.type === 'success' && <CheckCircle size={20} />}
                            {t.type === 'error' && <AlertCircle size={20} />}
                            {t.type === 'info' && <Info size={20} />}
                            {t.type === 'loading' && <Loader2 size={20} className="animate-spin" />}
                        </div>
                        <p className="text-sm font-medium text-text-main flex-1">{t.message}</p>
                        <button
                            onClick={() => dismiss(t.id)}
                            className="text-text-muted hover:text-text-main transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
};
