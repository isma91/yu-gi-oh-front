import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Alert, Box, Button, Card, CardActionArea, CardContent, CardMedia, Chip, Grid, MenuItem, Pagination, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import useRequest from "@/lib/useRequest";
import useQueryParams from "@/lib/useQueryParams";
import { pictureUrl } from "@/api/client";
import { formatDate, plural } from "@/lib/format";
import Loading from "@/components/common/Loading";
import { Page } from "@/types/api";
import { ListItem } from "@/types/deck";

const SORTS = [
    { value: "", label: "Last updated" },
    { value: "name:asc", label: "Name" },
    { value: "createdAt:desc", label: "Newest" },
    { value: "createdAt:asc", label: "Oldest" },
];

type ItemListProps = {
    entity: string;
    search: (body: Record<string, string>) => Promise<Page & { items: ListItem[] }>;
    href: (uuid: string) => string;
};

export function ItemGrid({ items, href, entity }: { items: ListItem[]; href: (uuid: string) => string; entity: string }) {
    return (
        <Grid container spacing={2}>
            {items.map((item) => (
                <Grid key={item.uuid} item xs={12} sm={6} md={4} lg={3}>
                    <Card sx={{ height: "100%" }}>
                        <CardActionArea component={Link} href={href(item.uuid)} sx={{ height: "100%" }}>
                            <CardMedia component="img" height="160" image={pictureUrl(item.picture?.artworkUrl)} alt={item.name} sx={{ objectFit: "cover" }} />
                            <CardContent>
                                <Typography variant="subtitle1" sx={{ fontWeight: "bold" }} noWrap title={item.name}>
                                    {item.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {`${plural(item.nbCard, "card")} - updated ${formatDate(item.updatedAt)}`}
                                </Typography>
                                <Chip size="small" sx={{ mt: 1 }} label={item.isPublic ? "Public" : "Private"} color={item.isPublic ? "success" : "default"} />
                            </CardContent>
                        </CardActionArea>
                    </Card>
                </Grid>
            ))}
            {items.length === 0 ? (
                <Grid item xs={12}>
                    <Alert severity="info">{`No ${entity} found.`}</Alert>
                </Grid>
            ) : null}
        </Grid>
    );
}

export default function ItemList({ entity, search, href }: ItemListProps) {
    const [params, setParams] = useQueryParams();
    const [text, setText] = useState("");
    const body = params === null ? null : { sort: "updatedAt:desc", limit: "24", ...params };
    const { data, loading } = useRequest(body === null ? null : JSON.stringify(body), () => search(body as Record<string, string>));

    useEffect(() => setText(params?.text ?? ""), [params?.text]);

    if (params === null) {
        return <Loading />;
    }

    const update = (changes: Record<string, string>) => {
        const next: Record<string, string> = { ...params, ...changes };
        delete next.page;
        if (changes.page !== undefined) {
            next.page = changes.page;
        }
        setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value !== "")));
    };
    const nbPage = data === null ? 0 : Math.ceil(data.total / data.limit);

    return (
        <>
            <Box
                component="form"
                onSubmit={(event: React.FormEvent) => {
                    event.preventDefault();
                    update({ text: text.trim() });
                }}
                sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2 }}
            >
                <TextField size="small" label="Name" value={text} onChange={(event) => setText(event.target.value)} sx={{ flexGrow: 1, minWidth: 200 }} />
                <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" label="Sort" value={params.sort ?? ""} onChange={(event) => update({ sort: event.target.value })} sx={{ minWidth: 160 }}>
                    {SORTS.map((sort) => (
                        <MenuItem key={sort.value} value={sort.value}>
                            {sort.label}
                        </MenuItem>
                    ))}
                </TextField>
                <Button type="submit" variant="contained" startIcon={<SearchIcon />}>
                    Search
                </Button>
            </Box>
            {loading ? <Loading /> : data !== null ? <ItemGrid items={data.items} href={href} entity={entity} /> : null}
            {nbPage > 1 && data !== null ? (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                    <Pagination count={nbPage} page={data.page} color="primary" onChange={(_event, value) => update({ page: String(value) })} />
                </Box>
            ) : null}
        </>
    );
}
