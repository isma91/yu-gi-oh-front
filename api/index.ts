import { FormBody, request } from "@/api/client";
import { CardInfo, CardRandom, CardSearchResult, SearchFilters } from "@/types/card";
import { CollectionInfo, CollectionListResult, DeckInfo, DeckListResult } from "@/types/deck";
import { SetInfo, SetSearchResult } from "@/types/set";
import { Session, UserAdminInfo, UserListItem, UserToken } from "@/types/user";

export const AuthApi = {
    login: (username: string, password: string) =>
        request<{ userInfo: Session }>("post", "/user/login", { body: { username, password }, auth: false }).then((data) => data.userInfo),
    logout: () => request<null>("get", "/user/logout"),
};

export const UserApi = {
    editUsername: (username: string) => request<null>("put", `/user/edit-username/${encodeURIComponent(username)}`),
    editPassword: (body: { currentPassword: string; password: string; confirmPassword: string }) =>
        request<null>("post", "/user/edit-password", { body }),
    sessions: () => request<{ userToken: UserToken[] }>("get", "/user/all-token").then((data) => data.userToken),
    revokeSession: (id: number) => request<null>("delete", `/user/revoke-token/${id}`),
    all: () => request<{ user: UserListItem[] }>("get", "/user/all").then((data) => data.user),
    adminInfo: (id: number) => request<{ user: UserAdminInfo }>("get", `/user/admin-info/${id}`).then((data) => data.user),
    create: (body: { username: string; password: string; confirmPassword: string }) => request<null>("post", "/user/create", { body }),
};

export const CardApi = {
    random: () => request<{ card: CardRandom }>("get", "/card/random", { auth: false }).then((data) => data.card),
    info: (uuid: string) => request<{ card: CardInfo }>("get", `/card/info/${uuid}`).then((data) => data.card),
    filters: () => request<{ filters: SearchFilters }>("get", "/search/filters").then((data) => data.filters),
    search: (body: FormBody) => request<CardSearchResult>("post", "/search/card", { body }),
};

export const SetApi = {
    search: (body: FormBody) => request<SetSearchResult>("post", "/search/set", { body }),
    info: (id: number) => request<{ set: SetInfo }>("get", `/set/info/${id}`).then((data) => data.set),
};

export type DeckBody = {
    name: string;
    description: string;
    isPublic: boolean;
    picture: string | null;
    cards: Array<{ card: string; zone: string; quantity: number; picture: string | null }>;
};

export const DeckApi = {
    list: (body: FormBody) => request<DeckListResult>("post", "/search/deck-current-user", { body }),
    info: (uuid: string) => request<{ deck: DeckInfo }>("get", `/deck/info/${uuid}`).then((data) => data.deck),
    create: (body: DeckBody) => request<{ deck: DeckInfo }>("post", "/deck/create", { body }).then((data) => data.deck),
    edit: (uuid: string, body: DeckBody) => request<{ deck: DeckInfo }>("post", `/deck/edit/${uuid}`, { body }).then((data) => data.deck),
    delete: (uuid: string) => request<null>("delete", `/deck/delete/${uuid}`),
};

export type CollectionBody = {
    name: string;
    description: string;
    isPublic: boolean;
    picture: string | null;
    cards: Array<{ card: string; print: number | null; quantity: number; condition: string | null; edition: string | null }>;
};

export const CollectionApi = {
    list: (body: FormBody) => request<CollectionListResult>("post", "/search/card-collection-current-user", { body }),
    info: (uuid: string) => request<{ cardCollection: CollectionInfo }>("get", `/card-collection/info/${uuid}`).then((data) => data.cardCollection),
    create: (body: CollectionBody) =>
        request<{ cardCollection: CollectionInfo }>("post", "/card-collection/create", { body }).then((data) => data.cardCollection),
    edit: (uuid: string, body: CollectionBody) =>
        request<{ cardCollection: CollectionInfo }>("post", `/card-collection/edit/${uuid}`, { body }).then((data) => data.cardCollection),
    delete: (uuid: string) => request<null>("delete", `/card-collection/delete/${uuid}`),
};
