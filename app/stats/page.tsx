'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, Book } from '@/lib/supabase'
import TopBar from '@/components/TopBar'

type GroupRow = { label: string; count: number }

function groupBy(books: Book[], key: keyof Book): GroupRow[] {
    const map: Record<string, number> = {}
    for (const b of books) {
        const val = String((b[key] as string) || 'Άγνωστο')
        map[val] = (map[val] ?? 0) + 1
    }
    return Object.entries(map)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
}

const groupOptions = [
    { key: 'kategoria', label: 'Κατηγορία' },
    { key: 'rafi', label: 'Ράφι' },
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'glossa', label: 'Γλώσσα' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'etos', label: 'Έτος' },
]

const searchOptions = [
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'kategoria', label: 'Κατηγορία' },
    { key: 'rafi', label: 'Ράφι' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'glossa', label: 'Γλώσσα' },
    { key: 'titlos', label: 'Τίτλος' },
    { key: 'etos', label: 'Έτος' },
]

const selectClass = "w-full bg-gray-100 rounded-xl px-4 py-3 text-base outline-none text-gray-700 appearance-none"

export default function StatsPage() {
    const [books, setBooks] = useState<Book[]>([])
    const [loading, setLoading] = useState(true)
    const [groupKey, setGroupKey] = useState('kategoria')
    const [searchQ, setSearchQ] = useState('')
    const [searchField, setSearchField] = useState('syngrafeas')
    const [results, setResults] = useState<Book[]>([])
    const [searched, setSearched] = useState(false)

    useEffect(() => {
        supabase.from('books').select('*')
            .then(({ data }) => { setBooks(data ?? []); setLoading(false) })
    }, [])

    const grouped = groupBy(books, groupKey as keyof Book)
    const maxCount = grouped[0]?.count ?? 1

    async function runSearch() {
        if (!searchQ.trim()) return
        const { data } = await supabase
            .from('books')
            .select('*')
            .ilike(searchField, `%${searchQ.trim()}%`)
            .order('titlos')
        setResults(data ?? [])
        setSearched(true)
    }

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
                            { label: 'Ράφια', value: new Set(books.map(b => b.rafi).filter(Boolean)).size },
                            { label: 'Συγγραφείς', value: new Set(books.map(b => b.syngrafeas).filter(Boolean)).size },
                        ].map(c => (
                            <div key={c.label} className="bg-gray-50 rounded-2xl p-4">
                                <p className="text-xs text-gray-400 mb-1">{c.label}</p>
                                <p className="text-2xl font-medium text-gray-900">{c.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Grouped bar chart */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-sm font-medium text-gray-700">Βιβλία ανά</p>
                        </div>
                        <select
                            value={groupKey}
                            onChange={e => setGroupKey(e.target.value)}
                            className={selectClass}
                        >
                            {groupOptions.map(o => (
                                <option key={o.key} value={o.key}>{o.label}</option>
                            ))}
                        </select>
                        <div className="mt-4 space-y-2">
                            {grouped.map(row => (
                                <div key={row.label}>
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span className="truncate max-w-[70%]">{row.label}</span>
                                        <span className="font-medium text-gray-700">{row.count}</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-violet-400 rounded-full"
                                            style={{ width: `${(row.count / maxCount) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Query search */}
                    <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Ερώτημα / Αναζήτηση</p>
                        <div className="space-y-2">
                            <select
                                value={searchField}
                                onChange={e => { setSearchField(e.target.value); setSearched(false) }}
                                className={selectClass}
                            >
                                {searchOptions.map(o => (
                                    <option key={o.key} value={o.key}>{o.label}</option>
                                ))}
                            </select>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder={`Αναζήτηση σε: ${searchOptions.find(o => o.key === searchField)?.label}`}
                                    value={searchQ}
                                    onChange={e => { setSearchQ(e.target.value); setSearched(false) }}
                                    onKeyDown={e => e.key === 'Enter' && runSearch()}
                                    className="flex-1 bg-gray-100 rounded-xl px-4 py-3 text-base outline-none"
                                />
                                <button
                                    onClick={runSearch}
                                    className="bg-violet-600 text-white text-sm px-4 rounded-xl font-medium"
                                >
                                    Αναζήτηση
                                </button>
                            </div>
                        </div>

                        {searched && (
                            <div className="mt-4">
                                <p className="text-xs text-gray-400 mb-2">{results.length} αποτελέσματα</p>
                                {results.length === 0 ? (
                                    <p className="text-sm text-gray-400 text-center py-4">Δεν βρέθηκαν</p>
                                ) : (
                                    <div className="space-y-1">
                                        {results.map(b => (
                                            <Link
                                                key={b.id}
                                                href={`/books/${b.id}`}
                                                className="flex items-center gap-3 py-2.5 border-b border-gray-100"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{b.titlos}</p>
                                                    <p className="text-xs text-gray-500">{b.syngrafeas}</p>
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
