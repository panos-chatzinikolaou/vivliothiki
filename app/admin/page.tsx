'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import TopBar from '@/components/TopBar'

// Separate tables for categories and shelves
// Since we don't have dedicated tables, we derive them from books
// and store them as a JSON config in a settings table.
// Easier: just manage them as free lists stored in Supabase.

type ListItem = { id: string; value: string }

function AdminList({
                       title,
                       items,
                       onAdd,
                       onDelete,
                   }: {
    title: string
    items: ListItem[]
    onAdd: (v: string) => Promise<void>
    onDelete: (id: string) => Promise<void>
}) {
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleAdd() {
        if (!input.trim()) return
        setLoading(true)
        await onAdd(input.trim())
        setInput('')
        setLoading(false)
    }

    return (
        <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">{title}</p>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    placeholder={`Νέο ${title.toLowerCase()}...`}
                    className="flex-1 bg-gray-100 rounded-xl px-4 py-3 text-base outline-none"
                />
                <button
                    onClick={handleAdd}
                    disabled={loading || !input.trim()}
                    className="bg-violet-600 text-white px-4 rounded-xl text-sm font-medium disabled:opacity-40"
                >
                    Προσθήκη
                </button>
            </div>

            <div className="space-y-1">
                {items.length === 0 && (
                    <p className="text-sm text-gray-400 py-3 text-center">Δεν υπάρχουν εγγραφές</p>
                )}
                {items.map(item => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between py-3 px-1 border-b border-gray-100"
                    >
                        <span className="text-sm text-gray-800">{item.value}</span>
                        <button
                            onClick={() => onDelete(item.id)}
                            className="text-red-400 text-sm px-2 py-1"
                        >
                            Διαγραφή
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default function AdminPage() {
    const [kategoriesItems, setKategoriesItems] = useState<ListItem[]>([])
    const [rafiItems, setRafiItems] = useState<ListItem[]>([])
    const [loading, setLoading] = useState(true)

    async function load() {
        const { data } = await supabase
            .from('admin_lists')
            .select('*')
            .order('value')
        const all = data ?? []
        setKategoriesItems(all.filter((r: any) => r.type === 'kategoria').map((r: any) => ({ id: r.id, value: r.value })))
        setRafiItems(all.filter((r: any) => r.type === 'rafi').map((r: any) => ({ id: r.id, value: r.value })))
        setLoading(false)
    }

    useEffect(() => { load() }, [])

    async function addItem(type: string, value: string) {
        await supabase.from('admin_lists').insert({ type, value })
        await load()
    }

    async function deleteItem(id: string) {
        if (!confirm('Διαγραφή;')) return
        await supabase.from('admin_lists').delete().eq('id', id)
        await load()
    }

    return (
        <div className="pb-10">
            <TopBar title="Διαχείριση" />

            {loading ? (
                <p className="text-sm text-gray-400 py-12 text-center">Φόρτωση...</p>
            ) : (
                <div className="px-4 py-4 space-y-8">

                    <AdminList
                        title="Κατηγορίες"
                        items={kategoriesItems}
                        onAdd={v => addItem('kategoria', v)}
                        onDelete={deleteItem}
                    />

                    <div className="border-t border-gray-100" />

                    <AdminList
                        title="Ράφια"
                        items={rafiItems}
                        onAdd={v => addItem('rafi', v)}
                        onDelete={deleteItem}
                    />

                </div>
            )}
        </div>
    )
}
