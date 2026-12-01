export type Language = "en" | "fr";

export type ApiResponse<T> = {
    success?: string;
    error?: string;
    data: T;
};

export type Page = {
    total: number;
    page: number;
    limit: number;
};

export type TranslatedReference = {
    id: number;
    nameEn: string;
    nameFr: string | null;
    slugNameEn: string;
    slugNameFr: string | null;
};

export type Reference = {
    id: number;
    name: string;
    slugName: string;
};
