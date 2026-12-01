import React from "react";
import Head from "next/head";
import { Box, Divider, Typography } from "@mui/material";

type PageTitleProps = { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode };

export default function PageTitle({ title, subtitle, actions }: PageTitleProps) {
    return (
        <>
            <Head>
                <title>{`${title} - Yu-Gi-Oh!`}</title>
            </Head>
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 1 }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="h4" component="h1" sx={{ wordBreak: "break-word" }}>
                        {title}
                    </Typography>
                    {subtitle !== undefined ? (
                        <Typography variant="body2" color="text.secondary" component="div">
                            {subtitle}
                        </Typography>
                    ) : null}
                </Box>
                {actions !== undefined ? <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>{actions}</Box> : null}
            </Box>
            <Divider sx={{ mb: 3 }} />
        </>
    );
}
