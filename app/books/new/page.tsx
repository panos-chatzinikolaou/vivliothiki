'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { fetchByISBN } from '@/lib/openlibrary'
import TopBar from '@/components/TopBar'

const emptyForm = {
    kodikos: '', titlos: '', syngrafeas: '', tomos: '', kategoria: '',
    ekdotis: '', ekdosi: '', etos: '', rafi: '', glossa: '', isbn: '', simeioseis: '',
}

const textFields: { key: string; label: string; inputMode?: string }[] = [
    { key: 'kodikos', label: 'Κωδικός' },
    { key: 'titlos', label: 'Τίτλος *' },
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'tomos', label: 'Τόμος' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'ekdosi', label: 'Έκδοση' },
    { key: 'etos', label: 'Έτος', inputMode: 'numeric' },
    { key: 'glossa', label: 'Γλώσσα' },
]

function PillInput({ label, field, value, onChange, suggestions }: {
    label: string
    field: string
    value: string
    onChange: (v: string) => void
    suggestions: string[]
}) {
    return (
        <div>
            <p className="text-xs text-gray-500 mb-1.5">{label}</p>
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
                placeholder={`Ή γράψε νέο...`}
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400"
            />
        </div>
    )
}

export default function NewBookPage() {
    const router = useRouter()
    const [form, setForm] = useState(emptyForm)
    const [coverUrl, setCoverUrl] = useState<string | null>(null)
    const [coverFile, setCoverFile] = useState<File | null>(null)
    const [coverPreview, setCoverPreview] = useState<string | null>(null)
    const [isbnLoading, setIsbnLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [kategoriesList, setKategoriesList] = useState<string[]>([])
    const [rafiList, setRafiList] = useState<string[]>([])
    const fileRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        supabase.from('books').select('kategoria, rafi').then(({ data }) => {
            const ks = [...new Set((data ?? []).map(b => b.kategoria).filter(Boolean))] as string[]
            const rs = [...new Set((data ?? []).map(b => b.rafi).filter(Boolean))] as string[]
            setKategoriesList(ks.sort())
            setRafiList(rs.sort())
        })
    }, [])

    const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

    async function lookupISBN() {
        if (!form.isbn) return
        setIsbnLoading(true)
        const data = await fetchByISBN(form.isbn)
        if (data) {
            setForm(f => ({
                ...f,
                titlos: data.titlos || f.titlos,
                syngrafeas: data.syngrafeas || f.syngrafeas,
                ekdotis: data.ekdotis || f.ekdotis,
                etos: data.etos ? String(data.etos) : f.etos,
            }))
            if (data.cover_url) setCoverUrl(data.cover_url)
        }
        setIsbnLoading(false)
    }

    function onFile(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setCoverFile(file)
        setCoverPreview(URL.createObjectURL(file))
    }

    async function save() {
        if (!form.titlos) return
        setSaving(true)
        let finalCoverUrl = coverUrl
        let coverPath: string | null = null

        if (coverFile) {
            const ext = coverFile.name.split('.').pop()
            const path = `${Date.now()}.${ext}`
            const { error } = await supabase.storage.from('covers').upload(path, coverFile)
            if (!error) {
                coverPath = path
                finalCoverUrl = supabase.storage.from('covers').getPublicUrl(path).data.publicUrl
            }
        }

        await supabase.from('books').insert({
            ...form,
            etos: form.etos ? parseInt(form.etos) : null,
            cover_url: finalCoverUrl,
            cover_path: coverPath,
        })
        router.push('/')
    }

    const preview = coverPreview ?? coverUrl

    return (
        <div className="pb-8">
            <TopBar title="Νέο βιβλίο" backHref="/" />
            <div className="px-4 py-4 space-y-4">

                {/* ISBN */}
                <div className="bg-violet-50 rounded-2xl p-4">
                    <p className="text-xs font-medium text-violet-700 mb-2">Αυτόματη συμπλήρωση από ISBN</p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="π.χ. 9780135957059"
                            value={form.isbn}
                            onChange={e => set('isbn', e.target.value)}
                            className="flex-1 bg-white border border-violet-200 rounded-xl px-3 py-2.5 text-sm outline-none"
                        />
                        <button
                            onClick={lookupISBN}
                            disabled={isbnLoading || !form.isbn}
                            className="bg-violet-600 text-white text-sm px-4 rounded-xl disabled:opacity-40"
                        >
                            {isbnLoading ? '...' : 'Fetch'}
                        </button>
                    </div>
                </div>

                {/* Cover */}
                <div>
                    <p className="text-xs text-gray-500 mb-2">Εξώφυλλο</p>
                    <div className="flex gap-3 items-end">
                        {preview ? (
                            <Image src={preview} alt="cover" width={64} height={96} className="object-cover rounded-lg flex-shrink-0" />
                        ) : (
                            <div className="w-16 h-24 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <rect x="4" y="3" width="16" height="18" rx="2" stroke="#D1D5DB" strokeWidth="1.5" />
                                </svg>
                            </div>
                        )}
                        <button
                            onClick={() => fileRef.current?.click()}
                            className="text-sm text-violet-600 border border-violet-200 rounded-xl px-3 py-2.5"
                        >
                            {preview ? 'Αλλαγή φωτογραφίας' : 'Ανέβασε φωτογραφία'}
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
                    </div>
                </div>

                {/* Text fields */}
                {textFields.map(f => (
                    <div key={f.key}>
                        <p className="text-xs text-gray-500 mb-1.5">{f.label}</p>
                        <input
                            type="text"
                            inputMode={(f.inputMode as any) ?? 'text'}
                            value={(form as any)[f.key]}
                            onChange={e => set(f.key, e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                        />
                    </div>
                ))}

                {/* Κατηγορία — pills + free text */}
                <PillInput
                    label="Κατηγορία"
                    field="kategoria"
                    value={form.kategoria}
                    onChange={v => set('kategoria', v)}
                    suggestions={kategoriesList}
                />

                {/* Ράφι — pills + free text */}
                <PillInput
                    label="Ράφι"
                    field="rafi"
                    value={form.rafi}
                    onChange={v => set('rafi', v)}
                    suggestions={rafiList}
                />

                {/* Notes */}
                <div>
                    <p className="text-xs text-gray-500 mb-1.5">Σημειώσεις</p>
                    <textarea
                        rows={3}
                        value={form.simeioseis}
                        onChange={e => set('simeioseis', e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-violet-400 resize-none"
                    />
                </div>

                <button
                    onClick={save}
                    disabled={saving || !form.titlos}
                    className="w-full bg-violet-600 text-white rounded-2xl py-3.5 text-sm font-medium disabled:opacity-40"
                >
                    {saving ? 'Αποθήκευση...' : 'Αποθήκευση βιβλίου'}
                </button>
            </div>
        </div>
    )
}
