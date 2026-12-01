import React, { useState } from "react";
import { Box, Grid, Paper, TextField, Typography } from "@mui/material";
import { useSnackbar } from "notistack";
import { UserApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useAuth } from "@/lib/providers";
import PageTitle from "@/components/common/PageTitle";
import Loading from "@/components/common/Loading";
import LoadingButton from "@/components/common/LoadingButton";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import SessionTable from "@/components/user/SessionTable";
import { UserToken } from "@/types/user";

function UsernameForm() {
    const { session, updateUsername } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [username, setUsername] = useState(session?.username ?? "");
    const [loading, setLoading] = useState(false);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const newUsername = username.trim();
        setLoading(true);
        UserApi.editUsername(newUsername)
            .then(() => {
                updateUsername(newUsername);
                enqueueSnackbar("Username updated.", { variant: "success" });
            })
            .catch((error: Error) => enqueueSnackbar(error.message, { variant: "error" }))
            .finally(() => setLoading(false));
    };

    return (
        <Paper variant="outlined" component="form" onSubmit={submit} sx={{ p: 2, height: "100%" }}>
            <Typography variant="h6" gutterBottom>
                Username
            </Typography>
            <TextField fullWidth required size="small" label="Username" value={username} onChange={(event) => setUsername(event.target.value)} />
            <LoadingButton type="submit" variant="contained" loading={loading} sx={{ mt: 2 }} disabled={username.trim() === "" || username.trim() === session?.username}>
                Change my username
            </LoadingButton>
        </Paper>
    );
}

function PasswordForm({ onChanged }: { onChanged: () => void }) {
    const { enqueueSnackbar } = useSnackbar();
    const [values, setValues] = useState({ currentPassword: "", password: "", confirmPassword: "" });
    const [loading, setLoading] = useState(false);
    const mismatch = values.confirmPassword !== "" && values.password !== values.confirmPassword;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);
        UserApi.editPassword(values)
            .then(() => {
                enqueueSnackbar("Password changed, your other sessions are logged out.", { variant: "success" });
                setValues({ currentPassword: "", password: "", confirmPassword: "" });
                onChanged();
            })
            .catch((error: Error) => enqueueSnackbar(error.message, { variant: "error" }))
            .finally(() => setLoading(false));
    };

    const field = (name: keyof typeof values, label: string, autoComplete: string) => (
        <TextField
            fullWidth
            required
            size="small"
            type="password"
            label={label}
            autoComplete={autoComplete}
            value={values[name]}
            error={name === "confirmPassword" && mismatch}
            helperText={name === "confirmPassword" && mismatch ? "The passwords are different." : undefined}
            onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            sx={{ mb: 2 }}
        />
    );

    return (
        <Paper variant="outlined" component="form" onSubmit={submit} sx={{ p: 2, height: "100%" }}>
            <Typography variant="h6" gutterBottom>
                Password
            </Typography>
            {field("currentPassword", "Current password", "current-password")}
            {field("password", "New password", "new-password")}
            {field("confirmPassword", "Confirm the new password", "new-password")}
            <LoadingButton type="submit" variant="contained" loading={loading} disabled={mismatch}>
                Change my password
            </LoadingButton>
        </Paper>
    );
}

export default function SettingPage() {
    const { enqueueSnackbar } = useSnackbar();
    const sessions = useRequest("sessions", UserApi.sessions);
    const [toRevoke, setToRevoke] = useState<UserToken | null>(null);
    const [revoking, setRevoking] = useState(false);

    const revoke = () => {
        if (toRevoke === null) {
            return;
        }
        setRevoking(true);
        UserApi.revokeSession(toRevoke.id)
            .then(() => {
                enqueueSnackbar("Session revoked.", { variant: "success" });
                sessions.reload();
            })
            .catch((error: Error) => enqueueSnackbar(error.message, { variant: "error" }))
            .finally(() => {
                setRevoking(false);
                setToRevoke(null);
            });
    };

    return (
        <>
            <PageTitle title="Setting" />
            <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                    <UsernameForm />
                </Grid>
                <Grid item xs={12} md={6}>
                    <PasswordForm onChanged={sessions.reload} />
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                        My sessions
                    </Typography>
                    <Box>{sessions.loading ? <Loading /> : <SessionTable sessions={sessions.data ?? []} onRevoke={setToRevoke} />}</Box>
                </Grid>
            </Grid>
            <ConfirmDialog
                open={toRevoke !== null}
                title="Revoke this session?"
                text="The device using it will be logged out. If it is this browser, you will be logged out too."
                confirmLabel="Revoke"
                danger
                loading={revoking}
                onConfirm={revoke}
                onClose={() => setToRevoke(null)}
            />
        </>
    );
}
