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

function EditableRow({
                         label,
                         onSave,
                         onDelete,
                     }: {
    label: string
    onSave: (newVal: string) => Promise<void>
    onDelete: () => Promise<void>
}) {
    const [editing, setEditing] = useState(false)
    const [val, setVal] = useState(label)
    const [saving, setSaving] = useState(false)

    async function save() {
        if (!val.trim() || val === label) { setEditing(false); return }
        setSaving(true)
        await onSave(val.trim())
        setSaving(false)
        setEditing(false)
    }

    return (
        <div className="flex items-center justify-between py-3 border-b border-gray-100 gap-2">
            {editing ? (
                <>
                    <Input
                        value={val}
                        onChange={e => setVal(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
                        className="h-9 text-sm flex-1"
                        autoFocus
                    />
                    <Button onClick={save} disabled={saving} className="h-9 px-3 text-sm bg-violet-600 hover:bg-violet-700">
                        {saving ? '...' : 'Αποθήκευση'}
                    </Button>
                    <Button variant="ghost" onClick={() => { setEditing(false); setVal(label) }} className="h-9 px-3 text-sm">
                        Άκυρο
                    </Button>
                </>
            ) : (
                <>
                    <span className="text-sm text-gray-800 flex-1">{label}</span>
                    <Button variant="ghost" onClick={() => setEditing(true)} className="h-8 px-2 text-sm text-violet-600 hover:text-violet-700">
                        Επεξεργασία
                    </Button>
                    <Button variant="ghost" onClick={onDelete} className="h-8 px-2 text-sm text-red-400 hover:text-red-600 hover:bg-red-50">
                        Διαγραφή
                    </Button>
                </>
            )}
        </div>
    )
}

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
        setKategoriesList((kat ?? []).map(r => ({ id: r.id as string, value: r.value as string })))
        setVivliothikes((viv ?? []) as Vivliothiki[])
        setRafia((raf ?? []) as RafiWithViv[])
    }, [])

    useEffect(() => { load() }, [load])

    async function addKategoria() {
        if (!newKategoria.trim()) return
        setLoading(true)
        await supabase.from('admin_lists').insert({ type: 'kategoria', value: newKategoria.trim() })
        setNewKategoria('')
        await load()
        setLoading(false)
    }

    async function updateKategoria(id: string, value: string) {
        await supabase.from('admin_lists').update({ value }).eq('id', id)
        await load()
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

    async function updateVivliothiki(id: string, onoma: string) {
        await supabase.from('vivliothikes').update({ onoma }).eq('id', id)
        // Also update vivliothiki_onoma in books
        await supabase.from('books').update({ vivliothiki_onoma: onoma })
            .eq('vivliothiki_onoma', vivliothikes.find(v => v.id === id)?.onoma ?? '')
        await load()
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

    async function updateRafi(id: string, seira: string, stili: string) {
        await supabase.from('rafia').update({
            seira: parseInt(seira),
            stili: parseInt(stili),
        }).eq('id', id)
        await load()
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
                        <Input value={newKategoria} onChange={e => setNewKategoria(e.target.value)}
                               onKeyDown={e => e.key === 'Enter' && addKategoria()}
                               placeholder="π.χ. Μυθιστόρημα" className="h-11 text-base" />
                        <Button onClick={addKategoria} disabled={loading || !newKategoria.trim()}
                                className="h-11 bg-violet-600 hover:bg-violet-700">Προσθήκη</Button>
                    </div>
                    <div>
                        {kategoriesList.length === 0 && (
                            <p className="text-sm text-gray-400 py-3 text-center">Δεν υπάρχουν κατηγορίες</p>
                        )}
                        {kategoriesList.map(k => (
                            <EditableRow
                                key={k.id}
                                label={k.value}
                                onSave={v => updateKategoria(k.id, v)}
                                onDelete={() => deleteKategoria(k.id)}
                            />
                        ))}
                    </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* ── Βιβλιοθήκες ── */}
                <section className="space-y-3">
                    <p className="text-base font-medium text-gray-800">Βιβλιοθήκες</p>
                    <div className="flex gap-2">
                        <Input value={newVivliothiki} onChange={e => setNewVivliothiki(e.target.value)}
                               onKeyDown={e => e.key === 'Enter' && addVivliothiki()}
                               placeholder="π.χ. Σαλόνι" className="h-11 text-base" />
                        <Button onClick={addVivliothiki} disabled={loading || !newVivliothiki.trim()}
                                className="h-11 bg-violet-600 hover:bg-violet-700">Προσθήκη</Button>
                    </div>
                    <div>
                        {vivliothikes.length === 0 && (
                            <p className="text-sm text-gray-400 py-3 text-center">Δεν υπάρχουν βιβλιοθήκες</p>
                        )}
                        {vivliothikes.map(v => (
                            <EditableRow
                                key={v.id}
                                label={v.onoma}
                                onSave={name => updateVivliothiki(v.id, name)}
                                onDelete={() => deleteVivliothiki(v.id)}
                            />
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
                            <Button onClick={addRafi} disabled={loading || !selectedViv || !newSeira || !newStili}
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
                                ) : rs.map(r => (
                                    <RafiEditableRow
                                        key={r.id}
                                        rafi={r}
                                        onSave={(s, st) => updateRafi(r.id, s, st)}
                                        onDelete={() => deleteRafi(r.id)}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    )
}

function RafiEditableRow({ rafi, onSave, onDelete }: {
    rafi: RafiWithViv
    onSave: (seira: string, stili: string) => Promise<void>
    onDelete: () => Promise<void>
}) {
    const [editing, setEditing] = useState(false)
    const [seira, setSeira] = useState(String(rafi.seira))
    const [stili, setStili] = useState(String(rafi.stili))
    const [saving, setSaving] = useState(false)

    async function save() {
        setSaving(true)
        await onSave(seira, stili)
        setSaving(false)
        setEditing(false)
    }

    return (
        <div className="flex items-center justify-between py-2.5 border-b border-gray-100 gap-2">
            {editing ? (
                <>
                    <Input value={seira} onChange={e => setSeira(e.target.value)}
                           inputMode="numeric" className="h-9 text-sm w-16" placeholder="Σειρά" />
                    <Input value={stili} onChange={e => setStili(e.target.value)}
                           inputMode="numeric" className="h-9 text-sm w-16" placeholder="Στήλη" />
                    <Button onClick={save} disabled={saving} className="h-9 px-3 text-sm bg-violet-600 hover:bg-violet-700">
                        {saving ? '...' : 'OK'}
                    </Button>
                    <Button variant="ghost" onClick={() => setEditing(false)} className="h-9 px-2 text-sm">
                        Άκυρο
                    </Button>
                </>
            ) : (
                <>
                    <span className="text-sm text-gray-800 flex-1">Σειρά {rafi.seira} / Στήλη {rafi.stili}</span>
                    <Button variant="ghost" onClick={() => setEditing(true)}
                            className="h-8 px-2 text-sm text-violet-600 hover:text-violet-700">
                        Επεξεργασία
                    </Button>
                    <Button variant="ghost" onClick={onDelete}
                            className="h-8 px-2 text-sm text-red-400 hover:text-red-600 hover:bg-red-50">
                        Διαγραφή
                    </Button>
                </>
            )}
        </div>
    )
}
