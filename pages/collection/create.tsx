import PageTitle from "@/components/common/PageTitle";
import CollectionEditor from "@/components/collection/CollectionEditor";

export default function CollectionCreatePage() {
    return (
        <>
            <PageTitle title="New collection" />
            <CollectionEditor />
        </>
    );
}
