"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader2, Trash2, Edit2 } from "lucide-react"
import Image from "next/image"

interface HeroScrollMenuItem {
  _id: string
  image: string
  title1: string
  title2: string
  order: number
}

export default function HeroScrollMenuPage() {
  const router = useRouter()
  const [items, setItems] = useState<HeroScrollMenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ image: "", title1: "", title2: "", order: 0 })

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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hero-scroll-menu`)
      if (!response.ok) throw new Error("Failed to fetch items")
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
    setFormData((prev) => ({
      ...prev,
      [name]: name === "order" ? Number.parseInt(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setSaving(true)

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/hero-scroll-menu/${editingId}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/hero-scroll-menu`

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to save item")
      setSuccess(editingId ? "Item updated!" : "Item created!")
      setFormData({ image: "", title1: "", title2: "", order: 0 })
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hero-scroll-menu/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete")
      setSuccess("Item deleted!")
      fetchItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete")
    }
  }

  const handleEdit = (item: HeroScrollMenuItem) => {
    setEditingId(item._id)
    setFormData({ image: item.image, title1: item.title1, title2: item.title2, order: item.order })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900">
        <DashboardHeader />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex justify-center items-center py-12">
            <div className="text-slate-400">Loading...</div>
          </div>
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
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Hero Scroll Menu</h1>
          <p className="text-slate-400 mt-2">Manage scrollable hero menu items</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-white">{editingId ? "Edit Item" : "Add New Item"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-900/20 border border-red-700 text-red-400 p-3 rounded text-sm">{error}</div>
                )}
                {success && (
                  <div className="bg-green-900/20 border border-green-700 text-green-400 p-3 rounded text-sm">
                    {success}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Image URL</label>
                  <Input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Title 1</label>
                  <Input
                    type="text"
                    name="title1"
                    value={formData.title1}
                    onChange={handleChange}
                    placeholder="e.g., Masala Dosa"
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Title 2</label>
                  <Input
                    type="text"
                    name="title2"
                    value={formData.title2}
                    onChange={handleChange}
                    placeholder="e.g., 8 Items Available"
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Order</label>
                  <Input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      onClick={() => {
                        setEditingId(null)
                        setFormData({ image: "", title1: "", title2: "", order: 0 })
                      }}
                      variant="outline"
                      className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <Card key={item._id} className="bg-slate-800 border-slate-700">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.title1}
                        fill
                        className="object-cover rounded"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement
                          img.src = "/placeholder.svg?height=100&width=100"
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">{item.title1}</h3>
                      <p className="text-slate-400 text-sm">{item.title2}</p>
                      <p className="text-slate-500 text-xs mt-2">Order: {item.order}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button onClick={() => handleEdit(item)} className="bg-blue-600 hover:bg-blue-700 text-white">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button onClick={() => handleDelete(item._id)} className="bg-red-600 hover:bg-red-700 text-white">
                        <Trash2 className="w-4 h-4" />
                      </Button>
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
