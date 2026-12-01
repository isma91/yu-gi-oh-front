import Link from "next/link";
import { Button, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { UserApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { isAdminRole } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";

export default function AdminPage() {
    const { data: users, loading } = useRequest("users", UserApi.all);
    return (
        <>
            <PageTitle
                title="Users"
                actions={
                    <Button component={Link} href={Routes.adminUserCreate} variant="contained" startIcon={<PersonAddIcon />}>
                        New user
                    </Button>
                }
            />
            {loading ? (
                <Loading />
            ) : (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Username</TableCell>
                                <TableCell>Role</TableCell>
                                <TableCell align="right">Sessions</TableCell>
                                <TableCell>Created</TableCell>
                                <TableCell>Updated</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(users ?? []).map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>
                                        <Link href={Routes.adminUser(user.id)}>{user.username}</Link>
                                    </TableCell>
                                    <TableCell>
                                        {isAdminRole(user.role) ? <Chip size="small" color="error" label="Admin" /> : "User"}
                                    </TableCell>
                                    <TableCell align="right">{user.userTokenCount}</TableCell>
                                    <TableCell>{formatDate(user.createdAt, true)}</TableCell>
                                    <TableCell>{formatDate(user.updatedAt, true)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </>
    );
}
