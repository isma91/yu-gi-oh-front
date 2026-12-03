import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Button, Dialog, DialogContent, DialogTitle, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import MapIcon from "@mui/icons-material/Map";
import DeleteIcon from "@mui/icons-material/Delete";
import { formatDate } from "@/lib/format";
import { UserToken } from "@/types/user";

const SessionMap = dynamic(() => import("@/components/user/SessionMap"), { ssr: false });

type SessionTableProps = {
    sessions: UserToken[];
    onRevoke?: (session: UserToken) => void;
};

export default function SessionTable({ sessions, onRevoke }: SessionTableProps) {
    const [mapSession, setMapSession] = useState<UserToken | null>(null);
    return (
        <>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Started</TableCell>
                            <TableCell>Valid until</TableCell>
                            <TableCell>Ip</TableCell>
                            <TableCell>Location</TableCell>
                            <TableCell />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sessions.map((session) => (
                            <TableRow key={session.id} hover>
                                <TableCell>{formatDate(session.createdAt, true)}</TableCell>
                                <TableCell>{formatDate(session.refreshExpiresAt, true)}</TableCell>
                                <TableCell>{session.mostPreciseIp ?? session.ip ?? "-"}</TableCell>
                                <TableCell>{session.address ?? "-"}</TableCell>
                                <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                                    <Tooltip title="Show on a map">
                                        <span>
                                            <IconButton size="small" disabled={session.geoip === null || session.geoip === undefined} onClick={() => setMapSession(session)}>
                                                <MapIcon fontSize="small" />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                    {onRevoke !== undefined ? (
                                        <Tooltip title="Revoke this session">
                                            <IconButton size="small" color="error" onClick={() => onRevoke(session)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    ) : null}
                                </TableCell>
                            </TableRow>
                        ))}
                        {sessions.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5}>No session.</TableCell>
                            </TableRow>
                        ) : null}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog open={mapSession !== null} onClose={() => setMapSession(null)} fullWidth maxWidth="md">
                <DialogTitle>{mapSession?.address ?? "Session location"}</DialogTitle>
                <DialogContent>
                    {mapSession?.geoip ? (
                        <SessionMap
                            latitude={mapSession.geoip.latitude}
                            longitude={mapSession.geoip.longitude}
                            radius={mapSession.geoip.accuracy_radius}
                            text={mapSession.address ?? mapSession.ip ?? null}
                        />
                    ) : null}
                    <Button sx={{ mt: 1 }} onClick={() => setMapSession(null)}>
                        Close
                    </Button>
                </DialogContent>
            </Dialog>
        </>
    );
}
