import React, { useEffect, useMemo, useState } from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Autocomplete,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Grid,
    MenuItem,
    TextField,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import { useLanguage } from "@/lib/providers";
import { refName } from "@/lib/card";
import { formatDate } from "@/lib/format";
import { Language } from "@/types/api";
import { SearchFilters } from "@/types/card";

export type SearchParams = Record<string, string>;

type Option = { id: string; label: string };

const NUMERIC_FIELDS = ["atk", "def", "level", "rank", "linkRating", "pendulumScale"] as const;
const DATE_FIELDS = ["tcgReleaseDate", "ocgReleaseDate"] as const;
const FLAGS = [
    { key: "isEffect", label: "Effect" },
    { key: "isPendulum", label: "Pendulum" },
    { key: "isAtkUnknown", label: "ATK ?" },
    { key: "isDefUnknown", label: "DEF ?" },
];
const LABELS: Record<string, string> = {
    atk: "ATK",
    def: "DEF",
    level: "Level",
    rank: "Rank",
    linkRating: "Link rating",
    pendulumScale: "Pendulum scale",
    tcgReleaseDate: "TCG release",
    ocgReleaseDate: "OCG release",
    name: "Name",
    category: "Category",
    subCategory: "Sub category",
    type: "Type",
    attribute: "Attribute",
};

/**
 * A sub category can belong to several categories (Ritual monster and spell): one option per id
 */
function subCategoryOptions(filters: SearchFilters, language: Language): Option[] {
    const byId = new Map<string, { label: string; categories: string[] }>();
    filters.category.forEach((category) => {
        (category.subCategories ?? []).forEach((sub) => {
            const id = String(sub.id);
            const entry = byId.get(id) ?? { label: refName(sub, language), categories: [] };
            entry.categories.push(refName(category, language));
            byId.set(id, entry);
        });
    });
    return [...byId.entries()].map(([id, entry]) => ({ id, label: `${entry.label} (${entry.categories.join(", ")})` }));
}

function buildOptions(filters: SearchFilters, language: Language): Record<string, Option[]> {
    const translated = (list: SearchFilters["type"]) => list.map((item) => ({ id: String(item.id), label: refName(item, language) }));
    const sorted = (options: Option[]) => [...options].sort((a, b) => a.label.localeCompare(b.label));
    return {
        category: translated(filters.category),
        subCategory: subCategoryOptions(filters, language),
        type: sorted(translated(filters.type)),
        attribute: sorted(translated(filters.attribute)),
        subType: sorted(translated(filters.subType)),
        linkArrow: translated(filters.linkArrow),
        archetype: filters.archetype.map((item) => ({ id: String(item.id), label: item.name })),
        format: filters.format.map((item) => ({ id: String(item.id), label: item.name })),
        rarity: filters.rarity.map((item) => ({ id: String(item.id), label: item.code ? `${item.name} (${item.code})` : item.name })),
        set: filters.set.map((item) => ({ id: String(item.id), label: `${item.name}${item.code ? ` (${item.code})` : ""}${item.releaseDate ? ` - ${formatDate(item.releaseDate)}` : ""}` })),
        printLanguage: filters.printLanguage.map((item) => ({ id: item, label: item.toUpperCase() })),
    };
}

type MultiFilterProps = {
    name: string;
    label: string;
    options: Option[];
    draft: SearchParams;
    setValue: (name: string, value: string) => void;
    allName?: string;
};

function MultiFilter({ name, label, options, draft, setValue, allName }: MultiFilterProps) {
    const selectedIds = (draft[name] ?? "").split(",").filter((id) => id !== "");
    const selected = options.filter((option) => selectedIds.includes(option.id));
    return (
        <Box>
            <Autocomplete
                multiple
                size="small"
                options={options}
                value={selected}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                getOptionLabel={(option) => option.label}
                renderOption={(props, option) => (
                    <li {...props} key={option.id}>
                        {option.label}
                    </li>
                )}
                onChange={(_event, value) => setValue(name, value.map((option) => option.id).join(","))}
                renderInput={(params) => <TextField {...params} label={label} />}
            />
            {allName !== undefined && selected.length > 1 ? (
                <FormControlLabel
                    control={<Checkbox size="small" checked={draft[allName] === "1"} onChange={(event) => setValue(allName, event.target.checked ? "1" : "")} />}
                    label={<Typography variant="caption">Must match all of them</Typography>}
                />
            ) : null}
        </Box>
    );
}

type CardSearchFormProps = {
    filters: SearchFilters;
    params: SearchParams;
    onSubmit: (params: SearchParams) => void;
};

export default function CardSearchForm({ filters, params, onSubmit }: CardSearchFormProps) {
    const { language } = useLanguage();
    const [draft, setDraft] = useState<SearchParams>(params);
    const options = useMemo(() => buildOptions(filters, language), [filters, language]);

    useEffect(() => setDraft(params), [params]);

    const setValue = (name: string, value: string) => {
        setDraft((current) => {
            const next = { ...current };
            if (value === "") {
                delete next[name];
            } else {
                next[name] = value;
            }
            return next;
        });
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const next = { ...draft };
        delete next.page;
        onSubmit(next);
    };

    const [sortField, sortDirection] = (draft.sort ?? "").split(":");
    const advancedCount = Object.keys(draft).filter((key) => ["text", "searchDescription", "sort", "page", "limit"].includes(key) === false).length;

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 2, rowGap: 1 }}>
                <TextField
                    size="small"
                    label="Name (french or english)"
                    value={draft.text ?? ""}
                    onChange={(event) => setValue("text", event.target.value)}
                    sx={{ flex: "1 1 220px" }}
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={draft.searchDescription === "1"}
                            onChange={(event) => setValue("searchDescription", event.target.checked ? "1" : "")}
                        />
                    }
                    label="Search in the texts too"
                    sx={{ mr: 0 }}
                />
                <Button type="submit" variant="contained" startIcon={<SearchIcon />}>
                    Search
                </Button>
            </Box>
            <Accordion disableGutters sx={{ mt: 2 }} defaultExpanded={advancedCount > 0}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>{`Filters and sort${advancedCount > 0 ? ` (${advancedCount})` : ""}`}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="category" label="Category" options={options.category} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="subCategory" label="Sub category" options={options.subCategory} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="attribute" label="Attribute" options={options.attribute} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="type" label="Type" options={options.type} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="subType" label="Sub type" options={options.subType} draft={draft} setValue={setValue} allName="subTypeAll" />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="archetype" label="Archetype" options={options.archetype} draft={draft} setValue={setValue} allName="archetypeAll" />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="linkArrow" label="Link arrow" options={options.linkArrow} draft={draft} setValue={setValue} allName="linkArrowAll" />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="format" label="Format" options={options.format} draft={draft} setValue={setValue} allName="formatAll" />
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <MultiFilter name="printLanguage" label="Printed in" options={options.printLanguage} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <MultiFilter name="set" label="Set" options={options.set} draft={draft} setValue={setValue} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <MultiFilter name="rarity" label="Rarity" options={options.rarity} draft={draft} setValue={setValue} />
                        </Grid>
                        {NUMERIC_FIELDS.map((field) => {
                            const bounds = filters.bounds[field];
                            return (
                                <Grid key={field} item xs={12} sm={6} md={4}>
                                    <Box sx={{ display: "flex", gap: 1 }}>
                                        {(["Min", "Max"] as const).map((suffix) => (
                                            <TextField
                                                key={suffix}
                                                size="small"
                                                type="number"
                                                label={`${LABELS[field]} ${suffix.toLowerCase()}`}
                                                value={draft[`${field}${suffix}`] ?? ""}
                                                placeholder={String((suffix === "Min" ? bounds.min : bounds.max) ?? "")}
                                                inputProps={{ min: bounds.min ?? undefined, max: bounds.max ?? undefined }}
                                                InputLabelProps={{ shrink: true }}
                                                onChange={(event) => setValue(`${field}${suffix}`, event.target.value)}
                                                fullWidth
                                            />
                                        ))}
                                    </Box>
                                </Grid>
                            );
                        })}
                        {DATE_FIELDS.map((field) => (
                            <Grid key={field} item xs={12} sm={6} md={4}>
                                <Box sx={{ display: "flex", gap: 1 }}>
                                    {(["Min", "Max"] as const).map((suffix) => (
                                        <TextField
                                            key={suffix}
                                            size="small"
                                            type="date"
                                            label={`${LABELS[field]} ${suffix === "Min" ? "from" : "to"}`}
                                            value={draft[`${field}${suffix}`] ?? ""}
                                            InputLabelProps={{ shrink: true }}
                                            onChange={(event) => setValue(`${field}${suffix}`, event.target.value)}
                                            fullWidth
                                        />
                                    ))}
                                </Box>
                            </Grid>
                        ))}
                        {FLAGS.map((flag) => (
                            <Grid key={flag.key} item xs={6} sm={3} md={2}>
                                <TextField
                                    select
                                    SelectProps={{ displayEmpty: true }}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth
                                    label={flag.label}
                                    value={draft[flag.key] ?? ""}
                                    onChange={(event) => setValue(flag.key, event.target.value)}
                                >
                                    <MenuItem value="">Any</MenuItem>
                                    <MenuItem value="1">Yes</MenuItem>
                                    <MenuItem value="0">No</MenuItem>
                                </TextField>
                            </Grid>
                        ))}
                        <Grid item xs={6} sm={3} md={2}>
                            <TextField
                                select
                                SelectProps={{ displayEmpty: true }}
                                InputLabelProps={{ shrink: true }}
                                size="small"
                                fullWidth
                                label="Sort by"
                                value={sortField ?? ""}
                                onChange={(event) => setValue("sort", event.target.value === "" ? "" : `${event.target.value}:${sortDirection || "asc"}`)}
                            >
                                <MenuItem value="">{draft.text ? "Relevance" : "Default"}</MenuItem>
                                {filters.sort.map((field) => (
                                    <MenuItem key={field} value={field}>
                                        {LABELS[field] ?? field}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={6} sm={3} md={2}>
                            <TextField
                                select
                                SelectProps={{ displayEmpty: true }}
                                InputLabelProps={{ shrink: true }}
                                size="small"
                                fullWidth
                                label="Order"
                                disabled={sortField === undefined || sortField === ""}
                                value={sortDirection || "asc"}
                                onChange={(event) => setValue("sort", `${sortField}:${event.target.value}`)}
                            >
                                <MenuItem value="asc">Ascending</MenuItem>
                                <MenuItem value="desc">Descending</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                            <Button onClick={() => setDraft({})}>Reset</Button>
                            <Button type="submit" variant="contained" startIcon={<SearchIcon />}>
                                Search
                            </Button>
                        </Grid>
                    </Grid>
                </AccordionDetails>
            </Accordion>
        </Box>
    );
}
