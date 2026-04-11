'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase, Book, Vivliothiki, Rafi } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

type BookWithRafi = Book & {
    rafi: (Rafi & { vivliothiki: Vivliothiki }) | null
}

type GroupRow = { label: string; count: number }

type GroupKey =
    | 'kategoria'
    | 'glossa'
    | 'ekdotis'
    | 'etos'
    | 'syngrafeas'
    | 'rafi'
    | 'vivliothiki'

type SearchField =
    | 'titlos'
    | 'syngrafeas'
    | 'kategoria'
    | 'ekdotis'
    | 'glossa'
    | 'etos'
    | 'isbn'

function groupBooks(books: BookWithRafi[], key: GroupKey): GroupRow[] {
    const map: Record<string, number> = {}
    for (const b of books) {
        let val = 'Άγνωστο'
        if (key === 'rafi') {
            val = b.rafi
                ? `${b.rafi.vivliothiki.onoma} / Σ${b.rafi.seira} / Σ${b.rafi.stili}`
                : 'Χωρίς ράφι'
        } else if (key === 'vivliothiki') {
            val = b.rafi?.vivliothiki.onoma ?? 'Χωρίς βιβλιοθήκη'
        } else {
            val = String(b[key as keyof Book] ?? 'Άγνωστο')
        }
        map[val] = (map[val] ?? 0) + 1
    }
    return Object.entries(map)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
}

const groupOptions: { key: GroupKey; label: string }[] = [
    { key: 'kategoria', label: 'Κατηγορία' },
    { key: 'vivliothiki', label: 'Βιβλιοθήκη' },
    { key: 'rafi', label: 'Ράφι' },
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'glossa', label: 'Γλώσσα' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'etos', label: 'Έτος' },
]

const searchOptions: { key: SearchField; label: string }[] = [
    { key: 'titlos', label: 'Τίτλος' },
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'kategoria', label: 'Κατηγορία' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'glossa', label: 'Γλώσσα' },
    { key: 'etos', label: 'Έτος' },
    { key: 'isbn', label: 'ISBN' },
]

export default function StatsPage() {
    const [books, setBooks] = useState<BookWithRafi[]>([])
    const [vivliothikes, setVivliothikes] = useState<Vivliothiki[]>([])
    const [loading, setLoading] = useState(true)
    const [groupKey, setGroupKey] = useState<GroupKey>('kategoria')
    const [searchQ, setSearchQ] = useState('')
    const [searchField, setSearchField] = useState<SearchField>('syngrafeas')
    const [filterVivliothiki, setFilterVivliothiki] = useState('all')
    const [results, setResults] = useState<BookWithRafi[]>([])
    const [searched, setSearched] = useState(false)

    const load = useCallback(async () => {
        const [{ data: booksData }, { data: vivData }] = await Promise.all([
            supabase
                .from('books')
                .select('*, rafi:rafia(*, vivliothiki:vivliothikes(*))')
                .order('titlos'),
            supabase.from('vivliothikes').select('*').order('onoma'),
        ])
        setBooks((booksData ?? []) as BookWithRafi[])
        setVivliothikes((vivData ?? []) as Vivliothiki[])
        setLoading(false)
    }, [])

    useEffect(() => { load() }, [load])

    const filteredBooks = filterVivliothiki === 'all'
        ? books
        : books.filter(b => b.rafi?.vivliothiki.id === filterVivliothiki)

    const grouped = groupBooks(filteredBooks, groupKey)
    const maxCount = grouped[0]?.count ?? 1

    async function runSearch() {
        if (!searchQ.trim()) return
        let q = supabase
            .from('books')
            .select('*, rafi:rafia(*, vivliothiki:vivliothikes(*))')
            .ilike(searchField, `%${searchQ.trim()}%`)
            .order('titlos')
        if (filterVivliothiki !== 'all') {
            // filter by vivliothiki via rafi join — post-filter on client
        }
        const { data } = await q
        let res = (data ?? []) as BookWithRafi[]
        if (filterVivliothiki !== 'all') {
            res = res.filter(b => b.rafi?.vivliothiki.id === filterVivliothiki)
        }
        setResults(res)
        setSearched(true)
    }

    const uniqueVivliothikes = new Set(books.map(b => b.rafi?.vivliothiki_id).filter(Boolean)).size

    return (
        <div className="pb-10">
            <TopBar title="Στατιστικά" />

            {loading ? (
                <p className="text-sm text-gray-400 py-12 text-center">Φόρτωση...</p>
            ) : (
                <div className="px-4 py-4 space-y-8">

                    {/* Summary cards */}
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: 'Σύνολο βιβλίων', value: books.length },
                            { label: 'Κατηγορίες', value: new Set(books.map(b => b.kategoria).filter(Boolean)).size },
                            { label: 'Βιβλιοθήκες', value: uniqueVivliothikes },
                            { label: 'Συγγραφείς', value: new Set(books.map(b => b.syngrafeas).filter(Boolean)).size },
                        ].map(c => (
                            <div key={c.label} className="bg-gray-50 rounded-2xl p-4">
                                <p className="text-xs text-gray-400 mb-1">{c.label}</p>
                                <p className="text-2xl font-medium text-gray-900">{c.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Filter by vivliothiki */}
                    {vivliothikes.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">Φίλτρο βιβλιοθήκης</p>
                            <Select value={filterVivliothiki} onValueChange={setFilterVivliothiki}>
                                <SelectTrigger className="h-11 text-base">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-base py-3">Όλες οι βιβλιοθήκες</SelectItem>
                                    {vivliothikes.map(v => (
                                        <SelectItem key={v.id} value={v.id} className="text-base py-3">
                                            {v.onoma}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Grouped bar chart */}
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Βιβλία ανά</p>
                        <Select value={groupKey} onValueChange={v => setGroupKey(v as GroupKey)}>
                            <SelectTrigger className="h-11 text-base">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {groupOptions.map(o => (
                                    <SelectItem key={o.key} value={o.key} className="text-base py-3">
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="space-y-2 pt-1">
                            {grouped.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">Δεν υπάρχουν δεδομένα</p>
                            ) : grouped.map(row => (
                                <div key={row.label}>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span className="truncate max-w-[75%]">{row.label}</span>
                                        <span className="font-medium text-gray-700">{row.count}</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-violet-400 rounded-full transition-all"
                                            style={{ width: `${(row.count / maxCount) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Query search */}
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Ερώτημα / Αναζήτηση</p>
                        <Select value={searchField} onValueChange={v => { setSearchField(v as SearchField); setSearched(false) }}>
                            <SelectTrigger className="h-11 text-base">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {searchOptions.map(o => (
                                    <SelectItem key={o.key} value={o.key} className="text-base py-3">
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="flex gap-2">
                            <Input
                                placeholder={`Αναζήτηση σε: ${searchOptions.find(o => o.key === searchField)?.label}`}
                                value={searchQ}
                                onChange={e => { setSearchQ(e.target.value); setSearched(false) }}
                                onKeyDown={e => e.key === 'Enter' && runSearch()}
                                className="flex-1 h-11 text-base"
                            />
                            <Button onClick={runSearch} className="h-11 bg-violet-600 hover:bg-violet-700">
                                Αναζήτηση
                            </Button>
                        </div>

                        {searched && (
                            <div className="pt-2">
                                <p className="text-xs text-gray-400 mb-2">{results.length} αποτελέσματα</p>
                                {results.length === 0 ? (
                                    <p className="text-sm text-gray-400 text-center py-4">Δεν βρέθηκαν</p>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {results.map(b => (
                                            <Link key={b.id} href={`/books/${b.id}`} className="flex items-center gap-3 py-3">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{b.titlos}</p>
                                                    <p className="text-xs text-gray-500">{b.syngrafeas}</p>
                                                    {b.rafi && (
                                                        <p className="text-xs text-teal-600 mt-0.5">
                                                            {b.rafi.vivliothiki.onoma} / Σειρά {b.rafi.seira} / Στήλη {b.rafi.stili}
                                                        </p>
                                                    )}
                                                </div>
                                                {b.kategoria && (
                                                    <span className="text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full flex-shrink-0">
                            {b.kategoria}
                          </span>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            )}
        </div>
    )
}
