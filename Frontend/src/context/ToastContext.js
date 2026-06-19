"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success", duration = 4000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    if (type !== "loading") {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }

    return id; // Return ID so we can clear loading toasts manually
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast, toasts }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className={`p-4 rounded-2xl border text-sm font-semibold shadow-2xl cursor-pointer flex items-center gap-3 transition-all duration-300 animate-slide-in hover:scale-102 select-none ${
              toast.type === "success"
                ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-400 backdrop-blur-md"
                : toast.type === "error"
                ? "bg-rose-950/80 border-rose-500/30 text-rose-400 backdrop-blur-md"
                : toast.type === "loading"
                ? "bg-cyan-950/80 border-cyan-500/30 text-cyan-400 backdrop-blur-md animate-pulse"
                : "bg-slate-900/90 border-slate-700 text-slate-200 backdrop-blur-md"
            }`}
          >
            <div className="flex-shrink-0">
              {toast.type === "success" && (
                <span className="text-emerald-400 text-lg">✓</span>
              )}
              {toast.type === "error" && (
                <span className="text-rose-400 text-lg">✕</span>
              )}
              {toast.type === "loading" && (
                <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
              )}
              {toast.type === "info" && (
                <span className="text-cyan-400 text-lg">ℹ</span>
              )}
            </div>
            <div className="flex-grow">{toast.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
