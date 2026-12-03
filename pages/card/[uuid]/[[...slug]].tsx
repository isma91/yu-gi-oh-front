import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Chip,
    Grid,
    Paper,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { CardApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useLanguage } from "@/lib/providers";
import { cardKind, cardName, isMonster, refName } from "@/lib/card";
import { formatDate } from "@/lib/format";
import { queryString, Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import CardImage from "@/components/card/CardImage";
import { Language } from "@/types/api";
import { CardInfo } from "@/types/card";

function InfoBox({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <Paper variant="outlined" sx={{ p: 1.5, height: "100%" }}>
            <Typography variant="caption" color="text.secondary" component="p">
                {label}
            </Typography>
            <Box sx={{ fontSize: "1.05rem" }}>{children}</Box>
        </Paper>
    );
}

function details(card: CardInfo, language: Language): Array<[string, React.ReactNode]> {
    const rows: Array<[string, React.ReactNode]> = [["Kind", cardKind(card, language)]];
    if (card.attribute !== null) {
        rows.push(["Attribute", refName(card.attribute, language)]);
    }
    if (card.type !== null) {
        rows.push(["Type", refName(card.type, language)]);
    }
    if (card.level !== null) {
        rows.push(["Level", card.level]);
    }
    if (card.rank !== null) {
        rows.push(["Rank", card.rank]);
    }
    if (card.linkRating !== null) {
        rows.push(["Link rating", card.linkRating]);
    }
    if (card.pendulumScale !== null) {
        rows.push(["Pendulum scale", card.pendulumScale]);
    }
    if (isMonster(card)) {
        rows.push(["ATK", card.isAtkUnknown ? "?" : (card.atk ?? "-")]);
        if (card.linkRating === null) {
            rows.push(["DEF", card.isDefUnknown ? "?" : (card.def ?? "-")]);
        }
    }
    if (card.linkArrows.length > 0) {
        rows.push(["Link arrows", card.linkArrows.map((arrow) => refName(arrow, language)).join(", ")]);
    }
    rows.push(["TCG release", formatDate(card.tcgReleaseDate)]);
    rows.push(["OCG release", formatDate(card.ocgReleaseDate)]);
    return rows;
}

function CardTexts({ card }: { card: CardInfo }) {
    const { language } = useLanguage();
    const available = (["en", "fr"] as Language[]).filter((lang) => card.translations[lang] !== undefined);
    const [selected, setSelected] = useState<Language | null>(null);
    const current = selected ?? (available.includes(language) ? language : available[0]);
    const text = current === undefined ? undefined : card.translations[current];
    if (text === undefined) {
        return <Alert severity="info">No text for this card.</Alert>;
    }
    return (
        <Paper variant="outlined">
            <Tabs value={current} onChange={(_event, value: Language) => setSelected(value)}>
                {available.map((lang) => (
                    <Tab key={lang} value={lang} label={lang === "en" ? "English" : "Français"} />
                ))}
            </Tabs>
            <Box sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                    {text.name}
                </Typography>
                {text.pendulumDescription ? (
                    <>
                        <Typography variant="subtitle2">Pendulum effect</Typography>
                        <Typography sx={{ whiteSpace: "pre-line", mb: 2 }}>{text.pendulumDescription}</Typography>
                        <Typography variant="subtitle2">Monster effect</Typography>
                    </>
                ) : null}
                <Typography sx={{ whiteSpace: "pre-line" }}>{text.description ?? "-"}</Typography>
            </Box>
        </Paper>
    );
}

export default function CardInfoPage() {
    const router = useRouter();
    const { language } = useLanguage();
    const uuid = queryString(router.query.uuid);
    const { data: card, loading } = useRequest(uuid, () => CardApi.info(uuid as string));
    const [pictureIndex, setPictureIndex] = useState(0);

    if (loading) {
        return <Loading />;
    }
    if (card === null) {
        return <Alert severity="error">Card not found.</Alert>;
    }

    const name = cardName(card, language);
    const otherName = cardName(card, language === "en" ? "fr" : "en");
    const picture = card.pictures[pictureIndex] ?? card.pictures[0];
    const prints = [...card.prints].sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""));

    return (
        <>
            <PageTitle title={name} subtitle={otherName !== name ? otherName : undefined} />
            {card.removedAt !== null ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                    {`This card is no longer in the source database since ${formatDate(card.removedAt)}.`}
                </Alert>
            ) : null}
            <Grid container spacing={3}>
                <Grid item xs={12} sm={5} md={4} lg={3}>
                    <CardImage src={picture?.pictureUrl} alt={name} zoom />
                    {card.pictures.length > 1 ? (
                        <Grid container spacing={1} sx={{ mt: 1 }}>
                            {card.pictures.map((other, index) => (
                                <Grid key={other.uuid} item xs={3}>
                                    <Box
                                        onClick={() => setPictureIndex(index)}
                                        sx={{ cursor: "pointer", outline: index === pictureIndex ? "2px solid" : "none", outlineColor: "primary.main", borderRadius: 1 }}
                                    >
                                        <CardImage src={other.pictureSmallUrl} alt={`${name} artwork ${index + 1}`} />
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    ) : null}
                </Grid>
                <Grid item xs={12} sm={7} md={8} lg={9}>
                    <Grid container spacing={1.5}>
                        {details(card, language).map(([label, value]) => (
                            <Grid key={label} item xs={6} md={4} lg={3}>
                                <InfoBox label={label}>{value}</InfoBox>
                            </Grid>
                        ))}
                    </Grid>
                    {card.archetypes.length > 0 || card.formats.length > 0 ? (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                            {card.archetypes.map((archetype) => (
                                <Chip
                                    key={`archetype-${archetype.id}`}
                                    label={archetype.name}
                                    color="primary"
                                    component={Link}
                                    href={{ pathname: Routes.cardSearch, query: { archetype: archetype.id } }}
                                    clickable
                                />
                            ))}
                            {card.formats.map((format) => (
                                <Chip key={`format-${format.id}`} label={format.name} variant="outlined" />
                            ))}
                        </Box>
                    ) : null}
                    <Box sx={{ mt: 2 }}>
                        <CardTexts card={card} />
                    </Box>
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="h5" gutterBottom>
                        {`Prints (${prints.length})`}
                    </Typography>
                    {prints.length === 0 ? (
                        <Alert severity="info">No print known for this card.</Alert>
                    ) : (
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Set</TableCell>
                                        <TableCell>Code</TableCell>
                                        <TableCell>Rarity</TableCell>
                                        <TableCell>Language</TableCell>
                                        <TableCell>Release</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {prints.map((print) => (
                                        <TableRow key={print.id} hover>
                                            <TableCell>
                                                {print.set ? <Link href={Routes.set(print.set.id, print.set.slugName)}>{print.set.name}</Link> : "-"}
                                            </TableCell>
                                            <TableCell>{print.code ?? "-"}</TableCell>
                                            <TableCell>{print.rarity?.name ?? "-"}</TableCell>
                                            <TableCell>{print.language.toUpperCase()}</TableCell>
                                            <TableCell>{formatDate(print.releaseDate)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Grid>
                {card.textHistories.length > 0 ? (
                    <Grid item xs={12}>
                        <Accordion>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <Typography>{`Previous texts (${card.textHistories.length})`}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                {card.textHistories.map((history, index) => (
                                    <Box key={index} sx={{ mb: 2 }}>
                                        <Typography variant="subtitle2">{`${history.language.toUpperCase()} - replaced on ${formatDate(history.replacedAt)}`}</Typography>
                                        {history.name !== null ? <Typography>{history.name}</Typography> : null}
                                        {history.pendulumDescription !== null ? (
                                            <Typography sx={{ whiteSpace: "pre-line" }} color="text.secondary">
                                                {history.pendulumDescription}
                                            </Typography>
                                        ) : null}
                                        {history.description !== null ? (
                                            <Typography sx={{ whiteSpace: "pre-line" }} color="text.secondary">
                                                {history.description}
                                            </Typography>
                                        ) : null}
                                    </Box>
                                ))}
                            </AccordionDetails>
                        </Accordion>
                    </Grid>
                ) : null}
                <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">
                        {`Konami id: ${card.konamiId ?? "-"} / YGOPRODeck id: ${card.ygoprodeckId ?? "-"}`}
                    </Typography>
                </Grid>
            </Grid>
        </>
    );
}
