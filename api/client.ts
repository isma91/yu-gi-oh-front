import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { getSession, setSession } from "@/lib/session";
import { ApiResponse } from "@/types/api";
import { Session } from "@/types/user";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

const http = axios.create({ baseURL: API_BASE_URL });

type FormValue = string | number | boolean | null | undefined | FormValue[] | { [key: string]: FormValue };

export type FormBody = { [key: string]: FormValue };

function appendValue(formData: FormData, key: string, value: FormValue): void {
    if (value === null || value === undefined) {
        return;
    }
    if (Array.isArray(value)) {
        value.forEach((item, index) => appendValue(formData, `${key}[${index}]`, item));
    } else if (typeof value === "object") {
        Object.entries(value).forEach(([childKey, child]) => appendValue(formData, `${key}[${childKey}]`, child));
    } else {
        formData.append(key, String(value));
    }
}

function toFormData(body: FormBody): FormData {
    const formData = new FormData();
    Object.entries(body).forEach(([key, value]) => appendValue(formData, key, value));
    return formData;
}

let refreshing: Promise<Session | null> | null = null;

async function refreshSession(used: Session): Promise<Session | null> {
    const current = getSession();
    if (current === null) {
        return null;
    }
    if (current.jwt !== used.jwt) {
        return current;
    }
    if (refreshing === null) {
        refreshing = http
            .post<ApiResponse<{ userInfo: Session }>>("/user/refresh-login", toFormData({ refreshToken: current.refreshToken }))
            .then((res) => {
                setSession(res.data.data.userInfo);
                return res.data.data.userInfo;
            })
            .catch(() => {
                const latest = getSession();
                if (latest !== null && latest.refreshToken !== current.refreshToken) {
                    return latest;
                }
                setSession(null);
                return null;
            })
            .finally(() => {
                refreshing = null;
            });
    }
    return refreshing;
}

function errorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<Partial<ApiResponse<unknown>>>;
        if (axiosError.response === undefined) {
            return "Unable to reach the server.";
        }
        const message = axiosError.response.data?.error;
        if (typeof message === "string" && message !== "") {
            return message;
        }
        switch (axiosError.response.status) {
            case 401:
                return "You need to be logged in.";
            case 403:
                return "You are not allowed to do this.";
            case 404:
                return "Not found.";
            default:
                return "An error occurred, please try again later.";
        }
    }
    return error instanceof Error ? error.message : "An error occurred.";
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number | null
    ) {
        super(message);
    }
}

type Method = "get" | "post" | "put" | "delete";

type RequestOptions = {
    body?: FormBody;
    auth?: boolean;
};

export async function request<T>(method: Method, url: string, options: RequestOptions = {}): Promise<T> {
    const { body, auth = true } = options;
    const send = (session: Session | null) => {
        const config: AxiosRequestConfig = { method, url };
        if (body !== undefined) {
            config.data = toFormData(body);
        }
        if (auth === true && session !== null) {
            config.headers = { Authorization: `Bearer ${session.jwt}` };
        }
        return http.request<ApiResponse<T>>(config);
    };
    const session = auth === true ? getSession() : null;
    try {
        try {
            return (await send(session)).data.data;
        } catch (error) {
            if (auth === false || session === null || axios.isAxiosError(error) === false || error.response?.status !== 401) {
                throw error;
            }
            const refreshed = await refreshSession(session);
            if (refreshed === null) {
                throw error;
            }
            return (await send(refreshed)).data.data;
        }
    } catch (error) {
        const status = axios.isAxiosError(error) ? (error.response?.status ?? null) : null;
        throw new ApiError(errorMessage(error), status);
    }
}

export function pictureUrl(path: string | null | undefined): string {
    if (path === null || path === undefined || path === "") {
        return "/static/images/card/default.png";
    }
    return `${API_BASE_URL}${path}`;
}
