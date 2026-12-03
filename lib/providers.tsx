import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { SnackbarProvider } from "notistack";
import { getSession, onSessionChange, setSession, isAdmin } from "@/lib/session";
import { AuthApi } from "@/api";
import { Language } from "@/types/api";
import { Session } from "@/types/user";

declare module "@mui/material/styles" {
    interface Palette {
        third: Palette["primary"];
    }
    interface PaletteOptions {
        third?: PaletteOptions["primary"];
    }
}

const theme = createTheme({
    palette: {
        primary: { main: "#0070ff" },
        secondary: { main: "#0095b6" },
        third: { main: "#08e8de" },
    },
});

type AuthContextType = {
    session: Session | null;
    ready: boolean;
    isAdmin: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    updateUsername: (username: string) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setCurrentSession] = useState<Session | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setCurrentSession(getSession());
        setReady(true);
        return onSessionChange(setCurrentSession);
    }, []);

    const login = useCallback(async (username: string, password: string) => {
        setSession(await AuthApi.login(username, password));
    }, []);

    const logout = useCallback(async () => {
        try {
            await AuthApi.logout();
        } finally {
            setSession(null);
        }
    }, []);

    const updateUsername = useCallback((username: string) => {
        const current = getSession();
        if (current !== null) {
            setSession({ ...current, username });
        }
    }, []);

    const value = useMemo(
        () => ({ session, ready, isAdmin: isAdmin(session), login, logout, updateUsername }),
        [session, ready, login, logout, updateUsername]
    );
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
}

type LanguageContextType = { language: Language; setLanguage: (language: Language) => void };

const LANGUAGE_KEY = `${process.env.NEXT_PUBLIC_LOCALSTORAGE_KEY ?? "__yu-gi-oh-front"}_language`;
const LanguageContext = createContext<LanguageContextType>({ language: "en", setLanguage: () => undefined });

function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setCurrentLanguage] = useState<Language>("en");

    useEffect(() => {
        const stored = window.localStorage.getItem(LANGUAGE_KEY);
        if (stored === "en" || stored === "fr") {
            setCurrentLanguage(stored);
        }
    }, []);

    const setLanguage = useCallback((newLanguage: Language) => {
        window.localStorage.setItem(LANGUAGE_KEY, newLanguage);
        setCurrentLanguage(newLanguage);
    }, []);

    const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextType {
    return useContext(LanguageContext);
}

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <SnackbarProvider maxSnack={3} autoHideDuration={3000} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <AuthProvider>
                    <LanguageProvider>{children}</LanguageProvider>
                </AuthProvider>
            </SnackbarProvider>
        </ThemeProvider>
    );
}
