import Link from "next/link";
import Head from "next/head";
import { Box, Button, Typography } from "@mui/material";
import { Routes } from "@/lib/routes";

export default function NotFoundPage() {
    return (
        <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, p: 2, textAlign: "center" }}>
            <Head>
                <title>Page not found - Yu-Gi-Oh!</title>
            </Head>
            <Typography variant="h1" color="primary">
                404
            </Typography>
            <Typography variant="h5">This card is not in your deck.</Typography>
            <Button component={Link} href={Routes.home} variant="contained">
                Back to the home page
            </Button>
        </Box>
    );
}
