import { useSyncExternalStore } from "react";

const KEY = "session";
const listeners = new Set();
const saved = localStorage.getItem(KEY);
let session = saved ? JSON.parse(saved) : null;
let endReason = null;

// Left behind by the previous version of the app
localStorage.removeItem("token");

const publish = () => listeners.forEach((listener) => listener());

export const getSession = () => session;
export const getEndReason = () => endReason;

export function setSession(next) {
    session = next;
    endReason = null;
    localStorage.setItem(KEY, JSON.stringify(next));
    publish();
}

export function clearSession(reason = null) {
    session = null;
    endReason = reason;
    localStorage.removeItem(KEY);
    publish();
}

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const useSession = () => useSyncExternalStore(subscribe, getSession);
