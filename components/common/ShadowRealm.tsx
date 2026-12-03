import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { Box, Skeleton, Typography } from "@mui/material";
import { CardApi } from "@/api";
import CardImage from "@/components/card/CardImage";
import { useLanguage } from "@/lib/providers";
import { cardName, cardSlug } from "@/lib/card";
import { Routes } from "@/lib/routes";
import { CardRandom } from "@/types/card";

type ShadowRealmProps = {
    title: string;
    homeText: string;
};

/**
 * 404 and error page: a random card to grab to leave the Shadow Realm
 */
export default function ShadowRealm({ title, homeText }: ShadowRealmProps) {
    const { language } = useLanguage();
    const [card, setCard] = useState<CardRandom | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        CardApi.random()
            .then(setCard)
            .catch(() => setCard(null))
            .finally(() => setLoading(false));
    }, []);

    const name = card === null ? "Default card" : cardName(card, language);
    const picture = <CardImage src={card?.pictures[0]?.pictureUrl} alt={`Card ${name} picture`} style={{ height: "50vh", width: "auto", margin: "auto" }} />;

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "grey.500", color: "#FFFFFF", textAlign: "center", py: 5, px: 2, overflow: "hidden" }}>
            <Head>
                <title>{`${title} - Yu-Gi-Oh!`}</title>
            </Head>
            {loading ? (
                <Skeleton animation="wave" variant="rounded" sx={{ width: { xs: "80vw", md: "50vw" }, height: "50vh", mx: "auto" }} />
            ) : (
                <Box component={Link} href={card === null ? Routes.home : Routes.card(card.uuid, cardSlug(card))} className="shadow-realm-card" sx={{ display: "inline-block", color: "inherit", textDecoration: "none" }}>
                    {picture}
                    {card !== null ? (
                        <Typography component="span" sx={{ display: "block", fontSize: "1.5rem", mt: 2 }}>
                            {name}
                        </Typography>
                    ) : null}
                </Box>
            )}
            <Box sx={{ mt: 3, "& p": { fontSize: "1.2rem" } }}>
                <Typography component="p">Looks like you are in the Shadow Realm !!</Typography>
                <Typography component="p">Grab this random Card above or stay here foreveeeeer !!!</Typography>
                <Typography component="p" sx={{ fontSize: "0.8rem !important", mt: 1 }}>
                    <Link href={Routes.home} style={{ color: "inherit" }}>
                        {homeText}
                    </Link>
                </Typography>
            </Box>
        </Box>
    );
}
