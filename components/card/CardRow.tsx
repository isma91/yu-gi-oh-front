import React from "react";
import Link from "next/link";
import { Box, Card, CardActionArea, Typography } from "@mui/material";
import CardImage from "@/components/card/CardImage";
import { useLanguage } from "@/lib/providers";
import { cardDescription, cardInfoLines, cardKind, cardName, cardSlug } from "@/lib/card";
import { Routes } from "@/lib/routes";
import { CardSearch } from "@/types/card";

type CardRowProps = {
    card: CardSearch;
    onClick?: (card: CardSearch) => void;
    footer?: React.ReactNode;
};

/**
 * Search result on one line: picture, infos and the start of the description
 */
export default function CardRow({ card, onClick, footer }: CardRowProps) {
    const { language } = useLanguage();
    const name = cardName(card, language);
    const content = (
        <Box sx={{ display: "flex", gap: 2, p: 1.5, width: "100%" }}>
            <Box sx={{ width: { xs: 80, md: 120 }, flexShrink: 0 }}>
                <CardImage src={card.pictures[0]?.pictureSmallUrl ?? card.pictures[0]?.pictureUrl} alt={name} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", lineHeight: 1.2 }}>
                    {name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {cardKind(card, language)}
                </Typography>
                <Typography variant="body2">{cardInfoLines(card, language).join(" | ")}</Typography>
                <Typography variant="body2" sx={{ mt: 1, whiteSpace: "pre-line" }}>
                    {cardDescription(card, language, 300)}
                </Typography>
            </Box>
        </Box>
    );
    return (
        <Card>
            {onClick !== undefined ? (
                <CardActionArea onClick={() => onClick(card)}>{content}</CardActionArea>
            ) : (
                <CardActionArea component={Link} href={Routes.card(card.uuid, cardSlug(card))}>
                    {content}
                </CardActionArea>
            )}
            {footer}
        </Card>
    );
}
