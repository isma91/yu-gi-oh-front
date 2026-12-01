import { Page } from "@/types/api";
import { CardPrint, CardRandom } from "@/types/card";

export type SetSearch = {
    id: number;
    code: string | null;
    name: string;
    slugName: string;
    nbCard: number;
    releaseDate: string | null;
};

export type SetPrint = Omit<CardPrint, "set"> & { card: CardRandom };

export type SetInfo = SetSearch & { prints: SetPrint[] };

export type SetSearchResult = Page & { sets: SetSearch[] };
