"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader2, Trash2, Edit2 } from "lucide-react"

interface FoodCategory { _id: string; title: string; itemCount: number; icon: string; category: string; slug: string; order: number }

export default function FoodCategoriesPage() {
  const router = useRouter()
  const [items, setItems] = useState<FoodCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ title: "", itemCount: 0, icon: "", category: "", slug: "", order: 0 })

  useEffect(()=>{ const t=localStorage.getItem('token'); if(!t){router.push('/login')} else { fetchItems() } },[router])

  const fetchItems = async () => {
    try { const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/food-categories`); if(!res.ok) throw new Error('Failed to fetch categories'); setItems(await res.json()) }
    catch(err){ setError(err instanceof Error ? err.message : 'Failed to load items') }
    finally{ setLoading(false) }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev)=> ({ ...prev, [name]: name === 'itemCount' || name === 'order' ? Number.parseInt(value) : value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setSaving(true)
    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `${process.env.NEXT_PUBLIC_API_URL}/api/food-categories/${editingId}` : `${process.env.NEXT_PUBLIC_API_URL}/api/food-categories`
      const res = await fetch(url, { method, headers: { 'Content-Type':'application/json' }, body: JSON.stringify(formData) })
      if(!res.ok) throw new Error('Failed to save')
      setSuccess(editingId ? 'Item updated!' : 'Item created!')
      setFormData({ title: '', itemCount: 0, icon: '', category: '', slug: '', order: 0 })
      setEditingId(null); fetchItems()
    } catch(err){ setError(err instanceof Error ? err.message : 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => { if(!confirm('Are you sure?')) return; try{ const r=await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/food-categories/${id}`,{method:'DELETE'}); if(!r.ok) throw new Error('Failed to delete'); setSuccess('Item deleted!'); fetchItems() } catch(err){ setError(err instanceof Error? err.message:'Failed to delete') } }
  const handleEdit = (c: FoodCategory) => { setEditingId(c._id); setFormData({ title: c.title, itemCount: c.itemCount, icon: c.icon, category: c.category, slug: c.slug, order: c.order }) }

  if(loading){ return (<div className="min-h-screen bg-slate-900"><DashboardHeader /><main className="max-w-6xl mx-auto px-4 py-8"><div className="flex justify-center items-center py-12"><div className="text-slate-400">Loading...</div></div></main></div>) }

  return (
    <div className="min-h-screen bg-slate-900">
      <DashboardHeader />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/dashboard"><Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 mb-8 bg-transparent"><ArrowLeft className="w-4 h-4 mr-2" />Back</Button></Link>
        <div className="mb-8"><h1 className="text-3xl font-bold text-white">Food Categories</h1><p className="text-slate-400 mt-2">Manage categories shown in marquee</p></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700 lg:col-span-1"><CardHeader><CardTitle className="text-white">{editingId?'Edit Category':'Add Category'}</CardTitle></CardHeader><CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-3 rounded text-sm">{error}</div>}
              {success && <div className="bg-green-900/20 border border-green-700 text-green-400 p-3 rounded text-sm">{success}</div>}
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Title</label><Input name="title" value={formData.title} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Item Count</label><Input type="number" name="itemCount" value={formData.itemCount} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Icon URL</label><Input name="icon" value={formData.icon} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Category Label</label><Input name="category" value={formData.category} onChange={handleChange} placeholder="e.g., South Indian" className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Slug</label><Input name="slug" value={formData.slug} onChange={handleChange} placeholder="south-indian" className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Order</label><Input type="number" name="order" value={formData.order} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
              <div className="flex gap-2"><Button type="submit" disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}</Button>{editingId && <Button type="button" onClick={()=>{ setEditingId(null); setFormData({ title:'', itemCount:0, icon:'', category:'', slug:'', order:0 }) }} variant="outline" className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</Button>}</div>
            </form>
          </CardContent></Card>
          <div className="lg:col-span-2 space-y-4">
            {items.map((c)=> (
              <Card key={c._id} className="bg-slate-800 border-slate-700"><CardContent className="p-4"><div className="flex justify-between items-start gap-4"><div className="flex-1"><h3 className="text-white font-semibold">{c.title}</h3><p className="text-slate-400 text-sm">{c.category} • {c.slug}</p><p className="text-slate-500 text-xs mt-2">Count: {c.itemCount} • Order: {c.order}</p></div><div className="flex gap-2 flex-shrink-0"><Button onClick={()=>{ setEditingId(c._id); setFormData({ title:c.title, itemCount:c.itemCount, icon:c.icon, category:c.category, slug:c.slug, order:c.order }) }} className="bg-blue-600 hover:bg-blue-700 text-white"><Edit2 className="w-4 h-4"/></Button><Button onClick={()=>handleDelete(c._id)} className="bg-red-600 hover:bg-red-700 text-white"><Trash2 className="w-4 h-4"/></Button></div></div></CardContent></Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
