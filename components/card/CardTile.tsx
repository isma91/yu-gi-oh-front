import React from "react";
import Link from "next/link";
import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import CardImage from "@/components/card/CardImage";
import { useLanguage } from "@/lib/providers";
import { cardKind, cardName, cardSlug, cardStars, cardStats } from "@/lib/card";
import { Routes } from "@/lib/routes";
import { CardSearch } from "@/types/card";

type CardTileProps = {
    card: CardSearch;
    onClick?: (card: CardSearch) => void;
    footer?: React.ReactNode;
};

/**
 * Card of a search result, opens the card page unless onClick is given
 */
export default function CardTile({ card, onClick, footer }: CardTileProps) {
    const { language } = useLanguage();
    const name = cardName(card, language);
    const content = (
        <>
            <Box sx={{ p: 1 }}>
                <CardImage src={card.pictures[0]?.pictureSmallUrl ?? card.pictures[0]?.pictureUrl} alt={name} />
            </Box>
            <CardContent sx={{ pt: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: "bold" }} noWrap title={name}>
                    {name}
                </Typography>
                <Typography variant="caption" color="text.secondary" component="p">
                    {cardKind(card, language)}
                </Typography>
                {[cardStars(card), cardStats(card)].filter((line) => line !== null).map((line) => (
                    <Typography key={line} variant="caption" component="p">
                        {line}
                    </Typography>
                ))}
            </CardContent>
        </>
    );
    return (
        <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            {onClick !== undefined ? (
                <CardActionArea onClick={() => onClick(card)} sx={{ flexGrow: 1, alignItems: "flex-start" }}>
                    {content}
                </CardActionArea>
            ) : (
                <CardActionArea component={Link} href={Routes.card(card.uuid, cardSlug(card))} sx={{ flexGrow: 1 }}>
                    {content}
                </CardActionArea>
            )}
            {footer}
        </Card>
    );
}
