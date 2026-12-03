import PageTitle from "@/components/common/PageTitle";
import DeckEditor from "@/components/deck/DeckEditor";

export default function DeckCreatePage() {
    return (
        <>
            <PageTitle title="New deck" />
            <DeckEditor />
        </>
    );
}
