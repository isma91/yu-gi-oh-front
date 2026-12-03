import React, { useState } from "react";
import { useRouter } from "next/router";
import { Alert, Box, Chip, FormControlLabel, Paper, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { UserApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { ApiError } from "@/api/client";
import { isAdminRole } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { queryString } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import SessionTable from "@/components/user/SessionTable";

function Hidden({ show, children }: { show: boolean; children: React.ReactNode }) {
    return <Box component="span" sx={{ filter: show ? "none" : "blur(5px)", userSelect: show ? "auto" : "none" }}>{children}</Box>;
}

export default function AdminUserPage() {
    const router = useRouter();
    const id = queryString(router.query.id);
    const { data: user, loading } = useRequest(id, () => (/^\d+$/.test(id ?? "") ? UserApi.adminInfo(Number(id)) : Promise.reject(new ApiError("User not found.", 404))));
    const [showSensitive, setShowSensitive] = useState(false);

    if (loading) {
        return <Loading />;
    }
    if (user === null) {
        return <Alert severity="error">User not found.</Alert>;
    }

    return (
        <>
            <PageTitle
                title={user.username}
                subtitle={
                    <>
                        {`Created ${formatDate(user.createdAt, true)} - updated ${formatDate(user.updatedAt, true)} `}
                        {isAdminRole(user.role) ? <Chip size="small" color="error" label="Admin" /> : null}
                    </>
                }
                actions={<FormControlLabel control={<Switch checked={showSensitive} onChange={(event) => setShowSensitive(event.target.checked)} />} label="Show ips and devices" />}
            />
            <Typography variant="h6" gutterBottom>{`Sessions (${user.userTokens.length})`}</Typography>
            <Box sx={{ mb: 3, filter: showSensitive ? "none" : "blur(5px)" }}>
                <SessionTable sessions={user.userTokens} />
            </Box>
            <Typography variant="h6" gutterBottom>{`Logins and refreshes (${user.userTrackings.length})`}</Typography>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Route</TableCell>
                            <TableCell>Ip</TableCell>
                            <TableCell>Browser</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {user.userTrackings.map((tracking) => (
                            <TableRow key={tracking.id} hover>
                                <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDate(tracking.createdAt, true)}</TableCell>
                                <TableCell>{tracking.route}</TableCell>
                                <TableCell>
                                    <Hidden show={showSensitive}>{String(tracking.info.ip ?? "-")}</Hidden>
                                </TableCell>
                                <TableCell sx={{ wordBreak: "break-word" }}>
                                    <Hidden show={showSensitive}>{String(tracking.info.HTTP_USER_AGENT ?? "-")}</Hidden>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    );
}
