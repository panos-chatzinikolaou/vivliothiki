'use client'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import BookForm, { BookFormValues } from '@/components/BookForm'

export default function NewBookPage() {
    const router = useRouter()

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
