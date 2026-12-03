export const Routes = {
    home: "/",
    login: "/login",
    setting: "/setting",
    cardSearch: "/card/search",
    card: (uuid: string, slug?: string | null) => `/card/${uuid}${slug ? `/${slug}` : ""}`,
    setSearch: "/set/search",
    set: (id: number, slug?: string | null) => `/set/${id}${slug ? `/${slug}` : ""}`,
    deckList: "/deck/list",
    deckCreate: "/deck/create",
    deck: (uuid: string) => `/deck/${uuid}`,
    deckEdit: (uuid: string) => `/deck/${uuid}/edit`,
    collectionList: "/collection/list",
    collectionCreate: "/collection/create",
    collection: (uuid: string) => `/collection/${uuid}`,
    collectionEdit: (uuid: string) => `/collection/${uuid}/edit`,
    admin: "/admin",
    adminUser: (id: number) => `/admin/user/${id}`,
    adminUserCreate: "/admin/user/create",
};

export function queryString(value: string | string[] | undefined): string | null {
    if (Array.isArray(value)) {
        return value[0] ?? null;
    }
    return value ?? null;
}
