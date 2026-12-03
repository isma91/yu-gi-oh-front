import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    Alert,
    Box,
    Button,
    Grid,
    MenuItem,
    Pagination,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { SetApi } from "@/api";
import useRequest from "@/lib/useRequest";
import useQueryParams from "@/lib/useQueryParams";
import { formatDate } from "@/lib/format";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";

const SORTS = [
    { value: "", label: "Newest first" },
    { value: "releaseDate:asc", label: "Oldest first" },
    { value: "name:asc", label: "Name" },
    { value: "code:asc", label: "Code" },
    { value: "nbCard:desc", label: "Most cards" },
];

function SetSearchForm({ params, onSubmit }: { params: Record<string, string>; onSubmit: (params: Record<string, string>) => void }) {
    const [draft, setDraft] = useState(params);
    useEffect(() => setDraft(params), [params]);
    const field = (name: string, label: string, type: string = "text") => (
        <TextField
            size="small"
            fullWidth
            type={type}
            label={label}
            value={draft[name] ?? ""}
            InputLabelProps={type === "text" ? undefined : { shrink: true }}
            onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
        />
    );
    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(Object.entries(draft).filter(([key, value]) => value !== "" && key !== "page")));
    };
    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mb: 2 }}>
            <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                    {field("text", "Name or code")}
                </Grid>
                <Grid item xs={6} md={2}>
                    {field("releaseDateMin", "Released from", "date")}
                </Grid>
                <Grid item xs={6} md={2}>
                    {field("releaseDateMax", "Released to", "date")}
                </Grid>
                <Grid item xs={6} md={2}>
                    <TextField select SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }} size="small" fullWidth label="Sort" value={draft.sort ?? ""} onChange={(event) => setDraft({ ...draft, sort: event.target.value })}>
                        {SORTS.map((sort) => (
                            <MenuItem key={sort.value} value={sort.value}>
                                {sort.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Grid>
                <Grid item xs={6} md={2}>
                    <Button type="submit" variant="contained" fullWidth startIcon={<SearchIcon />}>
                        Search
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
}

function SetResult({ params, onParamsChange }: { params: Record<string, string>; onParamsChange: (params: Record<string, string>) => void }) {
    const body = { limit: "50", ...params };
    const { data, loading } = useRequest(JSON.stringify(body), () => SetApi.search(body));
    if (loading) {
        return <Loading />;
    }
    if (data === null) {
        return null;
    }
    if (data.total === 0) {
        return <Alert severity="info">No set found.</Alert>;
    }
    const nbPage = Math.ceil(data.total / data.limit);
    return (
        <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{`${data.total} sets`}</Typography>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Code</TableCell>
                            <TableCell align="right">Cards</TableCell>
                            <TableCell>Release</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.sets.map((set) => (
                            <TableRow key={set.id} hover>
                                <TableCell>
                                    <Link href={Routes.set(set.id, set.slugName)}>{set.name}</Link>
                                </TableCell>
                                <TableCell>{set.code ?? "-"}</TableCell>
                                <TableCell align="right">{set.nbCard}</TableCell>
                                <TableCell>{formatDate(set.releaseDate)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {nbPage > 1 ? (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                    <Pagination count={nbPage} page={data.page} color="primary" onChange={(_event, value) => onParamsChange({ ...params, page: String(value) })} />
                </Box>
            ) : null}
        </>
    );
}

export default function SetSearchPage() {
    const [params, setParams] = useQueryParams();
    return (
        <>
            <PageTitle title="Sets" />
            {params === null ? (
                <Loading />
            ) : (
                <>
                    <SetSearchForm params={params} onSubmit={setParams} />
                    <SetResult params={params} onParamsChange={setParams} />
                </>
            )}
        </>
    );
}
