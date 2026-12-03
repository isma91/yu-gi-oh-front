import { DeckBody } from "@/api";
import { DeckInfo, DeckValidationError } from "@/types/deck";

export function deckToBody(deck: DeckInfo, changes: Partial<DeckBody> = {}): DeckBody {
    return {
        name: deck.name,
        description: deck.description ?? "",
        isPublic: deck.isPublic,
        picture: deck.picture?.uuid ?? null,
        cards: deck.deckCards.map((deckCard) => ({
            card: deckCard.card.uuid,
            zone: deckCard.zone,
            quantity: deckCard.quantity,
            picture: deckCard.picture?.uuid ?? null,
        })),
        ...changes,
    };
}

export function validationMessage(error: DeckValidationError, cardNameFromUuid: (uuid: string) => string): string {
    switch (error.code) {
        case "MAIN_DECK_TOO_SMALL":
            return `The main deck has ${error.count} cards, it needs at least ${error.min}.`;
        case "MAIN_DECK_TOO_BIG":
            return `The main deck has ${error.count} cards, it can have at most ${error.max}.`;
        case "EXTRA_DECK_TOO_BIG":
            return `The extra deck has ${error.count} cards, it can have at most ${error.max}.`;
        case "SIDE_DECK_TOO_BIG":
            return `The side deck has ${error.count} cards, it can have at most ${error.max}.`;
        case "TOO_MANY_COPIES":
            return `${cardNameFromUuid(error.card ?? "")} is ${error.count} times in the deck, the maximum is ${error.max}.`;
        default:
            return "Unknown rule broken.";
    }
}
