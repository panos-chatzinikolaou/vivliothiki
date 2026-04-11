'use client'
import { useEffect, useState, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import Image from 'next/image'
import { supabase, Vivliothiki, Rafi } from '@/lib/supabase'
import { fetchByISBN } from '@/lib/googlebooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

export type BookFormValues = {
    kodikos: string
    titlos: string
    syngrafeas: string
    tomos: string
    kategoria: string
    ekdotis: string
    ekdosi: string
    etos: string
    vivliothiki_id: string
    rafi_id: string
    glossa: string
    isbn: string
    simeioseis: string
}

type Props = {
    defaultValues?: Partial<BookFormValues>
    defaultCoverUrl?: string | null
    onSubmit: (values: BookFormValues, coverFile: File | null, coverUrl: string | null) => Promise<void>
    submitLabel: string
    onCancel?: () => void
}

const textFields: { key: keyof BookFormValues; label: string; inputMode?: string }[] = [
    { key: 'kodikos', label: 'Κωδικός' },
    { key: 'titlos', label: 'Τίτλος *' },
    { key: 'syngrafeas', label: 'Συγγραφέας' },
    { key: 'tomos', label: 'Τόμος' },
    { key: 'ekdotis', label: 'Εκδότης' },
    { key: 'ekdosi', label: 'Έκδοση' },
    { key: 'etos', label: 'Έτος', inputMode: 'numeric' },
    { key: 'glossa', label: 'Γλώσσα' },
]

export default function BookForm({ defaultValues, defaultCoverUrl, onSubmit, submitLabel, onCancel }: Props) {
    const { register, handleSubmit, control, setValue, watch, formState: { isSubmitting } } =
        useForm<BookFormValues>({
            defaultValues: {
                kodikos: '', titlos: '', syngrafeas: '', tomos: '', kategoria: '',
                ekdotis: '', ekdosi: '', etos: '', vivliothiki_id: '', rafi_id: '',
                glossa: '', isbn: '', simeioseis: '',
                ...defaultValues,
            },
        })

    const [kategoriesList, setKategoriesList] = useState<string[]>([])
    const [vivliothikes, setVivliothikes] = useState<Vivliothiki[]>([])
    const [allRafia, setAllRafia] = useState<Rafi[]>([])
    const [filteredRafia, setFilteredRafia] = useState<Rafi[]>([])
    const [coverUrl, setCoverUrl] = useState<string | null>(defaultCoverUrl ?? null)
    const [coverFile, setCoverFile] = useState<File | null>(null)
    const [coverPreview, setCoverPreview] = useState<string | null>(null)
    const [isbnLoading, setIsbnLoading] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    const isbnValue = watch('isbn')
    const selectedVivliothiki = watch('vivliothiki_id')

    useEffect(() => {
        // Load categories
        supabase.from('admin_lists').select('*').eq('type', 'kategoria').order('value')
            .then(({ data }) => setKategoriesList((data ?? []).map((r: any) => r.value)))

        // Load vivliothikes
        supabase.from('vivliothikes').select('*').order('onoma')
            .then(({ data }) => setVivliothikes(data ?? []))

        // Load all rafia
        supabase.from('rafia').select('*').order('seira').order('stili')
            .then(({ data }) => setAllRafia(data ?? []))
    }, [])

    // Filter rafia when vivliothiki changes
    useEffect(() => {
        if (!selectedVivliothiki) {
            setFilteredRafia([])
            setValue('rafi_id', '')
            return
        }
        setFilteredRafia(allRafia.filter(r => r.vivliothiki_id === selectedVivliothiki))
        setValue('rafi_id', '')
    }, [selectedVivliothiki, allRafia, setValue])

    async function lookupISBN() {
        if (!isbnValue) return
        setIsbnLoading(true)
        const data = await fetchByISBN(isbnValue)
        if (data) {
            if (data.titlos) setValue('titlos', data.titlos)
            if (data.syngrafeas) setValue('syngrafeas', data.syngrafeas)
            if (data.ekdotis) setValue('ekdotis', data.ekdotis)
            if (data.etos) setValue('etos', String(data.etos))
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

    const preview = coverPreview ?? coverUrl

    return (
        <form onSubmit={handleSubmit(v => onSubmit(v, coverFile, coverUrl))} className="px-4 py-4 space-y-5">

            {/* ISBN */}
            <div className="bg-violet-50 rounded-2xl p-4 space-y-2">
                <Label className="text-violet-700 font-medium">Αυτόματη συμπλήρωση από ISBN</Label>
                <div className="flex gap-2">
                    <Input
                        {...register('isbn')}
                        inputMode="numeric"
                        placeholder="π.χ. 9786180328387"
                        className="flex-1 text-base h-11 bg-white border-violet-200"
                    />
                    <Button type="button" onClick={lookupISBN}
                            disabled={isbnLoading || !isbnValue}
                            className="bg-violet-600 hover:bg-violet-700 h-11">
                        {isbnLoading ? '...' : 'Fetch'}
                    </Button>
                </div>
                <p className="text-xs text-violet-500">Αναζήτηση σε Google Books + Open Library</p>
            </div>

            {/* Cover */}
            <div className="space-y-2">
                <Label>Εξώφυλλο</Label>
                <div className="flex gap-4 items-end">
                    {preview ? (
                        <Image src={preview} alt="cover" width={64} height={96}
                               className="object-cover rounded-xl flex-shrink-0" />
                    ) : (
                        <div className="w-16 h-24 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <rect x="4" y="3" width="16" height="18" rx="2" stroke="#D1D5DB" strokeWidth="1.5" />
                            </svg>
                        </div>
                    )}
                    <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} className="h-11 text-base">
                        {preview ? 'Αλλαγή φωτογραφίας' : 'Ανέβασε φωτογραφία'}
                    </Button>
                    <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
                </div>
            </div>

            {/* Text fields */}
            {textFields.map(f => (
                <div key={f.key} className="space-y-1.5">
                    <Label htmlFor={f.key}>{f.label}</Label>
                    <Input
                        id={f.key}
                        {...register(f.key)}
                        inputMode={(f.inputMode as any) ?? 'text'}
                        className="h-11 text-base"
                    />
                </div>
            ))}

            {/* Κατηγορία */}
            <div className="space-y-1.5">
                <Label>Κατηγορία</Label>
                <Controller name="kategoria" control={control}
                            render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger className="h-11 text-base">
                                        <SelectValue placeholder="Επίλεξε κατηγορία..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {kategoriesList.map(k => (
                                            <SelectItem key={k} value={k} className="text-base py-3">{k}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                />
            </div>

            {/* Τοποθεσία — Βιβλιοθήκη */}
            <div className="space-y-3 border border-gray-200 rounded-2xl p-4">
                <p className="text-sm font-medium text-gray-700">Τοποθεσία</p>

                <div className="space-y-1.5">
                    <Label>Βιβλιοθήκη</Label>
                    <Controller name="vivliothiki_id" control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger className="h-11 text-base">
                                            <SelectValue placeholder="Επίλεξε βιβλιοθήκη..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {vivliothikes.map(v => (
                                                <SelectItem key={v.id} value={v.id} className="text-base py-3">
                                                    {v.onoma}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                    />
                </div>

                {/* Ράφι — εμφανίζεται μόνο αν επιλεγεί βιβλιοθήκη */}
                {selectedVivliothiki && (
                    <div className="space-y-1.5">
                        <Label>Ράφι (Σειρά / Στήλη)</Label>
                        <Controller name="rafi_id" control={control}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger className="h-11 text-base">
                                                <SelectValue placeholder="Επίλεξε ράφι..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {filteredRafia.length === 0 ? (
                                                    <div className="px-4 py-3 text-sm text-gray-400">
                                                        Δεν υπάρχουν ράφια — πρόσθεσε από τη Διαχείριση
                                                    </div>
                                                ) : (
                                                    filteredRafia.map(r => (
                                                        <SelectItem key={r.id} value={r.id} className="text-base py-3">
                                                            Σειρά {r.seira} / Στήλη {r.stili}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    )}
                        />
                    </div>
                )}
            </div>

            {/* Σημειώσεις */}
            <div className="space-y-1.5">
                <Label htmlFor="simeioseis">Σημειώσεις</Label>
                <Textarea
                    id="simeioseis"
                    {...register('simeioseis')}
                    rows={4}
                    className="text-base resize-none"
                />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel} className="flex-1 h-12 text-base">
                        Ακύρωση
                    </Button>
                )}
                <Button type="submit" disabled={isSubmitting}
                        className="flex-1 h-12 text-base bg-violet-600 hover:bg-violet-700">
                    {isSubmitting ? 'Αποθήκευση...' : submitLabel}
                </Button>
            </div>

        </form>
    )
}
