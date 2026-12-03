import React from "react";
import { Box, Popover, Typography } from "@mui/material";
import CardImage from "@/components/card/CardImage";
import { useLanguage } from "@/lib/providers";
import { cardDescription, cardInfoLines, cardKind, cardName } from "@/lib/card";
import { CardSearch } from "@/types/card";

type CardPopoverProps = {
    card: CardSearch | null;
    anchorEl: HTMLElement | null;
};

/**
 * Card info shown on hover of a search tile, desktop only (the caller does not open it on touch screens)
 */
export default function CardPopover({ card, anchorEl }: CardPopoverProps) {
    const { language } = useLanguage();
    if (card === null || anchorEl === null) {
        return null;
    }
    const name = cardName(card, language);
    return (
        <Popover
            open
            anchorEl={anchorEl}
            anchorOrigin={{ vertical: "center", horizontal: "right" }}
            transformOrigin={{ vertical: "center", horizontal: "left" }}
            sx={{ pointerEvents: "none" }}
            slotProps={{ paper: { sx: { maxWidth: 520, p: 2, display: "flex", gap: 2, opacity: 0.97 } } }}
            disableRestoreFocus
            disableScrollLock
        >
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", lineHeight: 1.2 }}>
                    {name}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    {cardKind(card, language)}
                </Typography>
                {cardInfoLines(card, language).map((line) => (
                    <Typography key={line} variant="body2">
                        {line}
                    </Typography>
                ))}
                <Typography variant="body2" sx={{ mt: 1, whiteSpace: "pre-line" }}>
                    {cardDescription(card, language, 400)}
                </Typography>
            </Box>
            <Box sx={{ width: 120, flexShrink: 0 }}>
                <CardImage src={card.pictures[0]?.pictureSmallUrl ?? card.pictures[0]?.pictureUrl} alt={name} />
            </Box>
        </Popover>
    );
}
