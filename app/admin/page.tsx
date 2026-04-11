'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase, Vivliothiki, Rafi } from '@/lib/supabase'
import TopBar from '@/components/TopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

type KategoriaItem = { id: string; value: string }
type RafiWithViv = Rafi & { vivliothiki: Vivliothiki }

export default function AdminPage() {
    const [kategoriesList, setKategoriesList] = useState<KategoriaItem[]>([])
    const [vivliothikes, setVivliothikes] = useState<Vivliothiki[]>([])
    const [rafia, setRafia] = useState<RafiWithViv[]>([])

    const [newKategoria, setNewKategoria] = useState('')
    const [newVivliothiki, setNewVivliothiki] = useState('')
    const [selectedViv, setSelectedViv] = useState('')
    const [newSeira, setNewSeira] = useState('')
    const [newStili, setNewStili] = useState('')
    const [loading, setLoading] = useState(false)

    const load = useCallback(async () => {
        const [{ data: kat }, { data: viv }, { data: raf }] = await Promise.all([
            supabase.from('admin_lists').select('id, value').eq('type', 'kategoria').order('value'),
            supabase.from('vivliothikes').select('*').order('onoma'),
            supabase.from('rafia').select('*, vivliothiki:vivliothikes(*)').order('seira').order('stili'),
        ])
        setKategoriesList(
            (kat ?? []).map((r) => ({ id: r.id as string, value: r.value as string }))
        )
        setVivliothikes((viv ?? []) as Vivliothiki[])
        setRafia((raf ?? []) as RafiWithViv[])
    }, [])

    useEffect(() => {
        load()
    }, [load])

    async function addKategoria() {
        if (!newKategoria.trim()) return
        setLoading(true)
        await supabase.from('admin_lists').insert({ type: 'kategoria', value: newKategoria.trim() })
        setNewKategoria('')
        await load()
        setLoading(false)
    }

    async function deleteKategoria(id: string) {
        if (!confirm('Διαγραφή κατηγορίας;')) return
        await supabase.from('admin_lists').delete().eq('id', id)
        await load()
    }

    async function addVivliothiki() {
        if (!newVivliothiki.trim()) return
        setLoading(true)
        await supabase.from('vivliothikes').insert({ onoma: newVivliothiki.trim() })
        setNewVivliothiki('')
        await load()
        setLoading(false)
    }

    async function deleteVivliothiki(id: string) {
        if (!confirm('Διαγραφή βιβλιοθήκης; Θα διαγραφούν και όλα τα ράφια της.')) return
        await supabase.from('vivliothikes').delete().eq('id', id)
        await load()
    }

    async function addRafi() {
        if (!selectedViv || !newSeira || !newStili) return
        setLoading(true)
        await supabase.from('rafia').insert({
            vivliothiki_id: selectedViv,
            seira: parseInt(newSeira),
            stili: parseInt(newStili),
        })
        setNewSeira('')
        setNewStili('')
        await load()
        setLoading(false)
    }

    async function deleteRafi(id: string) {
        if (!confirm('Διαγραφή ραφιού;')) return
        await supabase.from('rafia').delete().eq('id', id)
        await load()
    }

    const rafiaByViv = vivliothikes.map(v => ({
        vivliothiki: v,
        rafia: rafia.filter(r => r.vivliothiki_id === v.id),
    }))

    return (
        <div className="pb-10">
            <TopBar title="Διαχείριση" />

            <div className="px-4 py-4 space-y-10">

                {/* ── Κατηγορίες ── */}
                <section className="space-y-3">
                    <p className="text-base font-medium text-gray-800">Κατηγορίες</p>
                    <div className="flex gap-2">
                        <Input
                            value={newKategoria}
                            onChange={e => setNewKategoria(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addKategoria()}
                            placeholder="π.χ. Μυθιστόρημα"
                            className="h-11 text-base"
                        />
                        <Button onClick={addKategoria} disabled={loading || !newKategoria.trim()}
                                className="h-11 bg-violet-600 hover:bg-violet-700">
                            Προσθήκη
                        </Button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {kategoriesList.length === 0 && (
                            <p className="text-sm text-gray-400 py-3 text-center">Δεν υπάρχουν κατηγορίες</p>
                        )}
                        {kategoriesList.map(k => (
                            <div key={k.id} className="flex items-center justify-between py-3">
                                <span className="text-sm text-gray-800">{k.value}</span>
                                <Button variant="ghost" onClick={() => deleteKategoria(k.id)}
                                        className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 px-2">
                                    Διαγραφή
                                </Button>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* ── Βιβλιοθήκες ── */}
                <section className="space-y-3">
                    <p className="text-base font-medium text-gray-800">Βιβλιοθήκες</p>
                    <div className="flex gap-2">
                        <Input
                            value={newVivliothiki}
                            onChange={e => setNewVivliothiki(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addVivliothiki()}
                            placeholder="π.χ. Σαλόνι"
                            className="h-11 text-base"
                        />
                        <Button onClick={addVivliothiki} disabled={loading || !newVivliothiki.trim()}
                                className="h-11 bg-violet-600 hover:bg-violet-700">
                            Προσθήκη
                        </Button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {vivliothikes.length === 0 && (
                            <p className="text-sm text-gray-400 py-3 text-center">Δεν υπάρχουν βιβλιοθήκες</p>
                        )}
                        {vivliothikes.map(v => (
                            <div key={v.id} className="flex items-center justify-between py-3">
                                <span className="text-sm text-gray-800">{v.onoma}</span>
                                <Button variant="ghost" onClick={() => deleteVivliothiki(v.id)}
                                        className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 px-2">
                                    Διαγραφή
                                </Button>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* ── Ράφια ── */}
                <section className="space-y-3">
                    <p className="text-base font-medium text-gray-800">Ράφια</p>

                    {vivliothikes.length === 0 ? (
                        <p className="text-sm text-gray-400">Πρόσθεσε πρώτα μια βιβλιοθήκη</p>
                    ) : (
                        <div className="border border-gray-200 rounded-2xl p-4 space-y-3">
                            <Label>Βιβλιοθήκη</Label>
                            <Select value={selectedViv} onValueChange={setSelectedViv}>
                                <SelectTrigger className="h-11 text-base">
                                    <SelectValue placeholder="Επίλεξε βιβλιοθήκη..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {vivliothikes.map(v => (
                                        <SelectItem key={v.id} value={v.id} className="text-base py-3">{v.onoma}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <div className="flex-1 space-y-1">
                                    <Label>Σειρά</Label>
                                    <Input value={newSeira} onChange={e => setNewSeira(e.target.value)}
                                           inputMode="numeric" placeholder="1" className="h-11 text-base" />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <Label>Στήλη</Label>
                                    <Input value={newStili} onChange={e => setNewStili(e.target.value)}
                                           inputMode="numeric" placeholder="1" className="h-11 text-base" />
                                </div>
                            </div>
                            <Button onClick={addRafi}
                                    disabled={loading || !selectedViv || !newSeira || !newStili}
                                    className="w-full h-11 bg-violet-600 hover:bg-violet-700">
                                Προσθήκη ραφιού
                            </Button>
                        </div>
                    )}

                    <div className="space-y-4 pt-2">
                        {rafiaByViv.map(({ vivliothiki: v, rafia: rs }) => (
                            <div key={v.id} className="space-y-1">
                                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{v.onoma}</p>
                                {rs.length === 0 ? (
                                    <p className="text-sm text-gray-400 py-1">Δεν υπάρχουν ράφια</p>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {rs.map(r => (
                                            <div key={r.id} className="flex items-center justify-between py-2.5">
                        <span className="text-sm text-gray-800">
                          Σειρά {r.seira} / Στήλη {r.stili}
                        </span>
                                                <Button variant="ghost" onClick={() => deleteRafi(r.id)}
                                                        className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 px-2">
                                                    Διαγραφή
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    )
}
