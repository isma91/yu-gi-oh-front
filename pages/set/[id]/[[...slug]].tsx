import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Alert, Box, Card, CardActionArea, CardContent, Grid, MenuItem, TextField, Typography } from "@mui/material";
import { SetApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { ApiError } from "@/api/client";
import { useLanguage } from "@/lib/providers";
import { cardName, cardSlug } from "@/lib/card";
import { formatDate } from "@/lib/format";
import { queryString, Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import CardImage from "@/components/card/CardImage";

export default function SetInfoPage() {
    const router = useRouter();
    const { language } = useLanguage();
    const id = queryString(router.query.id);
    const { data: set, loading } = useRequest(id, () => (/^\d+$/.test(id ?? "") ? SetApi.info(Number(id)) : Promise.reject(new ApiError("Set not found.", 404))));
    const [printLanguage, setPrintLanguage] = useState("all");

    const languages = useMemo(() => [...new Set((set?.prints ?? []).map((print) => print.language))], [set]);
    const prints = useMemo(
        () =>
            (set?.prints ?? [])
                .filter((print) => printLanguage === "all" || print.language === printLanguage)
                .sort((a, b) => (a.code ?? "").localeCompare(b.code ?? "", undefined, { numeric: true })),
        [set, printLanguage]
    );

    if (loading) {
        return <Loading />;
    }
    if (set === null) {
        return <Alert severity="error">Set not found.</Alert>;
    }

    return (
        <>
            <PageTitle
                title={set.name}
                subtitle={`${set.code ?? "No code"} - ${set.nbCard} cards - released on ${formatDate(set.releaseDate)}`}
                actions={
                    languages.length > 1 ? (
                        <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" label="Language" value={printLanguage} onChange={(event) => setPrintLanguage(event.target.value)} sx={{ minWidth: 140 }}>
                            <MenuItem value="all">All</MenuItem>
                            {languages.map((lang) => (
                                <MenuItem key={lang} value={lang}>
                                    {lang.toUpperCase()}
                                </MenuItem>
                            ))}
                        </TextField>
                    ) : undefined
                }
            />
            <Grid container spacing={2}>
                {prints.map((print) => {
                    const name = cardName(print.card, language);
                    return (
                        <Grid key={print.id} item xs={6} sm={4} md={3} lg={2}>
                            <Card sx={{ height: "100%" }}>
                                <CardActionArea component={Link} href={Routes.card(print.card.uuid, cardSlug(print.card))} sx={{ height: "100%" }}>
                                    <Box sx={{ p: 1 }}>
                                        <CardImage src={print.card.pictures[0]?.pictureUrl} alt={name} />
                                    </Box>
                                    <CardContent sx={{ pt: 0 }}>
                                        <Typography variant="subtitle2" noWrap title={name}>
                                            {name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" component="p">
                                            {`${print.code ?? "-"} - ${print.language.toUpperCase()}`}
                                        </Typography>
                                        <Typography variant="caption" component="p">
                                            {print.rarity?.name ?? "-"}
                                        </Typography>
                                    </CardContent>
                                </CardActionArea>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>
        </>
    );
}
