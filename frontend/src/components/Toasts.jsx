import React, { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismiss = useCallback((id) => setToasts((all) => all.filter((t) => t.id !== id)), []);

    const show = useCallback((message, { error = false, link } = {}) => {
        const id = nextId++;
        setToasts((all) => [...all, { id, message, error, link }]);
        // Errors and links stay until dismissed, so they can be read and used
        if (!error && !link) setTimeout(() => dismiss(id), 4000);
    }, [dismiss]);

    return (
        <ToastContext.Provider value={show}>
            {children}
            <div className="toasts" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={t.error ? "toast error" : "toast"}>
                        <span>
                            {t.message}{" "}
                            {t.link && <a href={t.link} target="_blank" rel="noreferrer">Open</a>}
                        </span>
                        <button className="quiet" onClick={() => dismiss(t.id)}>Dismiss</button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
