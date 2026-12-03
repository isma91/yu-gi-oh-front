import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Alert, Badge, Box, Chip, Grid, Typography } from "@mui/material";
import { DeckApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth, useLanguage } from "@/lib/providers";
import { cardName, cardSlug, compareCards } from "@/lib/card";
import { deckToBody, validationMessage } from "@/lib/deck";
import { formatDate, humanize } from "@/lib/format";
import { queryString, Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import OwnerActions from "@/components/common/OwnerActions";
import CardImage from "@/components/card/CardImage";
import { DECK_ZONES } from "@/types/deck";

export default function DeckInfoPage() {
    const router = useRouter();
    const { session } = useAuth();
    const { language } = useLanguage();
    const uuid = queryString(router.query.uuid);
    const { data: deck, loading, setData } = useRequest(uuid, () => DeckApi.info(uuid as string));

    if (loading) {
        return <Loading />;
    }
    if (deck === null) {
        return <Alert severity="error">Deck not found.</Alert>;
    }

    const isOwner = deck.username === session?.username;
    const nameFromUuid = (cardUuid: string) => {
        const found = deck.deckCards.find((deckCard) => deckCard.card.uuid === cardUuid);
        return found !== undefined ? cardName(found.card, language) : "A card";
    };

    return (
        <>
            <PageTitle
                title={deck.name}
                subtitle={
                    <>
                        {`By ${deck.username} - updated ${formatDate(deck.updatedAt)} `}
                        <Chip size="small" label={deck.isPublic ? "Public" : "Private"} color={deck.isPublic ? "success" : "default"} />
                    </>
                }
                actions={
                    isOwner ? (
                        <OwnerActions
                            entity="deck"
                            name={deck.name}
                            isPublic={deck.isPublic}
                            editHref={Routes.deckEdit(deck.uuid)}
                            onTogglePublic={() => DeckApi.edit(deck.uuid, deckToBody(deck, { isPublic: !deck.isPublic })).then(setData)}
                            onDelete={() => DeckApi.delete(deck.uuid).then(() => router.push(Routes.deckList))}
                        />
                    ) : undefined
                }
            />
            {deck.description !== null ? <Typography sx={{ whiteSpace: "pre-line", mb: 2 }}>{deck.description}</Typography> : null}
            {deck.validation.isValid ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                    This deck follows the rules.
                </Alert>
            ) : (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    {deck.validation.errors.map((error, index) => (
                        <div key={index}>{validationMessage(error, nameFromUuid)}</div>
                    ))}
                </Alert>
            )}
            {DECK_ZONES.map((zone) => {
                const zoneCards = deck.deckCards.filter((deckCard) => deckCard.zone === zone).sort((a, b) => compareCards(a.card, b.card, language));
                const count = zoneCards.reduce((sum, deckCard) => sum + deckCard.quantity, 0);
                return (
                    <Box key={zone} sx={{ mb: 3 }}>
                        <Typography variant="h6" gutterBottom>{`${humanize(zone)} (${count})`}</Typography>
                        {zoneCards.length === 0 ? (
                            <Typography color="text.secondary">Empty</Typography>
                        ) : (
                            <Grid container spacing={1}>
                                {zoneCards.map((deckCard) => {
                                    const name = cardName(deckCard.card, language);
                                    const picture = deckCard.picture ?? deckCard.card.pictures[0];
                                    return (
                                        <Grid key={deckCard.card.uuid} item xs={4} sm={3} md={2} lg={1.5}>
                                            <Badge badgeContent={deckCard.quantity > 1 ? `x${deckCard.quantity}` : 0} color="primary" sx={{ display: "block" }}>
                                                <Link href={Routes.card(deckCard.card.uuid, cardSlug(deckCard.card))} title={name}>
                                                    <CardImage src={picture?.pictureSmallUrl} alt={name} zoom />
                                                </Link>
                                            </Badge>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        )}
                    </Box>
                );
            })}
        </>
    );
}
