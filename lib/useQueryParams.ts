import { useCallback, useMemo } from "react";
import { useRouter } from "next/router";

/**
 * Search parameters kept in the url, so a search can be shared and survives the back button
 */
export default function useQueryParams(): [Record<string, string> | null, (params: Record<string, string>) => void] {
    const router = useRouter();
    const params = useMemo(() => {
        if (router.isReady === false) {
            return null;
        }
        const result: Record<string, string> = {};
        Object.entries(router.query).forEach(([key, value]) => {
            const text = Array.isArray(value) ? value[0] : value;
            if (text !== undefined && text !== "") {
                result[key] = text;
            }
        });
        return result;
    }, [router.isReady, router.query]);

    const setParams = useCallback(
        (newParams: Record<string, string>) => {
            router.push({ pathname: router.pathname, query: newParams }, undefined, { shallow: true });
        },
        [router]
    );
    return [params, setParams];
}
