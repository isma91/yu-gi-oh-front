import { CollectionBody } from "@/api";
import { CollectionInfo, CollectionItem } from "@/types/deck";

export function itemsToCards(items: CollectionItem[]): CollectionBody["cards"] {
    return items.map((item) => ({
        card: item.card.uuid,
        print: item.print?.id ?? null,
        quantity: item.quantity,
        condition: item.condition,
        edition: item.edition,
    }));
}

export function collectionToBody(collection: CollectionInfo, changes: Partial<CollectionBody> = {}): CollectionBody {
    return {
        name: collection.name,
        description: collection.description ?? "",
        isPublic: collection.isPublic,
        picture: collection.picture?.uuid ?? null,
        cards: itemsToCards(collection.items),
        ...changes,
    };
}

export function sameItem(a: CollectionItem, b: CollectionItem): boolean {
    return a.card.uuid === b.card.uuid && (a.print?.id ?? null) === (b.print?.id ?? null) && a.condition === b.condition && a.edition === b.edition;
}
