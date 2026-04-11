'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import { supabase, Book, Vivliothiki } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import BookForm, { BookFormValues } from '@/components/BookForm'
import { Button } from '@/components/ui/button'

export default function BookDetailPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const [book, setBook] = useState<Book | null>(null)
    const [vivliothikes, setVivliothikes] = useState<Vivliothiki[]>([])
    const [editing, setEditing] = useState(false)

    const loadBook = useCallback(async () => {
        if (!id || id === 'undefined') return
        const { data } = await supabase
            .from('books')
            .select('*, rafi:rafia(*, vivliothiki:vivliothikes(*))')
            .eq('id', id)
            .single()
        if (data) setBook(data as Book)
    }, [id])

    const loadVivliothikes = useCallback(async () => {
        const { data } = await supabase.from('vivliothikes').select('*')
        setVivliothikes((data ?? []) as Vivliothiki[])
    }, [])

    useEffect(() => { loadBook() }, [loadBook])
    useEffect(() => { loadVivliothikes() }, [loadVivliothikes])

    async function handleSubmit(values: BookFormValues, coverFile: File | null, coverUrl: string | null) {
        if (!book) return
        let finalCoverUrl = coverUrl ?? book.cover_url
        let coverPath = book.cover_path

        if (coverFile) {
            if (coverPath) await supabase.storage.from('covers').remove([coverPath])
            const ext = coverFile.name.split('.').pop()
            const path = `${Date.now()}.${ext}`
            await supabase.storage.from('covers').upload(path, coverFile)
            coverPath = path
            finalCoverUrl = supabase.storage.from('covers').getPublicUrl(path).data.publicUrl
        }

        const vivliothiki_onoma = vivliothikes.find(v => v.id === values.vivliothiki_id)?.onoma ?? null

        await supabase.from('books').update({
            kodikos: values.kodikos || null,
            titlos: values.titlos,
            syngrafeas: values.syngrafeas || null,
            tomos: values.tomos || null,
            kategoria: values.kategoria || null,
            ekdotis: values.ekdotis || null,
            ekdosi: values.ekdosi || null,
            etos: values.etos ? parseInt(values.etos) : null,
            rafi_id: values.rafi_id || null,
            vivliothiki_onoma,
            glossa: values.glossa || null,
            isbn: values.isbn || null,
            simeioseis: values.simeioseis || null,
            cover_url: finalCoverUrl,
            cover_path: coverPath,
        }).eq('id', book.id)

        await loadBook()
        setEditing(false)
    }

    async function deleteBook() {
        if (!book || !confirm('Διαγραφή βιβλίου;')) return
        if (book.cover_path) await supabase.storage.from('covers').remove([book.cover_path])
        await supabase.from('books').delete().eq('id', book.id)
        router.push('/')
    }

    if (!book) return <p className="p-8 text-center text-sm text-gray-400">Φόρτωση...</p>

    if (editing) {
        const vivliothiki_id = (book.rafi as { vivliothiki_id?: string } | undefined)?.vivliothiki_id ?? ''
        return (
            <div className="pb-8">
                <TopBar title="Επεξεργασία" backHref="/" />
                <BookForm
                    defaultValues={{
                        kodikos: book.kodikos ?? '',
                        titlos: book.titlos,
                        syngrafeas: book.syngrafeas ?? '',
                        tomos: book.tomos ?? '',
                        kategoria: book.kategoria ?? '',
                        ekdotis: book.ekdotis ?? '',
                        ekdosi: book.ekdosi ?? '',
                        etos: book.etos ? String(book.etos) : '',
                        vivliothiki_id,
                        rafi_id: book.rafi_id ?? '',
                        glossa: book.glossa ?? '',
                        isbn: book.isbn ?? '',
                        simeioseis: book.simeioseis ?? '',
                    }}
                    defaultCoverUrl={book.cover_url}
                    submitLabel="Αποθήκευση αλλαγών"
                    onSubmit={handleSubmit}
                    onCancel={() => setEditing(false)}
                />
            </div>
        )
    }

    const rafi = book.rafi as ({ seira: number; stili: number; vivliothiki: { onoma: string } }) | undefined
    const locationLabel = rafi
        ? `${rafi.vivliothiki.onoma} / Σειρά ${rafi.seira} / Στήλη ${rafi.stili}`
        : '—'

    const fields: [string, string | number | null][] = [
        ['Κωδικός', book.kodikos],
        ['Συγγραφέας', book.syngrafeas],
        ['Τόμος', book.tomos],
        ['Κατηγορία', book.kategoria],
        ['Εκδότης', book.ekdotis],
        ['Έκδοση', book.ekdosi],
        ['Έτος', book.etos],
        ['Τοποθεσία', locationLabel],
        ['Γλώσσα', book.glossa],
        ['ISBN', book.isbn],
    ]

    return (
        <div className="pb-8">
            <TopBar title={book.titlos} backHref="/" />
            <div className="flex gap-3 px-4 py-3 border-b border-gray-100">
                <Button variant="outline" onClick={() => setEditing(true)} className="flex-1 h-11 text-base">
                    Επεξεργασία
                </Button>
                <Button variant="outline" onClick={deleteBook}
                        className="flex-1 h-11 text-base text-red-500 border-red-100 hover:bg-red-50">
                    Διαγραφή
                </Button>
            </div>
            <div className="px-4 py-5 space-y-5">
                <div className="flex gap-4 items-start">
                    {book.cover_url ? (
                        <Image src={book.cover_url} alt={book.titlos} width={80} height={112}
                               className="object-cover rounded-xl flex-shrink-0 bg-gray-100" />
                    ) : (
                        <div className="w-20 h-28 bg-violet-100 rounded-xl flex-shrink-0 flex items-center justify-center text-violet-600 font-medium text-lg">
                            {book.titlos.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    <div className="pt-1">
                        <p className="font-medium text-lg leading-snug">{book.titlos}</p>
                        {book.syngrafeas && <p className="text-sm text-gray-500 mt-1">{book.syngrafeas}</p>}
                    </div>
                </div>
                <div className="divide-y divide-gray-100">
                    {fields.map(([label, value]) => (
                        <div key={label} className="flex justify-between py-3 gap-4">
                            <span className="text-sm text-gray-400 flex-shrink-0">{label}</span>
                            <span className="text-sm text-gray-800 text-right">{value ?? '—'}</span>
                        </div>
                    ))}
                </div>
                {book.simeioseis && (
                    <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-xs text-gray-400 mb-1">Σημειώσεις</p>
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">{book.simeioseis}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
