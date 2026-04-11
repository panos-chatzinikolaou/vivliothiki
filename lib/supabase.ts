import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export type Vivliothiki = {
    id: string
    onoma: string
    created_at: string
}

export type Rafi = {
    id: string
    vivliothiki_id: string
    seira: number
    stili: number
    created_at: string
    vivliothiki?: Vivliothiki
}

export type Book = {
    id: string
    kodikos: string | null
    titlos: string
    syngrafeas: string | null
    tomos: string | null
    kategoria: string | null
    ekdotis: string | null
    ekdosi: string | null
    etos: number | null
    rafi_id: string | null
    vivliothiki_onoma: string | null
    glossa: string | null
    isbn: string | null
    simeioseis: string | null
    cover_url: string | null
    cover_path: string | null
    created_at: string
    rafi?: Rafi & { vivliothiki: Vivliothiki }
}
