import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { useSnackbar } from "notistack";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import LoadingButton from "@/components/common/LoadingButton";

type OwnerActionsProps = {
    entity: string;
    name: string;
    isPublic: boolean;
    editHref: string;
    onTogglePublic: () => Promise<unknown>;
    onDelete: () => Promise<unknown>;
};

/**
 * Edit, visibility and delete buttons of a deck or a collection page
 */
export default function OwnerActions({ entity, name, isPublic, editHref, onTogglePublic, onDelete }: OwnerActionsProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [toggling, setToggling] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const togglePublic = () => {
        setToggling(true);
        onTogglePublic()
            .then(() => enqueueSnackbar(isPublic ? `Your ${entity} is now private.` : `Your ${entity} is now public.`, { variant: "success" }))
            .catch((error: Error) => enqueueSnackbar(error.message, { variant: "error" }))
            .finally(() => setToggling(false));
    };

    const remove = () => {
        setDeleting(true);
        onDelete()
            .then(() => enqueueSnackbar(`${name} deleted.`, { variant: "success" }))
            .catch((error: Error) => {
                enqueueSnackbar(error.message, { variant: "error" });
                setDeleting(false);
            });
    };

    return (
        <>
            <Button component={Link} href={editHref} variant="contained" startIcon={<EditIcon />}>
                Edit
            </Button>
            <LoadingButton variant="outlined" loading={toggling} startIcon={isPublic ? <LockIcon /> : <LockOpenIcon />} onClick={togglePublic}>
                {isPublic ? "Make private" : "Make public"}
            </LoadingButton>
            <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => setConfirmDelete(true)}>
                Delete
            </Button>
            <ConfirmDialog
                open={confirmDelete}
                title={`Delete ${name}?`}
                text={`The ${entity} will be deleted for good.`}
                confirmLabel="Delete"
                danger
                loading={deleting}
                onConfirm={remove}
                onClose={() => setConfirmDelete(false)}
            />
        </>
    );
}
