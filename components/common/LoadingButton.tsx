import { Button, ButtonProps, CircularProgress } from "@mui/material";

export default function LoadingButton({ loading = false, disabled, startIcon, children, ...props }: ButtonProps & { loading?: boolean }) {
    return (
        <Button {...props} disabled={disabled === true || loading} startIcon={loading ? <CircularProgress size={18} color="inherit" /> : startIcon}>
            {children}
        </Button>
    );
}
