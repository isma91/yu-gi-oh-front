import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import CardSearch from "@/components/card/CardSearch";
import useQueryParams from "@/lib/useQueryParams";

export default function CardSearchPage() {
    const [params, setParams] = useQueryParams();
    return (
        <>
            <PageTitle title="Cards" subtitle="Search by name in french or english, filter on every field of a card." />
            {params === null ? <Loading /> : <CardSearch params={params} onParamsChange={setParams} />}
        </>
    );
}
