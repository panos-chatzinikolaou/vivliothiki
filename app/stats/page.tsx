'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, Book } from '@/lib/supabase'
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
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Βιβλία ανά</p>
                        <Select value={groupKey} onValueChange={setGroupKey}>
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
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700">Ερώτημα / Αναζήτηση</p>
                        <Select value={searchField} onValueChange={v => { setSearchField(v); setSearched(false) }}>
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
                                            <Link
                                                key={b.id}
                                                href={`/books/${b.id}`}
                                                className="flex items-center gap-3 py-3"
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
