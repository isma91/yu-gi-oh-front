import React, { useEffect, useState } from "react";
import { Avatar, Box, Grid, Paper, TextField, Typography } from "@mui/material";
import LoadingButton from "@/components/common/LoadingButton";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useSnackbar } from "notistack";
import { useAuth } from "@/lib/providers";

const NB_LOGIN_PICTURE = 7;

export default function LoginPage() {
    const { login } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [background, setBackground] = useState<string | null>(null);

    useEffect(() => {
        setBackground(`/static/images/login/${Math.floor(Math.random() * NB_LOGIN_PICTURE)}.jpg`);
    }, []);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);
        login(username.trim(), password).catch((error: Error) => {
            enqueueSnackbar(error.message, { variant: "error" });
            setLoading(false);
        });
    };

    const backgroundImage = background === null ? "none" : `url(${background})`;

    // Mobile: picture behind the form, desktop: picture in its own left column
    return (
        <Grid
            container
            sx={{ minHeight: "100vh", backgroundImage: { xs: backgroundImage, md: "none" }, backgroundSize: "cover", backgroundPosition: "center" }}
        >
            <Grid
                item
                xs={false}
                md={7}
                sx={{
                    position: "relative",
                    overflow: "hidden",
                    "&::before, &::after": { content: '""', position: "absolute", backgroundImage, backgroundPosition: "center", backgroundRepeat: "no-repeat" },
                    // The pictures are portrait: the whole picture over a blurred copy filling the column
                    "&::before": { inset: -40, backgroundSize: "cover", filter: "blur(24px) brightness(0.6)" },
                    "&::after": { inset: 32, backgroundSize: "contain", filter: "drop-shadow(0 0 20px rgba(0,0,0,0.6))" },
                }}
            />
            <Grid item xs={12} md={5} component={Paper} elevation={6} square sx={{ bgcolor: { xs: "rgba(255,255,255,0.85)", md: "background.paper" } }}>
                <Box sx={{ my: 8, mx: 4, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Avatar sx={{ m: 1, bgcolor: "primary.main" }}>
                        <LockOutlinedIcon />
                    </Avatar>
                    <Typography component="h1" variant="h5">
                        Yu-Gi-Oh!
                    </Typography>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: "100%" }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Username"
                            autoComplete="username"
                            autoFocus
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        <LoadingButton type="submit" fullWidth variant="contained" loading={loading} sx={{ mt: 3, mb: 2 }}>
                            Sign in
                        </LoadingButton>
                    </Box>
                </Box>
            </Grid>
        </Grid>
    );
}
