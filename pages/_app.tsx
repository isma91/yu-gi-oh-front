import "@/styles/global.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { useRouter } from "next/router";
import Providers from "@/lib/providers";
import RouteGuard from "@/components/layout/RouteGuard";
import Layout from "@/components/layout/Layout";
import { Routes } from "@/lib/routes";

const WITHOUT_LAYOUT = [Routes.login, "/404", "/_error"];

export default function App({ Component, pageProps }: AppProps) {
    const router = useRouter();
    const page = <Component {...pageProps} />;
    return (
        <>
            <Head>
                <title>Yu-Gi-Oh!</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>
            <Providers>
                <RouteGuard>{WITHOUT_LAYOUT.includes(router.pathname) ? page : <Layout>{page}</Layout>}</RouteGuard>
            </Providers>
        </>
    );
}
