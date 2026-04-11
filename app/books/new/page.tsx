'use client'
import { useRouter } from 'next/navigation'
import { supabase, Vivliothiki } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import BookForm, { BookFormValues } from '@/components/BookForm'
import { useEffect, useState } from 'react'

export default function NewBookPage() {
    const router = useRouter()
    const [vivliothikes, setVivliothikes] = useState<Vivliothiki[]>([])

    useEffect(() => {
        supabase.from('vivliothikes').select('*')
            .then(({ data }) => setVivliothikes((data ?? []) as Vivliothiki[]))
    }, [])

    async function handleSubmit(values: BookFormValues, coverFile: File | null, coverUrl: string | null) {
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

        const vivliothiki_onoma = vivliothikes.find(v => v.id === values.vivliothiki_id)?.onoma ?? null

        await supabase.from('books').insert({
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
        })

        router.push('/')
    }

    return (
        <div className="pb-8">
            <TopBar title="Νέο βιβλίο" backHref="/" />
            <BookForm
                submitLabel="Αποθήκευση βιβλίου"
                onSubmit={handleSubmit}
                onCancel={() => router.push('/')}
            />
        </div>
    )
}
