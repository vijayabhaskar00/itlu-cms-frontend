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

interface EventItem {
  _id: string
  image: string
  title: string
  description?: string
  mondayToThursday: { startTime: string; endTime: string }
  fridayToSaturday: { startTime: string; endTime: string }
  order: number
}

type DayRange = { startTime: string; endTime: string }
interface EventForm {
  image: string
  title: string
  description: string
  mondayToThursday: DayRange
  fridayToSaturday: DayRange
  order: number
}

export default function EventsPage() {
  const router = useRouter()
  const [items, setItems] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<EventForm>({
    image: "",
    title: "",
    description: "",
    mondayToThursday: { startTime: "", endTime: "" },
    fridayToSaturday: { startTime: "", endTime: "" },
    order: 0,
  })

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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events`)
      if (!response.ok) throw new Error("Failed to fetch events")
      const data = await response.json()
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load items")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    if (name.includes(".")) {
      const [sectionRaw, field] = name.split(".") as [
        "mondayToThursday" | "fridayToSaturday",
        keyof DayRange
      ]
      setFormData((prev) => ({
        ...prev,
        [sectionRaw]: { ...prev[sectionRaw], [field]: value } as DayRange,
      }))
    } else {
      const key = name as "image" | "title" | "description" | "order"
      setFormData((prev) => ({
        ...prev,
        [key]: key === "order" ? Number.parseInt(value) : (value as string),
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setSaving(true)

    try {
      const method = editingId ? "PUT" : "POST"
      const url = editingId ? `${process.env.NEXT_PUBLIC_API_URL}/api/events/${editingId}` : `${process.env.NEXT_PUBLIC_API_URL}/api/events`

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Failed to save item")
      setSuccess(editingId ? "Item updated!" : "Item created!")
      setFormData({
        image: "",
        title: "",
        description: "",
        mondayToThursday: { startTime: "", endTime: "" },
        fridayToSaturday: { startTime: "", endTime: "" },
        order: 0,
      })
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete")
      setSuccess("Item deleted!")
      fetchItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete")
    }
  }

  const handleEdit = (item: EventItem) => {
    setEditingId(item._id)
    setFormData({
      image: item.image,
      title: item.title,
      description: item.description || "",
      mondayToThursday: item.mondayToThursday,
      fridayToSaturday: item.fridayToSaturday,
      order: item.order,
    })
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
          <h1 className="text-3xl font-bold text-white">Events</h1>
          <p className="text-slate-400 mt-2">Manage restaurant events</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-white text-lg">{editingId ? "Edit Event" : "Add New Event"}</CardTitle>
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
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Title</label>
                  <Input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Event details..."
                    className="w-full rounded-md bg-slate-700 border border-slate-600 text-white placeholder:text-slate-500 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-y"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Mon-Thu Start</label>
                  <Input
                    type="time"
                    name="mondayToThursday.startTime"
                    value={formData.mondayToThursday.startTime}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Mon-Thu End</label>
                  <Input
                    type="time"
                    name="mondayToThursday.endTime"
                    value={formData.mondayToThursday.endTime}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Fri-Sat Start</label>
                  <Input
                    type="time"
                    name="fridayToSaturday.startTime"
                    value={formData.fridayToSaturday.startTime}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Fri-Sat End</label>
                  <Input
                    type="time"
                    name="fridayToSaturday.endTime"
                    value={formData.fridayToSaturday.endTime}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Order</label>
                  <Input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                  </Button>
                  {editingId && (
                    <Button
                      type="button"
                      onClick={() => {
                        setEditingId(null)
                        setFormData({
                          image: "",
                          title: "",
                          description: "",
                          mondayToThursday: { startTime: "", endTime: "" },
                          fridayToSaturday: { startTime: "", endTime: "" },
                          order: 0,
                        })
                      }}
                      variant="outline"
                      className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 text-sm"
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
                        alt={item.title}
                        fill
                        className="object-cover rounded"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg?height=100&width=100"
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">{item.title}</h3>
                      {item.description && (
                        <p className="text-slate-400 text-xs mb-1 line-clamp-2">{item.description}</p>
                      )}
                      <p className="text-slate-400 text-sm">
                        Mon-Thu: {item.mondayToThursday.startTime} - {item.mondayToThursday.endTime}
                      </p>
                      <p className="text-slate-400 text-sm">
                        Fri-Sat: {item.fridayToSaturday.startTime} - {item.fridayToSaturday.endTime}
                      </p>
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
