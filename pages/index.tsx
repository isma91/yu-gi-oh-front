import React from "react";
import Link from "next/link";
import { Box, Button, Grid, Paper, Typography } from "@mui/material";
import CasinoIcon from "@mui/icons-material/Casino";
import { CardApi, CollectionApi, DeckApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth, useLanguage } from "@/lib/providers";
import { cardName, cardSlug } from "@/lib/card";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import { ItemGrid } from "@/components/common/ItemList";
import CardImage from "@/components/card/CardImage";

const LATEST = { sort: "updatedAt:desc", limit: "4" };

function RandomCard() {
    const { language } = useLanguage();
    const { data: card, loading, reload } = useRequest("random", CardApi.random);
    return (
        <Paper variant="outlined" sx={{ p: 2, height: "100%", textAlign: "center" }}>
            <Typography variant="h6" gutterBottom>
                Random card
            </Typography>
            {loading ? (
                <Loading />
            ) : card !== null ? (
                <Link href={Routes.card(card.uuid, cardSlug(card))}>
                    <Box sx={{ maxWidth: 260, mx: "auto" }}>
                        <CardImage src={card.pictures[0]?.pictureUrl} alt={cardName(card, language)} zoom />
                    </Box>
                    <Typography sx={{ mt: 1 }}>{cardName(card, language)}</Typography>
                </Link>
            ) : null}
            <Button sx={{ mt: 1 }} startIcon={<CasinoIcon />} onClick={reload}>
                Another one
            </Button>
        </Paper>
    );
}

function Latest({ title, entity, href, listHref, fetcher }: { title: string; entity: string; href: (uuid: string) => string; listHref: string; fetcher: () => Promise<Parameters<typeof ItemGrid>[0]["items"]> }) {
    const { data, loading } = useRequest(entity, fetcher);
    return (
        <Box sx={{ mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {title}
                </Typography>
                <Button component={Link} href={listHref}>
                    See all
                </Button>
            </Box>
            {loading ? <Loading /> : <ItemGrid items={data ?? []} href={href} entity={entity} />}
        </Box>
    );
}

export default function HomePage() {
    const { session } = useAuth();
    return (
        <>
            <PageTitle title={`Welcome ${session?.username ?? ""}`} />
            <Grid container spacing={3}>
                <Grid item xs={12} md={4} lg={3}>
                    <RandomCard />
                </Grid>
                <Grid item xs={12} md={8} lg={9}>
                    <Latest
                        title="Latest decks"
                        entity="deck"
                        href={Routes.deck}
                        listHref={Routes.deckList}
                        fetcher={() => DeckApi.list(LATEST).then((result) => result.decks)}
                    />
                    <Latest
                        title="Latest collections"
                        entity="collection"
                        href={Routes.collection}
                        listHref={Routes.collectionList}
                        fetcher={() => CollectionApi.list(LATEST).then((result) => result.cardCollections)}
                    />
                </Grid>
            </Grid>
        </>
    );
}
