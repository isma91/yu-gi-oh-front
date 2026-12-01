import React from "react";
import { Box, FormControlLabel, Grid, Paper, Switch, TextField, Typography } from "@mui/material";
import CardImage from "@/components/card/CardImage";

export type EditorInfo = {
    name: string;
    description: string;
    isPublic: boolean;
    cover: { uuid: string; artworkUrl: string | null | undefined } | null;
};

type EditorHeaderProps = {
    info: EditorInfo;
    onChange: (info: EditorInfo) => void;
    entity: string;
};

export default function EditorHeader({ info, onChange, entity }: EditorHeaderProps) {
    return (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
            <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                    <TextField
                        fullWidth
                        required
                        size="small"
                        label="Name"
                        value={info.name}
                        onChange={(event) => onChange({ ...info, name: event.target.value })}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        multiline
                        minRows={2}
                        size="small"
                        label="Description"
                        value={info.description}
                        onChange={(event) => onChange({ ...info, description: event.target.value })}
                    />
                    <FormControlLabel
                        control={<Switch checked={info.isPublic} onChange={(event) => onChange({ ...info, isPublic: event.target.checked })} />}
                        label={info.isPublic ? `Public: anyone logged in can see this ${entity}` : `Private: only you can see this ${entity}`}
                    />
                </Grid>
                <Grid item xs={12} md={4}>
                    <Typography variant="caption" color="text.secondary">
                        Cover (star a card to change it)
                    </Typography>
                    <Box sx={{ maxWidth: 220 }}>
                        <CardImage src={info.cover?.artworkUrl} alt="Cover" />
                    </Box>
                </Grid>
            </Grid>
        </Paper>
    );
}
