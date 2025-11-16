"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader2, Trash2, Edit2, Plus, X } from "lucide-react"

interface SocialLink { platform: string; url: string }
interface TeamMember { _id: string; name: string; role: string; image: string; bgImage?: string; socials: SocialLink[]; order: number }

export default function TeamPage() {
  const router = useRouter()
  const [items, setItems] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<TeamMember>({ _id: "", name: "", role: "", image: "", bgImage: "", socials: [], order: 0 })

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    } else {
      fetchItems()
    }
  }, [router])

  const fetchItems = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/team`)
      if (!response.ok) throw new Error("Failed to fetch team members")
      const data = await response.json()
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load items")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: name === "order" ? Number.parseInt(value) : value }))
  }

  const addSocial = () => setFormData((prev) => ({ ...prev, socials: [...prev.socials, { platform: "", url: "" }] }))
  const updateSocial = (idx: number, key: keyof SocialLink, value: string) => {
    setFormData((prev) => ({
      ...prev,
      socials: prev.socials.map((s, i) => (i === idx ? { ...s, [key]: value } : s)),
    }))
  }
  const removeSocial = (idx: number) => setFormData((prev) => ({ ...prev, socials: prev.socials.filter((_, i) => i !== idx) }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setSaving(true)

    try {
      const payload = { name: formData.name, role: formData.role, image: formData.image, bgImage: formData.bgImage || undefined, socials: formData.socials, order: formData.order }
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${process.env.NEXT_PUBLIC_API_URL}/api/team/${editingId}` : `${process.env.NEXT_PUBLIC_API_URL}/api/team`
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      if (!response.ok) throw new Error("Failed to save member")
      setSuccess(editingId ? "Member updated!" : "Member created!")
      setFormData({ _id: "", name: "", role: "", image: "", bgImage: "", socials: [], order: 0 })
      setEditingId(null)
      fetchItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/team/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete")
      setSuccess("Member deleted!")
      fetchItems()
    } catch (err) { setError(err instanceof Error ? err.message : "Failed to delete") }
  }

  const handleEdit = (m: TeamMember) => {
    setEditingId(m._id)
    setFormData({ ...m })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900">
        <DashboardHeader />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex justify-center items-center py-12"><div className="text-slate-400">Loading...</div></div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <DashboardHeader />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 mb-8 bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Team Members</h1>
          <p className="text-slate-400 mt-2">Manage team member profiles</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700 lg:col-span-1">
            <CardHeader><CardTitle className="text-white">{editingId ? "Edit Member" : "Add Member"}</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-3 rounded text-sm">{error}</div>}
                {success && <div className="bg-green-900/20 border border-green-700 text-green-400 p-3 rounded text-sm">{success}</div>}

                <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Name</label>
                  <Input name="name" value={formData.name} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required />
                </div>
                <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Role</label>
                  <Input name="role" value={formData.role} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required />
                </div>
                <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Image URL</label>
                  <Input name="image" value={formData.image} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required />
                </div>
                <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Background Image URL (optional)</label>
                  <Input name="bgImage" value={formData.bgImage || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between"><label className="text-sm font-medium text-slate-300">Social Links</label>
                    <Button type="button" onClick={addSocial} variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700"><Plus className="w-4 h-4" /></Button></div>
                  <div className="space-y-2">
                    {formData.socials.map((s, idx) => (
                      <div key={idx} className="grid grid-cols-5 gap-2 items-center">
                        <Input placeholder="platform (e.g. facebook)" value={s.platform} onChange={(e)=>updateSocial(idx,'platform',e.target.value)} className="col-span-2 bg-slate-700 border-slate-600 text-white" />
                        <Input placeholder="https://..." value={s.url} onChange={(e)=>updateSocial(idx,'url',e.target.value)} className="col-span-3 bg-slate-700 border-slate-600 text-white" />
                        <Button type="button" onClick={()=>removeSocial(idx)} className="bg-red-600 hover:bg-red-700 text-white col-span-5"><X className="w-4 h-4" /></Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Order</label>
                  <Input type="number" name="order" value={formData.order} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}</Button>
                  {editingId && <Button type="button" onClick={()=>{ setEditingId(null); setFormData({ _id: "", name: "", role: "", image: "", bgImage: "", socials: [], order: 0 }) }} variant="outline" className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</Button>}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            {items.map((m)=> (
              <Card key={m._id} className="bg-slate-800 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">{m.name}</h3>
                      <p className="text-slate-400 text-sm">{m.role}</p>
                      <p className="text-slate-500 text-xs mt-2">Order: {m.order}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button onClick={() => handleEdit(m)} className="bg-blue-600 hover:bg-blue-700 text-white"><Edit2 className="w-4 h-4" /></Button>
                      <Button onClick={() => handleDelete(m._id)} className="bg-red-600 hover:bg-red-700 text-white"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
