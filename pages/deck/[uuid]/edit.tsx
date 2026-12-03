import { useRouter } from "next/router";
import { Alert } from "@mui/material";
import { DeckApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth } from "@/lib/providers";
import { queryString } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import DeckEditor from "@/components/deck/DeckEditor";

export default function DeckEditPage() {
    const router = useRouter();
    const { session } = useAuth();
    const uuid = queryString(router.query.uuid);
    const { data: deck, loading } = useRequest(uuid, () => DeckApi.info(uuid as string));

    if (loading) {
        return <Loading />;
    }
    if (deck === null) {
        return <Alert severity="error">Deck not found.</Alert>;
    }
    if (deck.username !== session?.username) {
        return <Alert severity="warning">Only the owner can edit this deck.</Alert>;
    }
    return (
        <>
            <PageTitle title={`Edit ${deck.name}`} />
            <DeckEditor key={deck.uuid} deck={deck} />
        </>
    );
}
