'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
    { href: '/', label: 'Βιβλία' },
    { href: '/stats', label: 'Στατιστικά & Αναζήτηση' },
    { href: '/admin', label: 'Διαχείριση' },
    { href: '/books/new', label: '+ Νέο βιβλίο' },
]

export default function HamburgerMenu() {
    const [open, setOpen] = useState(false)
    const path = usePathname()

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="w-10 h-10 flex flex-col justify-center items-center gap-1.5"
            >
                <span className="w-5 h-px bg-gray-700 block" />
                <span className="w-5 h-px bg-gray-700 block" />
                <span className="w-5 h-px bg-gray-700 block" />
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex">
                    <div className="flex-1 bg-black/30" onClick={() => setOpen(false)} />
                    <div className="w-64 bg-white h-full flex flex-col pt-16 px-6 gap-1 relative">
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 text-2xl leading-none"
                        >
                            ×
                        </button>
                        {links.map(l => (
                            <Link
                                key={l.href}
                                href={l.href}
                                onClick={() => setOpen(false)}
                                className={`py-3 px-4 rounded-xl text-sm font-medium ${
                                    path === l.href
                                        ? 'bg-violet-50 text-violet-700'
                                        : 'text-gray-700'
                                }`}
                            >
                                {l.label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </>
    )
}
