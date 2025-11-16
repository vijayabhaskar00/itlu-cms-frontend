"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"

interface AboutSection {
  _id?: string
  leftImage: string
  rightTitle1: string
  rightTitle2: string
  legendTitle: string
  description: string
}

export default function AboutSectionPage() {
  const router = useRouter()
  const [data, setData] = useState<AboutSection>({
    leftImage: "",
    rightTitle1: "",
    rightTitle2: "",
    legendTitle: "",
    description: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    } else {
      fetchData()
    }
  }, [router])

  const fetchData = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/about-section`)
      if (!response.ok) throw new Error("Failed to fetch about section")
      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setSaving(true)

    try {
      const method = data._id ? "PUT" : "POST"
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/about-section`

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to save about section")
      setSuccess("About section updated successfully!")
      setTimeout(() => router.push("/dashboard"), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900">
        <DashboardHeader />
        <main className="max-w-4xl mx-auto px-4 py-8">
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
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 mb-8 bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">About Section</h1>
          <p className="text-slate-400 mt-2">Edit about section content</p>
        </div>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">About Section Content</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-4 rounded-lg">{error}</div>}
              {success && (
                <div className="bg-green-900/20 border border-green-700 text-green-400 p-4 rounded-lg">{success}</div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Left Image URL</label>
                <Input
                  type="text"
                  name="leftImage"
                  value={data.leftImage}
                  onChange={handleChange}
                  placeholder="https://example.com/thali.jpg"
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Right Title 1</label>
                <Input
                  type="text"
                  name="rightTitle1"
                  value={data.rightTitle1}
                  onChange={handleChange}
                  placeholder="e.g., ABOUT OUR RESTAURANT"
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Right Title 2</label>
                <Input
                  type="text"
                  name="rightTitle2"
                  value={data.rightTitle2}
                  onChange={handleChange}
                  placeholder="e.g., INVITING YOU TO EXPERIENCE OUR TRADITIONAL VEG RESTAURANT"
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Legend Title</label>
                <Input
                  type="text"
                  name="legendTitle"
                  value={data.legendTitle}
                  onChange={handleChange}
                  placeholder="e.g., Suraj"
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Description</label>
                <textarea
                  name="description"
                  value={data.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                  rows={4}
                  className="w-full bg-slate-700 border border-slate-600 text-white placeholder:text-slate-500 rounded-md px-3 py-2"
                  required
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
