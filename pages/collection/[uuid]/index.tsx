import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Alert, Box, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { CollectionApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth, useLanguage } from "@/lib/providers";
import { cardName, cardSlug } from "@/lib/card";
import { collectionToBody } from "@/lib/collection";
import { formatDate, humanize, plural } from "@/lib/format";
import { queryString, Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import OwnerActions from "@/components/common/OwnerActions";
import CardImage from "@/components/card/CardImage";

export default function CollectionInfoPage() {
    const router = useRouter();
    const { session } = useAuth();
    const { language } = useLanguage();
    const uuid = queryString(router.query.uuid);
    const { data: collection, loading, setData } = useRequest(uuid, () => CollectionApi.info(uuid as string));
    const [filter, setFilter] = useState("");

    const items = useMemo(() => {
        const text = filter.trim().toLowerCase();
        return (collection?.items ?? [])
            .filter((item) => text === "" || cardName(item.card, language).toLowerCase().includes(text) || (item.print?.code ?? "").toLowerCase().includes(text))
            .sort((a, b) => cardName(a.card, language).localeCompare(cardName(b.card, language)));
    }, [collection, filter, language]);

    if (loading) {
        return <Loading />;
    }
    if (collection === null) {
        return <Alert severity="error">Collection not found.</Alert>;
    }

    const isOwner = collection.username === session?.username;
    const total = collection.items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <>
            <PageTitle
                title={collection.name}
                subtitle={
                    <>
                        {`By ${collection.username} - ${plural(total, "card")} - updated ${formatDate(collection.updatedAt)} `}
                        <Chip size="small" label={collection.isPublic ? "Public" : "Private"} color={collection.isPublic ? "success" : "default"} />
                    </>
                }
                actions={
                    isOwner ? (
                        <OwnerActions
                            entity="collection"
                            name={collection.name}
                            isPublic={collection.isPublic}
                            editHref={Routes.collectionEdit(collection.uuid)}
                            onTogglePublic={() => CollectionApi.edit(collection.uuid, collectionToBody(collection, { isPublic: !collection.isPublic })).then(setData)}
                            onDelete={() => CollectionApi.delete(collection.uuid).then(() => router.push(Routes.collectionList))}
                        />
                    ) : undefined
                }
            />
            {collection.description !== null ? <Typography sx={{ whiteSpace: "pre-line", mb: 2 }}>{collection.description}</Typography> : null}
            <Box sx={{ mb: 2 }}>
                <TextField size="small" label="Filter by name or code" value={filter} onChange={(event) => setFilter(event.target.value)} />
            </Box>
            {items.length === 0 ? (
                <Alert severity="info">No card.</Alert>
            ) : (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell />
                                <TableCell>Card</TableCell>
                                <TableCell>Print</TableCell>
                                <TableCell>Rarity</TableCell>
                                <TableCell align="right">Qty</TableCell>
                                <TableCell>Condition</TableCell>
                                <TableCell>Edition</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item, index) => {
                                const name = cardName(item.card, language);
                                return (
                                    <TableRow key={item.id ?? index} hover>
                                        <TableCell sx={{ width: 56 }}>
                                            <CardImage src={item.card.pictures[0]?.pictureSmallUrl} alt={name} />
                                        </TableCell>
                                        <TableCell>
                                            <Link href={Routes.card(item.card.uuid, cardSlug(item.card))}>{name}</Link>
                                        </TableCell>
                                        <TableCell>
                                            {item.print === null ? (
                                                "Unknown"
                                            ) : (
                                                <>
                                                    {`${item.print.code ?? "-"} (${item.print.language.toUpperCase()})`}
                                                    {item.print.set ? (
                                                        <Typography variant="caption" component="p">
                                                            <Link href={Routes.set(item.print.set.id, item.print.set.slugName)}>{item.print.set.name}</Link>
                                                        </Typography>
                                                    ) : null}
                                                </>
                                            )}
                                        </TableCell>
                                        <TableCell>{item.print?.rarity?.name ?? "-"}</TableCell>
                                        <TableCell align="right">{item.quantity}</TableCell>
                                        <TableCell>{item.condition !== null ? humanize(item.condition) : "-"}</TableCell>
                                        <TableCell>{item.edition !== null ? humanize(item.edition) : "-"}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </>
    );
}
