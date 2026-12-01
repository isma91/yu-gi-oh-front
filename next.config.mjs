/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        unoptimized: true,
    },
    async redirects() {
        return [
            { source: "/card", destination: "/card/search", permanent: true },
            { source: "/set", destination: "/set/search", permanent: true },
            { source: "/deck", destination: "/deck/list", permanent: true },
            { source: "/collection", destination: "/collection/list", permanent: true },
        ];
    },
};

export default nextConfig;
