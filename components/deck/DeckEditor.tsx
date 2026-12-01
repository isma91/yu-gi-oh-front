import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Alert, Box, Grid, IconButton, List, ListItem, ListItemAvatar, ListItemText, MenuItem, Paper, TextField, Tooltip, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { useSnackbar } from "notistack";
import { DeckApi, DeckBody } from "@/api";
import { useLanguage } from "@/lib/providers";
import { cardName, compareCards, defaultZone } from "@/lib/card";
import { humanize } from "@/lib/format";
import { validationMessage } from "@/lib/deck";
import useAutoSave from "@/lib/useAutoSave";
import { Routes } from "@/lib/routes";
import CardSearch from "@/components/card/CardSearch";
import { SearchParams } from "@/components/card/CardSearchForm";
import CardImage from "@/components/card/CardImage";
import EditorHeader, { EditorInfo } from "@/components/common/EditorHeader";
import AutoSaveBar from "@/components/common/AutoSaveBar";
import { CardSearch as CardSearchType } from "@/types/card";
import { DECK_ZONES, DeckInfo, DeckValidationError, DeckZone } from "@/types/deck";

type Entry = { card: CardSearchType; zone: DeckZone; quantity: number; pictureIndex: number };

function entriesFromDeck(deck: DeckInfo): Entry[] {
    return deck.deckCards.map((deckCard) => ({
        card: deckCard.card,
        zone: deckCard.zone,
        quantity: deckCard.quantity,
        pictureIndex: Math.max(0, deckCard.card.pictures.findIndex((picture) => picture.uuid === deckCard.picture?.uuid)),
    }));
}

export default function DeckEditor({ deck }: { deck?: DeckInfo }) {
    const router = useRouter();
    const { language } = useLanguage();
    const { enqueueSnackbar } = useSnackbar();
    const [info, setInfo] = useState<EditorInfo>({
        name: deck?.name ?? "",
        description: deck?.description ?? "",
        isPublic: deck?.isPublic ?? false,
        cover: deck?.picture ? { uuid: deck.picture.uuid, artworkUrl: deck.picture.artworkUrl } : null,
    });
    const [entries, setEntries] = useState<Entry[]>(deck !== undefined ? entriesFromDeck(deck) : []);
    const [params, setParams] = useState<SearchParams>({});
    const uuid = useRef<string | null>(deck?.uuid ?? null);
    const [validation, setValidation] = useState<DeckValidationError[] | null>(deck?.validation.errors ?? null);

    const byZone = useMemo(
        () =>
            DECK_ZONES.map((zone) => ({
                zone,
                entries: entries.filter((entry) => entry.zone === zone).sort((a, b) => compareCards(a.card, b.card, language)),
            })),
        [entries, language]
    );

    const update = (target: Entry, changes: Partial<Entry> | null) => {
        setEntries((current) => {
            if (changes === null || (changes.quantity !== undefined && changes.quantity <= 0)) {
                return current.filter((entry) => entry !== target);
            }
            const moved = { ...target, ...changes };
            const twin = current.find((entry) => entry !== target && entry.card.uuid === moved.card.uuid && entry.zone === moved.zone);
            if (twin !== undefined) {
                return current.filter((entry) => entry !== target).map((entry) => (entry === twin ? { ...twin, quantity: twin.quantity + moved.quantity } : entry));
            }
            return current.map((entry) => (entry === target ? moved : entry));
        });
    };

    const addCard = (card: CardSearchType) => {
        const zone = defaultZone(card);
        setEntries((current) => {
            const existing = current.find((entry) => entry.card.uuid === card.uuid && entry.zone === zone);
            if (existing !== undefined) {
                return current.map((entry) => (entry === existing ? { ...entry, quantity: entry.quantity + 1 } : entry));
            }
            return [...current, { card, zone, quantity: 1, pictureIndex: 0 }];
        });
        const firstPicture = card.pictures[0];
        if (firstPicture !== undefined) {
            setInfo((current) => (current.cover !== null ? current : { ...current, cover: { uuid: firstPicture.uuid, artworkUrl: firstPicture.artworkUrl } }));
        }
        enqueueSnackbar(`${cardName(card, language)} added to the ${humanize(zone).toLowerCase()}.`, { variant: "success", autoHideDuration: 1500 });
    };

    const body = useMemo((): DeckBody | null => {
        if (info.name.trim() === "") {
            return null;
        }
        return {
            name: info.name.trim(),
            description: info.description.trim(),
            isPublic: info.isPublic,
            picture: info.cover?.uuid ?? null,
            cards: entries.map((entry) => ({
                card: entry.card.uuid,
                zone: entry.zone,
                quantity: entry.quantity,
                picture: entry.card.pictures[entry.pictureIndex]?.uuid ?? null,
            })),
        };
    }, [info, entries]);

    const save = async (value: DeckBody) => {
        if (uuid.current === null) {
            const created = await DeckApi.create(value);
            uuid.current = created.uuid;
            setValidation(created.validation.errors);
            router.replace({ pathname: router.pathname }, Routes.deckEdit(created.uuid), { shallow: true });
        } else {
            setValidation((await DeckApi.edit(uuid.current, value)).validation.errors);
        }
    };
    const autoSave = useAutoSave(body, save);

    const nameFromUuid = (cardUuid: string) => {
        const found = entries.find((entry) => entry.card.uuid === cardUuid);
        return found !== undefined ? cardName(found.card, language) : "A card";
    };

    return (
        <>
            <AutoSaveBar entity="deck" pageHref={() => (uuid.current === null ? null : Routes.deck(uuid.current))} {...autoSave} />
            <EditorHeader info={info} onChange={setInfo} entity="deck" />
            <Grid container spacing={2}>
                <Grid item xs={12} md={7}>
                    <Typography variant="h6" gutterBottom>
                        Add cards (click a card)
                    </Typography>
                    <CardSearch params={params} onParamsChange={setParams} onCardClick={addCard} limit={18} columns={{ xs: 6, sm: 4, md: 4, lg: 3 }} />
                </Grid>
                <Grid item xs={12} md={5}>
                    <Box sx={{ position: { md: "sticky" }, top: 16 }}>
                        {byZone.map(({ zone, entries: zoneEntries }) => (
                            <Paper key={zone} variant="outlined" sx={{ mb: 2 }}>
                                <Typography variant="subtitle1" sx={{ px: 2, pt: 1, fontWeight: "bold" }}>
                                    {`${humanize(zone)} (${zoneEntries.reduce((sum, entry) => sum + entry.quantity, 0)})`}
                                </Typography>
                                <List dense sx={{ maxHeight: 360, overflowY: "auto" }}>
                                    {zoneEntries.length === 0 ? (
                                        <ListItem>
                                            <ListItemText secondary="Empty" />
                                        </ListItem>
                                    ) : null}
                                    {zoneEntries.map((entry) => {
                                        const picture = entry.card.pictures[entry.pictureIndex];
                                        const isCover = picture !== undefined && info.cover?.uuid === picture.uuid;
                                        return (
                                            <ListItem key={`${entry.card.uuid}-${entry.zone}`} sx={{ gap: 1, flexWrap: "wrap" }}>
                                                <ListItemAvatar sx={{ minWidth: 44 }}>
                                                    <Tooltip title={entry.card.pictures.length > 1 ? "Change the artwork" : ""}>
                                                        <Box
                                                            sx={{ width: 40, cursor: entry.card.pictures.length > 1 ? "pointer" : "default" }}
                                                            onClick={() => update(entry, { pictureIndex: (entry.pictureIndex + 1) % entry.card.pictures.length })}
                                                        >
                                                            <CardImage src={picture?.pictureSmallUrl} alt={cardName(entry.card, language)} />
                                                        </Box>
                                                    </Tooltip>
                                                </ListItemAvatar>
                                                <ListItemText primary={cardName(entry.card, language)} sx={{ flex: "1 1 120px" }} />
                                                <IconButton size="small" onClick={() => update(entry, { quantity: entry.quantity - 1 })} aria-label="Remove one">
                                                    <RemoveIcon fontSize="small" />
                                                </IconButton>
                                                <Typography>{entry.quantity}</Typography>
                                                <IconButton size="small" onClick={() => update(entry, { quantity: entry.quantity + 1 })} aria-label="Add one">
                                                    <AddIcon fontSize="small" />
                                                </IconButton>
                                                <TextField
                                                    select
                                                    SelectProps={{ displayEmpty: true }}
                                                    InputLabelProps={{ shrink: true }}
                                                    size="small"
                                                    value={entry.zone}
                                                    onChange={(event) => update(entry, { zone: event.target.value as DeckZone })}
                                                    sx={{ width: 120 }}
                                                >
                                                    {DECK_ZONES.map((option) => (
                                                        <MenuItem key={option} value={option}>
                                                            {humanize(option)}
                                                        </MenuItem>
                                                    ))}
                                                </TextField>
                                                <IconButton
                                                    size="small"
                                                    aria-label="Use as cover"
                                                    disabled={picture === undefined}
                                                    onClick={() => picture !== undefined && setInfo({ ...info, cover: { uuid: picture.uuid, artworkUrl: picture.artworkUrl } })}
                                                >
                                                    {isCover ? <StarIcon fontSize="small" color="warning" /> : <StarBorderIcon fontSize="small" />}
                                                </IconButton>
                                            </ListItem>
                                        );
                                    })}
                                </List>
                            </Paper>
                        ))}
                        {validation !== null && autoSave.status === "saved" ? (
                            validation.length === 0 ? (
                                <Alert severity="success">This deck follows the rules.</Alert>
                            ) : (
                                <Alert severity="warning">
                                    {validation.map((error, index) => (
                                        <div key={index}>{validationMessage(error, nameFromUuid)}</div>
                                    ))}
                                </Alert>
                            )
                        ) : null}
                        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
                            Every change is saved automatically, a deck breaking the rules is saved anyway.
                        </Typography>
                    </Box>
                </Grid>
            </Grid>
        </>
    );
}
