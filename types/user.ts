export type Session = {
    username: string;
    role: string;
    jwt: string;
    refreshToken: string;
};

export type GeoipInfo = {
    latitude: number;
    longitude: number;
    accuracy_radius: number | null;
};

export type UserToken = {
    id: number;
    sessionUuid: string;
    accessExpiresAt: string;
    refreshExpiresAt: string;
    createdAt: string;
    ip?: string | null;
    mostPreciseIp?: string | null;
    address?: string | null;
    geoip?: GeoipInfo | null;
};

export type UserTracking = {
    id: number;
    sessionUuid: string;
    info: Record<string, unknown>;
    route: string;
    fingerprint: string;
    createdAt: string;
};

export type UserListItem = {
    id: number;
    username: string;
    createdAt: string;
    updatedAt: string;
    role: string;
    userTokenCount: number;
};

export type UserAdminInfo = Omit<UserListItem, "userTokenCount"> & {
    userTokens: UserToken[];
    userTrackings: UserTracking[];
};
