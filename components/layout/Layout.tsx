import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
    AppBar,
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    ToggleButton,
    ToggleButtonGroup,
    Toolbar,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import HomeIcon from "@mui/icons-material/Home";
import StyleIcon from "@mui/icons-material/Style";
import FeaturedPlayListIcon from "@mui/icons-material/FeaturedPlayList";
import BookIcon from "@mui/icons-material/Book";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import SettingsIcon from "@mui/icons-material/Settings";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import LogoutIcon from "@mui/icons-material/Logout";
import { useSnackbar } from "notistack";
import { useAuth, useLanguage } from "@/lib/providers";
import { Routes } from "@/lib/routes";
import { Language } from "@/types/api";

const DRAWER_WIDTH = 240;

type MenuEntry = { label: string; href: string; icon: React.ReactNode; match: string; admin?: boolean };

const MENU: MenuEntry[] = [
    { label: "Home", href: Routes.home, icon: <HomeIcon />, match: "^/$" },
    { label: "Cards", href: Routes.cardSearch, icon: <StyleIcon />, match: "^/card(/|$)" },
    { label: "Sets", href: Routes.setSearch, icon: <FeaturedPlayListIcon />, match: "^/set(/|$)" },
    { label: "Decks", href: Routes.deckList, icon: <BookIcon />, match: "^/deck(/|$)" },
    { label: "Collections", href: Routes.collectionList, icon: <AutoStoriesIcon />, match: "^/collection(/|$)" },
    { label: "Setting", href: Routes.setting, icon: <SettingsIcon />, match: "^/setting$" },
    { label: "Admin", href: Routes.admin, icon: <SupervisorAccountIcon />, match: "^/admin(/|$)", admin: true },
];

function MenuContent({ onNavigate }: { onNavigate: () => void }) {
    const router = useRouter();
    const { session, isAdmin, logout } = useAuth();
    const { language, setLanguage } = useLanguage();
    const { enqueueSnackbar } = useSnackbar();

    const handleLogout = () => {
        logout()
            .then(() => enqueueSnackbar("Logged out.", { variant: "success" }))
            .catch(() => undefined)
            .finally(() => router.push(Routes.login));
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Toolbar>
                <Typography variant="h6" component={Link} href={Routes.home} sx={{ color: "inherit", textDecoration: "none" }}>
                    Yu-Gi-Oh!
                </Typography>
            </Toolbar>
            <Divider />
            <List sx={{ flexGrow: 1 }}>
                {MENU.filter((entry) => entry.admin !== true || isAdmin).map((entry) => (
                    <ListItemButton
                        key={entry.href}
                        component={Link}
                        href={entry.href}
                        selected={new RegExp(entry.match).test(router.pathname)}
                        onClick={onNavigate}
                    >
                        <ListItemIcon>{entry.icon}</ListItemIcon>
                        <ListItemText primary={entry.label} />
                    </ListItemButton>
                ))}
            </List>
            <Divider />
            <List subheader={<ListSubheader>Card language</ListSubheader>}>
                <Box sx={{ px: 2, pb: 1 }}>
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        fullWidth
                        color="primary"
                        value={language}
                        onChange={(_event, value: Language | null) => value !== null && setLanguage(value)}
                    >
                        {(["en", "fr"] as Language[]).map((value) => (
                            <ToggleButton
                                key={value}
                                value={value}
                                sx={{
                                    borderColor: "primary.main",
                                    color: "primary.main",
                                    "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "primary.main", color: "primary.contrastText" },
                                }}
                            >
                                {value === "en" ? "English" : "Français"}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Box>
                <ListItemButton onClick={handleLogout}>
                    <ListItemIcon>
                        <LogoutIcon />
                    </ListItemIcon>
                    <ListItemText primary="Logout" secondary={session?.username} />
                </ListItemButton>
            </List>
        </Box>
    );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    const theme = useTheme();
    const desktop = useMediaQuery(theme.breakpoints.up("md"));
    const [open, setOpen] = useState(false);

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            {desktop ? (
                <Drawer
                    variant="permanent"
                    sx={{ width: DRAWER_WIDTH, flexShrink: 0, "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box" } }}
                >
                    <MenuContent onNavigate={() => undefined} />
                </Drawer>
            ) : (
                <>
                    <AppBar position="fixed">
                        <Toolbar>
                            <IconButton color="inherit" edge="start" onClick={() => setOpen(true)} aria-label="Open the menu">
                                <MenuIcon />
                            </IconButton>
                            <Typography variant="h6">Yu-Gi-Oh!</Typography>
                        </Toolbar>
                    </AppBar>
                    <Drawer
                        variant="temporary"
                        open={open}
                        onClose={() => setOpen(false)}
                        ModalProps={{ keepMounted: true }}
                        sx={{ "& .MuiDrawer-paper": { width: DRAWER_WIDTH } }}
                    >
                        <MenuContent onNavigate={() => setOpen(false)} />
                    </Drawer>
                </>
            )}
            <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 3 }, pt: { xs: 10, md: 3 } }}>
                {children}
            </Box>
        </Box>
    );
}
