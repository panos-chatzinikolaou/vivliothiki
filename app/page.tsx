'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase, Book } from '@/lib/supabase'
import BookCard from '@/components/BookCard'
import TopBar from '@/components/TopBar'

function Pills({ options, value, onChange }: {
    options: string[]
    value: string
    onChange: (v: string) => void
}) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {options.map(o => (
                <button
                    key={o}
                    onClick={() => onChange(o === value ? '' : o)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border whitespace-nowrap flex-shrink-0 ${
                        value === o
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-gray-50 text-gray-600 border-gray-200'
                    }`}
                >
                    {o}
                </button>
            ))}
        </div>
    )
}

export default function HomePage() {
    const [books, setBooks] = useState<Book[]>([])
    const [search, setSearch] = useState('')
    const [filterKategoria, setFilterKategoria] = useState('')
    const [filterVivliothiki, setFilterVivliothiki] = useState('')
    const [kategoriesList, setKategoriesList] = useState<string[]>([])
    const [vivliothikesList, setVivliothikesList] = useState<string[]>([])
    const [loading, setLoading] = useState(true)

    const loadFilters = useCallback(async () => {
        const { data } = await supabase.from('books').select('kategoria, vivliothiki_onoma')
        const rows = (data ?? []) as { kategoria: string | null; vivliothiki_onoma: string | null }[]
        const ks = [...new Set(rows.map(b => b.kategoria).filter((v): v is string => v !== null))]
        const vs = [...new Set(rows.map(b => b.vivliothiki_onoma).filter((v): v is string => v !== null))]
        setKategoriesList(ks.sort())
        setVivliothikesList(vs.sort())
    }, [])

    const loadBooks = useCallback(async () => {
        let q = supabase.from('books').select('*, rafi:rafia(*, vivliothiki:vivliothikes(*))').order('titlos')
        if (search) q = q.ilike('titlos', `%${search}%`)
        if (filterKategoria) q = q.eq('kategoria', filterKategoria)
        if (filterVivliothiki) q = q.eq('vivliothiki_onoma', filterVivliothiki)
        const { data } = await q
        setBooks((data ?? []) as Book[])
        setLoading(false)
    }, [search, filterKategoria, filterVivliothiki])

    useEffect(() => { loadFilters() }, [loadFilters])
    useEffect(() => { loadBooks() }, [loadBooks])

    return (
        <div>
            <TopBar title="Η Βιβλιοθήκη του Σπύρου" />
            <div className="px-4 pt-4 pb-3 space-y-3 border-b border-gray-100">
                <input
                    type="search"
                    placeholder="Αναζήτηση τίτλου..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-gray-100 rounded-xl px-4 py-3 text-sm outline-none"
                />
                {kategoriesList.length > 0 && (
                    <div>
                        <p className="text-xs text-gray-400 mb-2">Κατηγορία</p>
                        <Pills options={kategoriesList} value={filterKategoria} onChange={setFilterKategoria} />
                    </div>
                )}
                {vivliothikesList.length > 0 && (
                    <div>
                        <p className="text-xs text-gray-400 mb-2">Βιβλιοθήκη</p>
                        <Pills options={vivliothikesList} value={filterVivliothiki} onChange={setFilterVivliothiki} />
                    </div>
                )}
                <p className="text-xs text-gray-400">{books.length} βιβλία</p>
            </div>
            <div>
                {loading ? (
                    <p className="text-sm text-gray-400 py-12 text-center">Φόρτωση...</p>
                ) : books.length === 0 ? (
                    <p className="text-sm text-gray-400 py-12 text-center">Δεν βρέθηκαν βιβλία</p>
                ) : (
                    books.map(b => <BookCard key={b.id} book={b} />)
                )}
            </div>
            <Link
                href="/books/new"
                className="fixed bottom-6 right-6 w-14 h-14 bg-violet-600 rounded-full flex items-center justify-center shadow-lg"
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
            </Link>
        </div>
    )
}
