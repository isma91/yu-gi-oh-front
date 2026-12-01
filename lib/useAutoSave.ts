import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";

export type SaveStatus = "saved" | "pending" | "saving" | "error" | "invalid";

type AutoSave = {
    status: SaveStatus;
    error: string | null;
    flush: () => Promise<boolean>;
    saveNow: () => void;
};

/**
 * Saves `value` after `delay` ms without change, one request at a time: a change made while saving is sent right after.
 * A null value cannot be saved yet (e.g. no name) and is never sent. The value given on the first render is the saved state.
 */
export default function useAutoSave<T>(value: T | null, save: (value: T) => Promise<void>, delay: number = 800): AutoSave {
    const router = useRouter();
    const key = value === null ? null : JSON.stringify(value);
    const [status, setStatus] = useState<SaveStatus>(value === null ? "invalid" : "saved");
    const [error, setError] = useState<string | null>(null);
    const saveRef = useRef(save);
    saveRef.current = save;
    const lastKey = useRef(key);
    const savedKey = useRef(key);
    const latest = useRef<T | null>(value);
    const dirty = useRef(false);
    const failed = useRef(false);
    const inFlight = useRef<Promise<void> | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const run = useCallback((): Promise<void> => {
        if (timer.current !== null) {
            clearTimeout(timer.current);
            timer.current = null;
        }
        if (inFlight.current !== null) {
            return inFlight.current.then(() => run());
        }
        if (dirty.current === false || latest.current === null) {
            return Promise.resolve();
        }
        dirty.current = false;
        failed.current = false;
        setStatus("saving");
        const sentKey = lastKey.current;
        inFlight.current = saveRef
            .current(latest.current)
            .then(
                () => {
                    savedKey.current = sentKey;
                    setError(null);
                    setStatus(dirty.current ? "pending" : "saved");
                },
                (err: Error) => {
                    failed.current = true;
                    setError(err.message);
                    setStatus("error");
                }
            )
            .finally(() => {
                inFlight.current = null;
            });
        return inFlight.current.then(() => (dirty.current ? run() : undefined));
    }, []);

    useEffect(() => {
        if (key === lastKey.current) {
            return;
        }
        lastKey.current = key;
        latest.current = value;
        if (timer.current !== null) {
            clearTimeout(timer.current);
            timer.current = null;
        }
        if (key === null) {
            dirty.current = false;
            setStatus("invalid");
            return;
        }
        if (key === savedKey.current && inFlight.current === null && failed.current === false) {
            dirty.current = false;
            setStatus("saved");
            return;
        }
        dirty.current = true;
        setStatus("pending");
        timer.current = setTimeout(run, delay);
        // value is read through key, its content is the same
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, delay, run]);

    const flush = useCallback(async (): Promise<boolean> => {
        await run();
        return failed.current === false && latest.current !== null;
    }, [run]);

    // Sends only what is not saved yet: clicking again while saving or when everything is saved sends nothing
    const saveNow = useCallback(() => {
        if (failed.current) {
            dirty.current = true;
        }
        run();
    }, [run]);

    useEffect(() => {
        // lastKey differs from savedKey too when the value became invalid (e.g. name cleared) after changes
        const unsaved = () => lastKey.current !== savedKey.current || inFlight.current !== null || failed.current;
        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (unsaved()) {
                event.preventDefault();
                event.returnValue = "";
            }
        };
        const onRouteChange = () => {
            if (dirty.current) {
                run();
            }
        };
        window.addEventListener("beforeunload", onBeforeUnload);
        router.events.on("routeChangeStart", onRouteChange);
        return () => {
            window.removeEventListener("beforeunload", onBeforeUnload);
            router.events.off("routeChangeStart", onRouteChange);
        };
    }, [router.events, run]);

    return { status, error, flush, saveNow };
}
