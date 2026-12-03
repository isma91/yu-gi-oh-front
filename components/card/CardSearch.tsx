import React, { useState } from "react";
import { Alert, Box, Grid, Pagination, Stack, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery, useTheme } from "@mui/material";
import ViewListIcon from "@mui/icons-material/ViewList";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import { CardApi } from "@/api";
import useRequest from "@/lib/useRequest";
import { useLanguage } from "@/lib/providers";
import Loading from "@/components/common/Loading";
import CardSearchForm, { SearchParams } from "@/components/card/CardSearchForm";
import CardTile from "@/components/card/CardTile";
import CardRow from "@/components/card/CardRow";
import CardPopover from "@/components/card/CardPopover";
import { CardSearch as CardSearchType, SearchFilters } from "@/types/card";

let filtersPromise: Promise<SearchFilters> | null = null;

/**
 * The filter lists (1000+ sets, 600+ archetypes) change only with an import: loaded once per page load
 */
function loadFilters(): Promise<SearchFilters> {
    if (filtersPromise === null) {
        filtersPromise = CardApi.filters().catch((error) => {
            filtersPromise = null;
            throw error;
        });
    }
    return filtersPromise;
}

type CardSearchProps = {
    params: SearchParams;
    onParamsChange: (params: SearchParams) => void;
    onCardClick?: (card: CardSearchType) => void;
    renderFooter?: (card: CardSearchType) => React.ReactNode;
    limit?: number;
    columns?: { xs: number; sm: number; md: number; lg: number };
};

export default function CardSearch(props: CardSearchProps) {
    const { params, onParamsChange, onCardClick, renderFooter, limit = 24, columns = { xs: 6, sm: 4, md: 3, lg: 2 } } = props;
    const { language } = useLanguage();
    const filters = useRequest("filters", loadFilters);
    const body = { ...params, limit: String(limit), sortLanguage: language };
    const result = useRequest(JSON.stringify(body), () => CardApi.search(body));
    const page = result.data?.page ?? 1;
    const nbPage = result.data === null ? 0 : Math.ceil(result.data.total / result.data.limit);
    const [view, setView] = useState<"list" | "grid">("list");
    const [hovered, setHovered] = useState<{ card: CardSearchType; anchorEl: HTMLElement } | null>(null);
    const canHover = useMediaQuery(useTheme().breakpoints.up("md"));

    if (filters.data === null) {
        return filters.loading ? <Loading /> : <Alert severity="error">The search filters could not be loaded.</Alert>;
    }

    return (
        <Box>
            <CardSearchForm filters={filters.data} params={params} onSubmit={onParamsChange} />
            {result.loading ? (
                <Loading />
            ) : result.data === null ? null : result.data.total === 0 ? (
                <Alert severity="info">No card found.</Alert>
            ) : (
                <>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            {`${result.data.total} card${result.data.total > 1 ? "s" : ""}`}
                        </Typography>
                        <ToggleButtonGroup size="small" exclusive value={view} onChange={(_event, value) => value !== null && setView(value)}>
                            <ToggleButton value="list" aria-label="One card per line">
                                <ViewListIcon fontSize="small" />
                            </ToggleButton>
                            <ToggleButton value="grid" aria-label="Pictures">
                                <ViewModuleIcon fontSize="small" />
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                    {view === "list" ? (
                        <Stack spacing={1.5}>
                            {result.data.cards.map((card) => (
                                <CardRow key={card.uuid} card={card} onClick={onCardClick} footer={renderFooter?.(card)} />
                            ))}
                        </Stack>
                    ) : (
                        <Grid container spacing={2}>
                            {result.data.cards.map((card) => (
                                <Grid
                                    key={card.uuid}
                                    item
                                    {...columns}
                                    onMouseEnter={(event) => canHover && setHovered({ card, anchorEl: event.currentTarget })}
                                    onMouseLeave={() => setHovered(null)}
                                >
                                    <CardTile card={card} onClick={onCardClick} footer={renderFooter?.(card)} />
                                </Grid>
                            ))}
                        </Grid>
                    )}
                    {view === "grid" ? <CardPopover card={hovered?.card ?? null} anchorEl={hovered?.anchorEl ?? null} /> : null}
                    {nbPage > 1 ? (
                        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                            <Pagination
                                count={nbPage}
                                page={page}
                                color="primary"
                                onChange={(_event, value) => onParamsChange({ ...params, page: String(value) })}
                            />
                        </Box>
                    ) : null}
                </>
            )}
        </Box>
    );
}
