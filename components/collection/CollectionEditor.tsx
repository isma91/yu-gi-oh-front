import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import {
    Box,
    Grid,
    IconButton,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { CollectionApi, CollectionBody } from "@/api";
import { useLanguage } from "@/lib/providers";
import { cardName } from "@/lib/card";
import { itemsToCards, sameItem } from "@/lib/collection";
import { humanize } from "@/lib/format";
import { Routes } from "@/lib/routes";
import useAutoSave from "@/lib/useAutoSave";
import CardSearch from "@/components/card/CardSearch";
import { SearchParams } from "@/components/card/CardSearchForm";
import CardImage from "@/components/card/CardImage";
import EditorHeader, { EditorInfo } from "@/components/common/EditorHeader";
import AutoSaveBar from "@/components/common/AutoSaveBar";
import AddItemDialog, { printLabel } from "@/components/collection/AddItemDialog";
import { CardSearch as CardSearchType } from "@/types/card";
import { CollectionInfo, CollectionItem, Condition, CONDITIONS, Edition, EDITIONS } from "@/types/deck";

export default function CollectionEditor({ collection }: { collection?: CollectionInfo }) {
    const router = useRouter();
    const { language } = useLanguage();
    const [info, setInfo] = useState<EditorInfo>({
        name: collection?.name ?? "",
        description: collection?.description ?? "",
        isPublic: collection?.isPublic ?? false,
        cover: collection?.picture ? { uuid: collection.picture.uuid, artworkUrl: collection.picture.artworkUrl } : null,
    });
    const [items, setItems] = useState<CollectionItem[]>(collection?.items ?? []);
    const [params, setParams] = useState<SearchParams>({});
    const [adding, setAdding] = useState<CardSearchType | null>(null);
    const uuid = useRef<string | null>(collection?.uuid ?? null);

    const addItem = (item: CollectionItem) => {
        setItems((current) => {
            const existing = current.find((other) => sameItem(other, item));
            if (existing !== undefined) {
                return current.map((other) => (other === existing ? { ...other, quantity: other.quantity + item.quantity } : other));
            }
            return [...current, item];
        });
        const firstPicture = item.card.pictures[0];
        if (firstPicture !== undefined) {
            setInfo((current) => (current.cover !== null ? current : { ...current, cover: { uuid: firstPicture.uuid, artworkUrl: firstPicture.artworkUrl } }));
        }
    };

    const updateItem = (target: CollectionItem, changes: Partial<CollectionItem> | null) => {
        setItems((current) => {
            if (changes === null) {
                return current.filter((item) => item !== target);
            }
            const updated = { ...target, ...changes };
            const twin = current.find((item) => item !== target && sameItem(item, updated));
            if (twin !== undefined) {
                return current.filter((item) => item !== target).map((item) => (item === twin ? { ...twin, quantity: twin.quantity + updated.quantity } : item));
            }
            return current.map((item) => (item === target ? updated : item));
        });
    };

    const body = useMemo((): CollectionBody | null => {
        if (info.name.trim() === "") {
            return null;
        }
        return {
            name: info.name.trim(),
            description: info.description.trim(),
            isPublic: info.isPublic,
            picture: info.cover?.uuid ?? null,
            cards: itemsToCards(items),
        };
    }, [info, items]);

    const save = async (value: CollectionBody) => {
        if (uuid.current === null) {
            const created = await CollectionApi.create(value);
            uuid.current = created.uuid;
            router.replace({ pathname: router.pathname }, Routes.collectionEdit(created.uuid), { shallow: true });
        } else {
            await CollectionApi.edit(uuid.current, value);
        }
    };
    const autoSave = useAutoSave(body, save);

    const total = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <>
            <AutoSaveBar entity="collection" pageHref={() => (uuid.current === null ? null : Routes.collection(uuid.current))} {...autoSave} />
            <EditorHeader info={info} onChange={setInfo} entity="collection" />
            <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                    <Typography variant="h6" gutterBottom>
                        Add cards (click a card)
                    </Typography>
                    <CardSearch params={params} onParamsChange={setParams} onCardClick={setAdding} limit={18} columns={{ xs: 6, sm: 4, md: 4, lg: 4 }} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <Box sx={{ position: { md: "sticky" }, top: 16 }}>
                        <Typography variant="h6" gutterBottom>{`In the collection (${total})`}</Typography>
                        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: "70vh", mb: 2 }}>
                            <Table size="small">
                                <TableBody>
                                    {items.length === 0 ? (
                                        <TableRow>
                                            <TableCell>Empty</TableCell>
                                        </TableRow>
                                    ) : null}
                                    {items.map((item, index) => {
                                        const picture = item.card.pictures[0];
                                        const isCover = picture !== undefined && info.cover?.uuid === picture.uuid;
                                        return (
                                            <TableRow key={index}>
                                                <TableCell sx={{ width: 56 }}>
                                                    <CardImage src={picture?.pictureSmallUrl} alt={cardName(item.card, language)} />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                                                        {cardName(item.card, language)}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {item.print !== null ? printLabel(item.print) : "Unknown print"}
                                                    </Typography>
                                                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                                                        <TextField
                                                            size="small"
                                                            type="number"
                                                            label="Qty"
                                                            value={item.quantity}
                                                            inputProps={{ min: 1 }}
                                                            onChange={(event) => {
                                                                const quantity = Number.parseInt(event.target.value, 10);
                                                                if (Number.isNaN(quantity) === false && quantity >= 1) {
                                                                    updateItem(item, { quantity });
                                                                }
                                                            }}
                                                            sx={{ width: 80 }}
                                                        />
                                                        <TextField
                                                            select
                                                            SelectProps={{ displayEmpty: true }}
                                                            InputLabelProps={{ shrink: true }}
                                                            size="small"
                                                            label="Condition"
                                                            value={item.condition ?? ""}
                                                            onChange={(event) => updateItem(item, { condition: event.target.value === "" ? null : (event.target.value as Condition) })}
                                                            sx={{ width: 140 }}
                                                        >
                                                            <MenuItem value="">-</MenuItem>
                                                            {CONDITIONS.map((option) => (
                                                                <MenuItem key={option} value={option}>
                                                                    {humanize(option)}
                                                                </MenuItem>
                                                            ))}
                                                        </TextField>
                                                        <TextField
                                                            select
                                                            SelectProps={{ displayEmpty: true }}
                                                            InputLabelProps={{ shrink: true }}
                                                            size="small"
                                                            label="Edition"
                                                            value={item.edition ?? ""}
                                                            onChange={(event) => updateItem(item, { edition: event.target.value === "" ? null : (event.target.value as Edition) })}
                                                            sx={{ width: 130 }}
                                                        >
                                                            <MenuItem value="">-</MenuItem>
                                                            {EDITIONS.map((option) => (
                                                                <MenuItem key={option} value={option}>
                                                                    {humanize(option)}
                                                                </MenuItem>
                                                            ))}
                                                        </TextField>
                                                    </Box>
                                                </TableCell>
                                                <TableCell sx={{ width: 90 }}>
                                                    <IconButton
                                                        size="small"
                                                        aria-label="Use as cover"
                                                        disabled={picture === undefined}
                                                        onClick={() => picture !== undefined && setInfo({ ...info, cover: { uuid: picture.uuid, artworkUrl: picture.artworkUrl } })}
                                                    >
                                                        {isCover ? <StarIcon fontSize="small" color="warning" /> : <StarBorderIcon fontSize="small" />}
                                                    </IconButton>
                                                    <IconButton size="small" aria-label="Remove" onClick={() => updateItem(item, null)}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Typography variant="caption" color="text.secondary" component="p">
                            Every change is saved automatically.
                        </Typography>
                    </Box>
                </Grid>
            </Grid>
            <AddItemDialog card={adding} onClose={() => setAdding(null)} onAdd={addItem} />
        </>
    );
}
