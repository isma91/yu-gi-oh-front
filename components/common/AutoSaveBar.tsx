import React, { useState } from "react";
import { useRouter } from "next/router";
import { Alert, Box, Button, Chip, CircularProgress } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import ErrorIcon from "@mui/icons-material/Error";
import LoadingButton from "@/components/common/LoadingButton";
import { SaveStatus } from "@/lib/useAutoSave";

type AutoSaveBarProps = {
    status: SaveStatus;
    error: string | null;
    entity: string;
    pageHref: () => string | null;
    flush: () => Promise<boolean>;
    saveNow: () => void;
};

const CHIPS: Record<SaveStatus, { label: string; color: "default" | "success" | "warning" | "error"; icon: React.ReactElement }> = {
    saved: { label: "Saved", color: "success", icon: <CheckIcon /> },
    pending: { label: "Unsaved changes", color: "warning", icon: <EditIcon /> },
    saving: { label: "Saving...", color: "default", icon: <CircularProgress size={14} /> },
    error: { label: "Not saved", color: "error", icon: <ErrorIcon /> },
    invalid: { label: "Not saved", color: "warning", icon: <EditIcon /> },
};

export default function AutoSaveBar({ status, error, entity, pageHref, flush, saveNow }: AutoSaveBarProps) {
    const router = useRouter();
    const [leaving, setLeaving] = useState(false);
    const chip = CHIPS[status];

    const done = () => {
        setLeaving(true);
        flush().then((saved) => {
            const href = pageHref();
            if (saved && href !== null) {
                router.push(href);
            } else {
                setLeaving(false);
            }
        });
    };

    return (
        <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
                <Chip label={chip.label} color={chip.color} icon={chip.icon} variant="outlined" />
                <Box sx={{ flexGrow: 1 }} />
                <Button
                    variant="outlined"
                    color={status === "error" ? "error" : "primary"}
                    disabled={status !== "pending" && status !== "error"}
                    onClick={saveNow}
                >
                    {status === "error" ? "Retry" : "Save"}
                </Button>
                <LoadingButton variant="contained" loading={leaving} disabled={status === "invalid"} onClick={done}>
                    {`See the ${entity}`}
                </LoadingButton>
            </Box>
            {status === "invalid" ? (
                <Alert severity="info" sx={{ mt: 1 }}>
                    {`Give a name to the ${entity}: every change is then saved automatically.`}
                </Alert>
            ) : null}
            {status === "error" && error !== null ? (
                <Alert severity="error" sx={{ mt: 1 }}>
                    {error}
                </Alert>
            ) : null}
        </Box>
    );
}
