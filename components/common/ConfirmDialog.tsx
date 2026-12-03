import React from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import LoadingButton from "@/components/common/LoadingButton";

type ConfirmDialogProps = {
    open: boolean;
    title: string;
    text: React.ReactNode;
    confirmLabel?: string;
    danger?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export default function ConfirmDialog(props: ConfirmDialogProps) {
    const { open, title, text, confirmLabel = "Confirm", danger = false, loading = false, onConfirm, onClose } = props;
    return (
        <Dialog open={open} onClose={loading ? undefined : onClose}>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText component="div">{text}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <LoadingButton onClick={onConfirm} loading={loading} color={danger ? "error" : "primary"} variant="contained">
                    {confirmLabel}
                </LoadingButton>
            </DialogActions>
        </Dialog>
    );
}
