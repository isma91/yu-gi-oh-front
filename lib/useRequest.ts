import { useCallback, useEffect, useRef, useState } from "react";
import { useSnackbar } from "notistack";
import { ApiError } from "@/api/client";

type RequestState<T> = {
    data: T | null;
    loading: boolean;
    error: ApiError | null;
    reload: () => void;
    setData: (data: T | null) => void;
};

/**
 * Runs the request when `key` changes, null waits (loading stays true, e.g. until the router is ready). The last request wins.
 */
export default function useRequest<T>(key: string | null, fetcher: () => Promise<T>): RequestState<T> {
    const { enqueueSnackbar } = useSnackbar();
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [doneKey, setDoneKey] = useState<string | null>(null);
    const [error, setError] = useState<ApiError | null>(null);
    const [version, setVersion] = useState(0);
    const fetcherRef = useRef(fetcher);
    fetcherRef.current = fetcher;

    useEffect(() => {
        if (key === null) {
            return;
        }
        let active = true;
        setLoading(true);
        setError(null);
        fetcherRef
            .current()
            .then((result) => {
                if (active === true) {
                    setData(result);
                }
            })
            .catch((err: ApiError) => {
                if (active === true) {
                    setError(err);
                    enqueueSnackbar(err.message, { variant: "error" });
                }
            })
            .finally(() => {
                if (active === true) {
                    setLoading(false);
                    setDoneKey(key);
                }
            });
        return () => {
            active = false;
        };
    }, [key, version, enqueueSnackbar]);

    const reload = useCallback(() => setVersion((current) => current + 1), []);
    return { data, loading: key === null || loading || doneKey !== key, error, reload, setData };
}
