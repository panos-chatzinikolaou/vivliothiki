import {NextConfig} from "next";

const nextConfig: NextConfig = {
    images: {
        dangerouslyAllowSVG: true,       // ← προσθήκη
        contentDispositionType: 'attachment',
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
        remotePatterns: [
            { protocol: 'https', hostname: '*.supabase.co' },
            { protocol: 'https', hostname: 'covers.openlibrary.org' },
            { protocol: 'https', hostname: 'books.google.com' },
        ],
    },
}

export default nextConfig
