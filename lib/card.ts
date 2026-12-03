import { Language, Reference, TranslatedReference } from "@/types/api";
import { CardSearch, CardTranslation } from "@/types/card";
import { DeckZone } from "@/types/deck";

const EXTRA_DECK_SUB_CATEGORIES = ["fusion", "synchro", "xyz", "link"];

export function translation(card: Pick<CardSearch, "translations">, language: Language): CardTranslation | null {
    const other: Language = language === "en" ? "fr" : "en";
    return card.translations[language] ?? card.translations[other] ?? null;
}

export function cardName(card: Pick<CardSearch, "translations">, language: Language): string {
    return translation(card, language)?.name ?? "Unknown card";
}

export function cardSlug(card: Pick<CardSearch, "translations">): string {
    return slugify(cardName(card, "en"));
}

export function refName(reference: TranslatedReference | Reference | null, language: Language): string {
    if (reference === null) {
        return "";
    }
    if ("name" in reference) {
        return reference.name;
    }
    return (language === "fr" ? reference.nameFr : null) ?? reference.nameEn;
}

export function slugify(text: string): string {
    return text
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

export function isMonster(card: CardSearch): boolean {
    return card.category?.slugNameEn === "monster";
}

export function isExtraDeckCard(card: CardSearch): boolean {
    return isMonster(card) && EXTRA_DECK_SUB_CATEGORIES.includes(card.subCategory?.slugNameEn ?? "");
}

export function defaultZone(card: CardSearch): DeckZone {
    return isExtraDeckCard(card) ? "extra-deck" : "main-deck";
}

export function cardKind(card: CardSearch, language: Language): string {
    const parts = [refName(card.category, language)];
    if (card.subCategory !== null) {
        parts.push(refName(card.subCategory, language));
    } else if (isMonster(card) && card.isEffect !== null) {
        parts.push(card.isEffect ? (language === "fr" ? "Effet" : "Effect") : "Normal");
    }
    if (card.isPendulum) {
        parts.push(language === "fr" ? "Pendule" : "Pendulum");
    }
    card.subTypes.forEach((subType) => parts.push(refName(subType, language)));
    return parts.filter((part) => part !== "").join(" / ");
}

export function cardStars(card: CardSearch): string | null {
    if (card.level !== null) {
        return `Level ${card.level}`;
    }
    if (card.rank !== null) {
        return `Rank ${card.rank}`;
    }
    if (card.linkRating !== null) {
        return `Link-${card.linkRating}`;
    }
    return null;
}

export function cardStats(card: CardSearch): string | null {
    if (isMonster(card) === false) {
        return null;
    }
    const atk = card.isAtkUnknown ? "?" : (card.atk ?? "-");
    if (card.linkRating !== null) {
        return `ATK ${atk}`;
    }
    const def = card.isDefUnknown ? "?" : (card.def ?? "-");
    return `ATK ${atk} / DEF ${def}`;
}

const CATEGORY_ORDER = ["monster", "spell", "trap", "token"];
const MONSTER_ORDER = ["", "ritual", "fusion", "synchro", "xyz", "link"];

function rank(list: string[], value: string): number {
    const index = list.indexOf(value);
    return index === -1 ? list.length : index;
}

/**
 * Deck order: monsters (normal, effect, ritual, extra deck kinds) then spells then traps, by level desc then name
 */
export function compareCards(a: CardSearch, b: CardSearch, language: Language): number {
    const category = rank(CATEGORY_ORDER, a.category?.slugNameEn ?? "") - rank(CATEGORY_ORDER, b.category?.slugNameEn ?? "");
    if (category !== 0) {
        return category;
    }
    if (isMonster(a)) {
        const sub = rank(MONSTER_ORDER, a.subCategory?.slugNameEn ?? "") - rank(MONSTER_ORDER, b.subCategory?.slugNameEn ?? "");
        if (sub !== 0) {
            return sub;
        }
        if (a.subCategory === null && a.isEffect !== b.isEffect) {
            return a.isEffect ? 1 : -1;
        }
        const stars = (b.level ?? b.rank ?? b.linkRating ?? 0) - (a.level ?? a.rank ?? a.linkRating ?? 0);
        if (stars !== 0) {
            return stars;
        }
    } else {
        const sub = (a.subCategory?.slugNameEn ?? "").localeCompare(b.subCategory?.slugNameEn ?? "");
        if (sub !== 0) {
            return sub;
        }
    }
    return cardName(a, language).localeCompare(cardName(b, language));
}

/**
 * Description cut at limit characters, the monster text of a pendulum card
 */
export function cardDescription(card: CardSearch, language: Language, limit: number): string {
    const text = translation(card, language)?.description ?? "";
    return text.length > limit ? `${text.slice(0, limit).trimEnd()}...` : text;
}

/**
 * Every short info of a card, one line each (attribute, type, level, scale, stats, archetypes)
 */
export function cardInfoLines(card: CardSearch, language: Language): string[] {
    const lines = [
        card.attribute !== null ? `Attribute: ${refName(card.attribute, language)}` : null,
        card.type !== null ? `Type: ${refName(card.type, language)}` : null,
        cardStars(card),
        card.pendulumScale !== null ? `Scale ${card.pendulumScale}` : null,
        card.linkArrows.length > 0 ? `Arrows: ${card.linkArrows.map((arrow) => refName(arrow, language)).join(", ")}` : null,
        cardStats(card),
        card.archetypes.length > 0 ? `Archetype: ${card.archetypes.map((archetype) => archetype.name).join(", ")}` : null,
    ];
    return lines.filter((line): line is string => line !== null);
}
