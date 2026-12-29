import React, { useEffect, useId, useRef, useState } from "react";

/** Mount it to open it. Escape and Cancel call onClose. */
export function Dialog({ title, onClose, children }) {
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog.open) dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
        >
            <h2 id={titleId}>{title}</h2>
            {children}
        </dialog>
    );
}

/** Runs an async action with a busy flag, and shows its error in place. */
export function useSubmit(action) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const submit = async (e) => {
        e?.preventDefault();
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };
    return { busy, error, submit };
}

export function ConfirmDialog({ title, message, action, onConfirm, onClose }) {
    const { busy, error, submit } = useSubmit(onConfirm);
    return (
        <Dialog title={title} onClose={onClose}>
            <p>{message}</p>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="actions">
                <button onClick={onClose}>Cancel</button>
                <button className="danger" disabled={busy} onClick={submit}>{action}</button>
            </div>
        </Dialog>
    );
}
