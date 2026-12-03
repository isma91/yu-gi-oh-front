import { Box, CircularProgress } from "@mui/material";

export default function Loading({ fullPage = false }: { fullPage?: boolean }) {
    return (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 4, minHeight: fullPage ? "100vh" : undefined }}>
            <CircularProgress />
        </Box>
    );
}
