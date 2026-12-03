import { useRouter } from "next/router";
import { Alert } from "@mui/material";
import { CollectionApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth } from "@/lib/providers";
import { queryString } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import CollectionEditor from "@/components/collection/CollectionEditor";

export default function CollectionEditPage() {
    const router = useRouter();
    const { session } = useAuth();
    const uuid = queryString(router.query.uuid);
    const { data: collection, loading } = useRequest(uuid, () => CollectionApi.info(uuid as string));

    if (loading) {
        return <Loading />;
    }
    if (collection === null) {
        return <Alert severity="error">Collection not found.</Alert>;
    }
    if (collection.username !== session?.username) {
        return <Alert severity="warning">Only the owner can edit this collection.</Alert>;
    }
    return (
        <>
            <PageTitle title={`Edit ${collection.name}`} />
            <CollectionEditor key={collection.uuid} collection={collection} />
        </>
    );
}
