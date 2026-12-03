import { Page } from "@/types/api";
import { CardPicture, CardPrint, CardSearch } from "@/types/card";

export type DeckZone = "main-deck" | "extra-deck" | "side-deck";

export const DECK_ZONES: DeckZone[] = ["main-deck", "extra-deck", "side-deck"];

export type DeckCard = {
    card: CardSearch;
    zone: DeckZone;
    quantity: number;
    picture: CardPicture | null;
};

export type DeckValidationError = {
    code: "MAIN_DECK_TOO_SMALL" | "MAIN_DECK_TOO_BIG" | "EXTRA_DECK_TOO_BIG" | "SIDE_DECK_TOO_BIG" | "TOO_MANY_COPIES";
    count: number;
    min?: number;
    max?: number;
    card?: string;
};

export type ListItem = {
    uuid: string;
    name: string;
    isPublic: boolean;
    picture: Pick<CardPicture, "uuid" | "artworkUrl"> | null;
    createdAt: string;
    updatedAt: string;
    username: string;
    nbCard: number;
};

export type DeckInfo = Omit<ListItem, "nbCard"> & {
    description: string | null;
    deckCards: DeckCard[];
    validation: { isValid: boolean; errors: DeckValidationError[] };
};

export type DeckListResult = Page & { decks: ListItem[] };

export const CONDITIONS = ["mint", "near-mint", "excellent", "good", "light-played", "played", "poor"] as const;
export const EDITIONS = ["1st-edition", "unlimited", "limited"] as const;

export type Condition = (typeof CONDITIONS)[number];
export type Edition = (typeof EDITIONS)[number];

export type CollectionItem = {
    id?: number;
    card: CardSearch;
    print: CardPrint | null;
    quantity: number;
    condition: Condition | null;
    edition: Edition | null;
};

export type CollectionInfo = Omit<ListItem, "nbCard"> & {
    description: string | null;
    items: CollectionItem[];
};

export type CollectionListResult = Page & { cardCollections: ListItem[] };
