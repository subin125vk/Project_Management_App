import { useCallback, useEffect, useState } from "react";

/** Loads data on mount and whenever `load` changes. `reload` keeps the current data on screen. */
export function useLoad(load) {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        try {
            setData(await load());
            setError("");
        } catch (e) {
            setError(e.message);
        }
    }, [load]);

    useEffect(() => {
        let current = true;
        setData(null);
        setError("");
        load().then(
            (result) => current && setData(result),
            (e) => current && setError(e.message)
        );
        return () => {
            current = false;
        };
    }, [load]);

    return { data, error, reload };
}
