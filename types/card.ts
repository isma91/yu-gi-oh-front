import { Language, Page, Reference, TranslatedReference } from "@/types/api";

export type CardTranslation = {
    language: Language;
    name: string;
    description?: string | null;
    pendulumDescription?: string | null;
};

export type CardPicture = {
    id?: number;
    uuid: string;
    pictureUrl?: string | null;
    pictureSmallUrl?: string | null;
    artworkUrl?: string | null;
};

export type Category = TranslatedReference & { subCategories?: TranslatedReference[] };

export type Rarity = Reference & { code: string | null };

export type CardSetSummary = {
    id: number;
    code: string | null;
    name: string;
    slugName: string;
    releaseDate: string | null;
};

export type CardPrint = {
    id: number;
    set?: CardSetSummary | null;
    rarity: Rarity | null;
    code: string | null;
    language: Language;
    releaseDate: string | null;
};

export type CardTextHistory = {
    language: Language;
    name: string | null;
    description: string | null;
    pendulumDescription: string | null;
    replacedAt: string;
};

export type CardSearch = {
    id: number;
    uuid: string;
    translations: Partial<Record<Language, CardTranslation>>;
    category: TranslatedReference | null;
    subCategory: TranslatedReference | null;
    type: TranslatedReference | null;
    attribute: TranslatedReference | null;
    subTypes: TranslatedReference[];
    archetypes: Reference[];
    linkArrows: TranslatedReference[];
    level: number | null;
    rank: number | null;
    linkRating: number | null;
    pendulumScale: number | null;
    atk: number | null;
    isAtkUnknown: boolean;
    def: number | null;
    isDefUnknown: boolean;
    isEffect: boolean | null;
    isPendulum: boolean;
    tcgReleaseDate: string | null;
    ocgReleaseDate: string | null;
    pictures: CardPicture[];
};

export type CardInfo = CardSearch & {
    konamiId: number | null;
    ygoprodeckId: number | null;
    formats: Reference[];
    prints: CardPrint[];
    textHistories: CardTextHistory[];
    removedAt: string | null;
};

export type CardRandom = Pick<CardSearch, "id" | "uuid" | "translations"> & {
    pictures: Array<Pick<CardPicture, "pictureUrl">>;
};

export type CardSearchResult = Page & { cards: CardSearch[] };

export type Bounds = { min: number | null; max: number | null };

export type DateBounds = { min: string | null; max: string | null };

export type SearchFilters = {
    category: Category[];
    type: TranslatedReference[];
    subType: TranslatedReference[];
    attribute: TranslatedReference[];
    linkArrow: TranslatedReference[];
    archetype: Reference[];
    format: Reference[];
    rarity: Rarity[];
    set: CardSetSummary[];
    printLanguage: Language[];
    bounds: {
        atk: Bounds;
        def: Bounds;
        level: Bounds;
        rank: Bounds;
        linkRating: Bounds;
        pendulumScale: Bounds;
        tcgReleaseDate: DateBounds;
        ocgReleaseDate: DateBounds;
    };
    sort: string[];
};
