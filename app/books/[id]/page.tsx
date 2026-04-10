'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import { supabase, Book } from '@/lib/supabase'
import TopBar from '@/components/TopBar'

type FormState = {
    kodikos: string; titlos: string; syngrafeas: string; tomos: string
    kategoria: string; ekdotis: string; ekdosi: string; etos: string
    rafi: string; glossa: string; isbn: string; simeioseis: string
}

function toForm(b: Book): FormState {
    return {
        kodikos: b.kodikos ?? '', titlos: b.titlos, syngrafeas: b.syngrafeas ?? '',
        tomos: b.tomos ?? '', kategoria: b.kategoria ?? '', ekdotis: b.ekdotis ?? '',
        ekdosi: b.ekdosi ?? '', etos: b.etos ? String(b.etos) : '',
        rafi: b.rafi ?? '', glossa: b.glossa ?? '', isbn: b.isbn ?? '',
        simeioseis: b.simeioseis ?? '',
    }
}

const textFields: [keyof FormState, string, string?][] = [
    ['kodikos', 'Κωδικός'],
    ['titlos', 'Τίτλος'],
    ['syngrafeas', 'Συγγραφέας'],
    ['tomos', 'Τόμος'],
    ['ekdotis', 'Εκδότης'],
    ['ekdosi', 'Έκδοση'],
    ['etos', 'Έτος', 'numeric'],
    ['glossa', 'Γλώσσα'],
    ['isbn', 'ISBN'],
]

function PillInput({ label, value, onChange, suggestions }: {
    label: string
    value: string
    onChange: (v: string) => void
    suggestions: string[]
}) {
    return (
        <div>
            <p className="text-xs text-gray-400 mb-1.5">{label}</p>
            {suggestions.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-2">
                    {suggestions.map(s => (
                        <button
                            key={s}
                            onClick={() => onChange(value === s ? '' : s)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                                value === s
                                    ? 'bg-violet-600 text-white border-violet-600'
                                    : 'bg-gray-50 text-gray-600 border-gray-200'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            )}
            <input
                type="text"
                placeholder="Ή γράψε νέο..."
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400"
            />
        </div>
    )
}

export default function BookDetailPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const [book, setBook] = useState<Book | null>(null)
    const [editing, setEditing] = useState(false)
    const [form, setForm] = useState<FormState | null>(null)
    const [coverFile, setCoverFile] = useState<File | null>(null)
    const [coverPreview, setCoverPreview] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [kategoriesList, setKategoriesList] = useState<string[]>([])
    const [rafiList, setRafiList] = useState<string[]>([])
    const fileRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        supabase.from('books').select('*').eq('id', id).single()
            .then(({ data }) => {
                if (data) { setBook(data); setForm(toForm(data)) }
            })
        supabase.from('books').select('kategoria, rafi').then(({ data }) => {
            const ks = [...new Set((data ?? []).map(b => b.kategoria).filter(Boolean))] as string[]
            const rs = [...new Set((data ?? []).map(b => b.rafi).filter(Boolean))] as string[]
            setKategoriesList(ks.sort())
            setRafiList(rs.sort())
        })
    }, [id])

    const set = (k: keyof FormState, v: string) =>
        setForm(f => f ? { ...f, [k]: v } : f)

    function onFile(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setCoverFile(file)
        setCoverPreview(URL.createObjectURL(file))
    }

    async function save() {
        if (!book || !form || !form.titlos) return
        setSaving(true)
        let finalCoverUrl = book.cover_url
        let coverPath = book.cover_path

        if (coverFile) {
            if (coverPath) await supabase.storage.from('covers').remove([coverPath])
            const ext = coverFile.name.split('.').pop()
            const path = `${Date.now()}.${ext}`
            await supabase.storage.from('covers').upload(path, coverFile)
            coverPath = path
            finalCoverUrl = supabase.storage.from('covers').getPublicUrl(path).data.publicUrl
        }

        await supabase.from('books').update({
            ...form,
            etos: form.etos ? parseInt(form.etos) : null,
            cover_url: finalCoverUrl,
            cover_path: coverPath,
        }).eq('id', book.id)

        const { data } = await supabase.from('books').select('*').eq('id', book.id).single()
        if (data) setBook(data)
        setEditing(false)
        setCoverFile(null)
        setCoverPreview(null)
        setSaving(false)
    }

    async function deleteBook() {
        if (!book || !confirm('Διαγραφή βιβλίου;')) return
        if (book.cover_path) await supabase.storage.from('covers').remove([book.cover_path])
        await supabase.from('books').delete().eq('id', book.id)
        router.push('/')
    }

    if (!book || !form)
        return <p className="p-8 text-center text-sm text-gray-400">Φόρτωση...</p>

    const preview = coverPreview ?? book.cover_url

    return (
        <div className="pb-8">
            <TopBar title={editing ? 'Επεξεργασία' : book.titlos} backHref="/" />

            {/* Action buttons */}
            <div className="flex gap-3 px-4 py-3 border-b border-gray-100">
                {editing ? (
                    <>
                        <button
                            onClick={() => { setEditing(false); setForm(toForm(book)); setCoverPreview(null) }}
                            className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-600"
                        >
                            Ακύρωση
                        </button>
                        <button
                            onClick={save}
                            disabled={saving || !form.titlos}
                            className="flex-1 bg-violet-600 text-white rounded-xl py-2.5 text-sm font-medium disabled:opacity-40"
                        >
                            {saving ? 'Αποθήκευση...' : 'Αποθήκευση'}
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            onClick={() => setEditing(true)}
                            className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-700"
                        >
                            Επεξεργασία
                        </button>
                        <button
                            onClick={deleteBook}
                            className="flex-1 border border-red-100 rounded-xl py-2.5 text-sm text-red-500"
                        >
                            Διαγραφή
                        </button>
                    </>
                )}
            </div>

            <div className="px-4 py-4 space-y-4">
                {/* Cover */}
                <div className="flex gap-4 items-start">
                    {preview ? (
                        <Image src={preview} alt={book.titlos} width={80} height={112}
                               className="object-cover rounded-xl flex-shrink-0 bg-gray-100" />
                    ) : (
                        <div className="w-20 h-28 bg-violet-100 rounded-xl flex-shrink-0 flex items-center justify-center text-violet-600 font-medium text-lg">
                            {book.titlos.slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    {editing && (
                        <div className="pt-2">
                            <button
                                onClick={() => fileRef.current?.click()}
                                className="text-sm text-violet-600 border border-violet-200 rounded-xl px-3 py-2"
                            >
                                {preview ? 'Αλλαγή εξωφύλλου' : 'Ανέβασε εξώφυλλο'}
                            </button>
                            <input ref={fileRef} type="file" accept="image/*" capture="environment"
                                   className="hidden" onChange={onFile} />
                        </div>
                    )}
                </div>

                {/* Text fields */}
                {textFields.map(([key, label, inputMode]) => (
                    <div key={key}>
                        <p className="text-xs text-gray-400 mb-1">{label}</p>
                        {editing ? (
                            <input
                                type="text"
                                inputMode={(inputMode as any) ?? 'text'}
                                value={form[key]}
                                onChange={e => set(key, e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                            />
                        ) : (
                            <p className="text-sm text-gray-800">{(book as any)[key] || '—'}</p>
                        )}
                    </div>
                ))}

                {/* Κατηγορία */}
                <div>
                    <p className="text-xs text-gray-400 mb-1">Κατηγορία</p>
                    {editing ? (
                        <PillInput
                            label=""
                            value={form.kategoria}
                            onChange={v => set('kategoria', v)}
                            suggestions={kategoriesList}
                        />
                    ) : (
                        <p className="text-sm text-gray-800">{book.kategoria || '—'}</p>
                    )}
                </div>

                {/* Ράφι */}
                <div>
                    <p className="text-xs text-gray-400 mb-1">Ράφι</p>
                    {editing ? (
                        <PillInput
                            label=""
                            value={form.rafi}
                            onChange={v => set('rafi', v)}
                            suggestions={rafiList}
                        />
                    ) : (
                        <p className="text-sm text-gray-800">{book.rafi || '—'}</p>
                    )}
                </div>

                {/* Notes */}
                <div>
                    <p className="text-xs text-gray-400 mb-1">Σημειώσεις</p>
                    {editing ? (
                        <textarea
                            rows={4}
                            value={form.simeioseis}
                            onChange={e => set('simeioseis', e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400 resize-none"
                        />
                    ) : (
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">{book.simeioseis || '—'}</p>
                    )}
                </div>
            </div>
        </div>
    )
}
