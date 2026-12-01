import Link from "next/link";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { DeckApi } from "@/api";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import ItemList from "@/components/common/ItemList";

const searchDecks = (body: Record<string, string>) => DeckApi.list(body).then(({ decks, ...page }) => ({ ...page, items: decks }));

export default function DeckListPage() {
    return (
        <>
            <PageTitle
                title="My decks"
                actions={
                    <Button component={Link} href={Routes.deckCreate} variant="contained" startIcon={<AddIcon />}>
                        New deck
                    </Button>
                }
            />
            <ItemList entity="deck" search={searchDecks} href={Routes.deck} />
        </>
    );
}
