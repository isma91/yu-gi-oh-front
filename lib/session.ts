import { Session } from "@/types/user";

const STORAGE_KEY = `${process.env.NEXT_PUBLIC_LOCALSTORAGE_KEY ?? "__yu-gi-oh-front"}_session`;
const listeners = new Set<(session: Session | null) => void>();

export function getSession(): Session | null {
    if (typeof window === "undefined") {
        return null;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
        return null;
    }
    try {
        return JSON.parse(raw) as Session;
    } catch {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
    }
}

export function setSession(session: Session | null): void {
    if (session === null) {
        window.localStorage.removeItem(STORAGE_KEY);
    } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
    listeners.forEach((listener) => listener(session));
}

export function onSessionChange(listener: (session: Session | null) => void): () => void {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) {
            listener(getSession());
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

export function isAdminRole(role: string | null | undefined): boolean {
    const adminRole = process.env.NEXT_PUBLIC_ADMIN_ROLE_NAME;
    return adminRole !== undefined && adminRole !== "" && role === adminRole;
}

export function isAdmin(session: Session | null): boolean {
    return isAdminRole(session?.role);
}
