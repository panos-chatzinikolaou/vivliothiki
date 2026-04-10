// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.supabase.co',  // Supabase Storage
            },
            {
                protocol: 'https',
                hostname: 'covers.openlibrary.org',  // Open Library covers
            },
        ],
    },
}

export default nextConfig
