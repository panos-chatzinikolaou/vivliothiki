'use client'
import { useEffect, useState } from 'react'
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
  const [filterRafi, setFilterRafi] = useState('')
  const [kategoriesList, setKategoriesList] = useState<string[]>([])
  const [rafiList, setRafiList] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('books').select('kategoria, rafi').then(({ data }) => {
      const ks = [...new Set((data ?? []).map(b => b.kategoria).filter(Boolean))] as string[]
      const rs = [...new Set((data ?? []).map(b => b.rafi).filter(Boolean))] as string[]
      setKategoriesList(ks.sort())
      setRafiList(rs.sort())
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    let q = supabase.from('books').select('*').order('titlos')
    if (search) q = q.ilike('titlos', `%${search}%`)
    if (filterKategoria) q = q.eq('kategoria', filterKategoria)
    if (filterRafi) q = q.eq('rafi', filterRafi)
    q.then(({ data }) => { setBooks(data ?? []); setLoading(false) })
  }, [search, filterKategoria, filterRafi])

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
          {rafiList.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-2">Ράφι</p>
                <Pills options={rafiList} value={filterRafi} onChange={setFilterRafi} />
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
