import React, { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/providers";
import { Routes } from "@/lib/routes";
import Loading from "@/components/common/Loading";

const PUBLIC_PATHS = [Routes.login, "/404", "/_error"];

function safeReturnUrl(value: unknown): string {
    return typeof value === "string" && value.startsWith("/") && value.startsWith("//") === false ? value : Routes.home;
}

/**
 * Login is the only page reachable without a session, admin pages need the admin role.
 * The API checks every right again, this only avoids showing pages that would fail.
 */
export default function RouteGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { session, ready, isAdmin } = useAuth();
    const isPublic = PUBLIC_PATHS.includes(router.pathname);
    const isLogin = router.pathname === Routes.login;
    const isAdminPage = router.pathname.startsWith(Routes.admin);
    const redirect =
        ready === true &&
        router.isReady === true &&
        ((session === null && isPublic === false) || (session !== null && isLogin) || (session !== null && isAdminPage && isAdmin === false));

    useEffect(() => {
        if (redirect === false) {
            return;
        }
        if (session === null) {
            router.replace({ pathname: Routes.login, query: { returnUrl: router.asPath } });
        } else if (isLogin) {
            router.replace(safeReturnUrl(router.query.returnUrl));
        } else {
            router.replace(Routes.home);
        }
    }, [redirect, session, isLogin, router]);

    if (ready === false || redirect === true || (session === null && isPublic === false)) {
        return <Loading fullPage />;
    }
    return <>{children}</>;
}
