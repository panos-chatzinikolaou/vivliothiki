import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'greek'] })

export const metadata: Metadata = {
    title: 'Η Βιβλιοθήκη του Σπύρου',
    icons: { icon: '/logo.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="el">
        <body className={`${inter.className} bg-gray-50`}>
        <main className="max-w-xl mx-auto bg-white min-h-screen">
            {children}
        </main>
        </body>
        </html>
    )
}
