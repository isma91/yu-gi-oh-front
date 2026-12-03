import Link from "next/link";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { CollectionApi } from "@/api";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import ItemList from "@/components/common/ItemList";

const searchCollections = (body: Record<string, string>) =>
    CollectionApi.list(body).then(({ cardCollections, ...page }) => ({ ...page, items: cardCollections }));

export default function CollectionListPage() {
    return (
        <>
            <PageTitle
                title="My collections"
                actions={
                    <Button component={Link} href={Routes.collectionCreate} variant="contained" startIcon={<AddIcon />}>
                        New collection
                    </Button>
                }
            />
            <ItemList entity="collection" search={searchCollections} href={Routes.collection} />
        </>
    );
}
