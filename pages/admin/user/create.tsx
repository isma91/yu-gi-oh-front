import React, { useState } from "react";
import { useRouter } from "next/router";
import { Paper, TextField } from "@mui/material";
import { useSnackbar } from "notistack";
import { UserApi } from "@/api";
import { Routes } from "@/lib/routes";
import PageTitle from "@/components/common/PageTitle";
import LoadingButton from "@/components/common/LoadingButton";

export default function AdminUserCreatePage() {
    const router = useRouter();
    const { enqueueSnackbar } = useSnackbar();
    const [values, setValues] = useState({ username: "", password: "", confirmPassword: "" });
    const [loading, setLoading] = useState(false);
    const mismatch = values.confirmPassword !== "" && values.password !== values.confirmPassword;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);
        UserApi.create({ ...values, username: values.username.trim() })
            .then(() => {
                enqueueSnackbar("User created.", { variant: "success" });
                router.push(Routes.admin);
            })
            .catch((error: Error) => {
                enqueueSnackbar(error.message, { variant: "error" });
                setLoading(false);
            });
    };

    return (
        <>
            <PageTitle title="New user" />
            <Paper variant="outlined" component="form" onSubmit={submit} sx={{ p: 2, maxWidth: 480 }}>
                <TextField fullWidth required size="small" label="Username" value={values.username} onChange={(event) => setValues({ ...values, username: event.target.value })} sx={{ mb: 2 }} />
                <TextField
                    fullWidth
                    required
                    size="small"
                    type="password"
                    autoComplete="new-password"
                    label="Password"
                    value={values.password}
                    onChange={(event) => setValues({ ...values, password: event.target.value })}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    required
                    size="small"
                    type="password"
                    autoComplete="new-password"
                    label="Confirm the password"
                    value={values.confirmPassword}
                    error={mismatch}
                    helperText={mismatch ? "The passwords are different." : undefined}
                    onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })}
                    sx={{ mb: 2 }}
                />
                <LoadingButton type="submit" variant="contained" loading={loading} disabled={mismatch}>
                    Create the user
                </LoadingButton>
            </Paper>
        </>
    );
}
