import React, { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, TextField } from "@mui/material";
import { CardApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useLanguage } from "@/lib/providers";
import { cardName } from "@/lib/card";
import { formatDate, humanize } from "@/lib/format";
import CardImage from "@/components/card/CardImage";
import Loading from "@/components/common/Loading";
import { CardPrint, CardSearch } from "@/types/card";
import { CollectionItem, Condition, CONDITIONS, Edition, EDITIONS } from "@/types/deck";

export function printLabel(print: CardPrint): string {
    return [print.code ?? "No code", print.set?.name, print.rarity?.name, print.language.toUpperCase(), formatDate(print.releaseDate)]
        .filter((part) => part !== undefined && part !== null)
        .join(" - ");
}

type AddItemDialogProps = {
    card: CardSearch | null;
    onClose: () => void;
    onAdd: (item: CollectionItem) => void;
};

export default function AddItemDialog({ card, onClose, onAdd }: AddItemDialogProps) {
    const { language } = useLanguage();
    const { data: info, loading } = useRequest(card?.uuid ?? null, () => CardApi.info((card as CardSearch).uuid));
    const [printId, setPrintId] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [condition, setCondition] = useState<Condition | "">("");
    const [edition, setEdition] = useState<Edition | "">("");

    useEffect(() => {
        setPrintId("");
        setQuantity("1");
    }, [card]);

    if (card === null) {
        return null;
    }
    const prints = [...(info?.prints ?? [])].sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""));
    const quantityValue = Number.parseInt(quantity, 10);

    const add = () => {
        onAdd({
            card,
            print: prints.find((print) => String(print.id) === printId) ?? null,
            quantity: Number.isNaN(quantityValue) || quantityValue < 1 ? 1 : quantityValue,
            condition: condition === "" ? null : condition,
            edition: edition === "" ? null : edition,
        });
        onClose();
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{`Add ${cardName(card, language)}`}</DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ pt: 1 }}>
                    <Grid item xs={4}>
                        <CardImage src={card.pictures[0]?.pictureUrl} alt={cardName(card, language)} />
                    </Grid>
                    <Grid item xs={8}>
                        {loading ? (
                            <Loading />
                        ) : (
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" label="Print" value={printId} onChange={(event) => setPrintId(event.target.value)}>
                                    <MenuItem value="">Unknown print</MenuItem>
                                    {prints.map((print) => (
                                        <MenuItem key={print.id} value={String(print.id)}>
                                            {printLabel(print)}
                                        </MenuItem>
                                    ))}
                                </TextField>
                                <TextField
                                    size="small"
                                    type="number"
                                    label="Quantity"
                                    value={quantity}
                                    inputProps={{ min: 1 }}
                                    onChange={(event) => setQuantity(event.target.value)}
                                />
                                <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" label="Condition" value={condition} onChange={(event) => setCondition(event.target.value as Condition | "")}>
                                    <MenuItem value="">Not specified</MenuItem>
                                    {CONDITIONS.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {humanize(option)}
                                        </MenuItem>
                                    ))}
                                </TextField>
                                <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" label="Edition" value={edition} onChange={(event) => setEdition(event.target.value as Edition | "")}>
                                    <MenuItem value="">Not specified</MenuItem>
                                    {EDITIONS.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {humanize(option)}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Box>
                        )}
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button variant="contained" onClick={add} disabled={loading}>
                    Add
                </Button>
            </DialogActions>
        </Dialog>
    );
}
