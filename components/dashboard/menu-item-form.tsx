"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, ChevronDown, X } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"

interface MenuItem {
  _id?: string
  title?: string
  description?: string
  price?: number
  imageUrl?: string
  fallbackImagePath?: string
  categories?: string[]
}

export default function MenuItemForm({ itemId }: { itemId?: string }) {
  const router = useRouter()
  // Ensure categories is at least an empty array to simplify rendering logic
  const [formData, setFormData] = useState<MenuItem>({ categories: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [availableCategories, setAvailableCategories] = useState<{ value: string; label: string }[]>([])

  useEffect(() => {
    if (itemId) {
      fetchMenuItem()
    }
    fetchFoodCategories()
  }, [itemId])

  const fetchMenuItem = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menu/${itemId}`)
      if (!response.ok) throw new Error("Failed to fetch item")
      const data = await response.json()
      setFormData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load item")
    }
  }

  const fetchFoodCategories = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/food-categories`)
      if (!res.ok) throw new Error('Failed to fetch categories')
      const data = await res.json()
      const options = (Array.isArray(data) ? data : [])
        .map((c: any) => {
          const value = (typeof c?.slug === 'string' && c.slug.trim() !== '')
            ? c.slug
            : (typeof c?.category === 'string' && c.category.trim() !== '')
              ? c.category
              : (typeof c?.title === 'string')
                ? c.title.toLowerCase().replace(/\s+/g, '-')
                : null
          if (!value) return null
          const label = typeof c?.title === 'string' && c.title.trim() !== '' ? c.title : value
          return { value, label }
        })
        .filter(Boolean) as { value: string; label: string }[]
      // de-dupe by value
      const seen = new Set<string>()
      const deduped: { value: string; label: string }[] = []
      for (const opt of options) {
        if (!seen.has(opt.value)) { seen.add(opt.value); deduped.push(opt) }
      }
      setAvailableCategories(deduped)
    } catch (e) {
      console.warn('Could not load food categories; category dropdown will be empty until backend is available')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" ? (value === '' ? undefined : Number.parseFloat(value)) : value || undefined,
    }))
  }

  const handleCategoryToggle = (category: string) => {
    setFormData((prev) => {
      const current = prev.categories || []
      return {
        ...prev,
        categories: current.includes(category)
          ? current.filter((c) => c !== category)
          : [...current, category],
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const method = itemId ? "PUT" : "POST"
      const url = itemId ? `${process.env.NEXT_PUBLIC_API_URL}/api/menu/${itemId}` : `${process.env.NEXT_PUBLIC_API_URL}/api/menu`

      // Always send all known fields; convert empty inputs to null so backend stores explicit nulls.
      const payload: Record<string, unknown> = {
        title: formData.title && formData.title.trim() !== '' ? formData.title : null,
        description: formData.description && formData.description.trim() !== '' ? formData.description : null,
        price: (typeof formData.price === 'number' && !isNaN(formData.price)) ? formData.price : null,
        imageUrl: formData.imageUrl && formData.imageUrl.trim() !== '' ? formData.imageUrl : null,
        fallbackImagePath: formData.fallbackImagePath && formData.fallbackImagePath.trim() !== '' ? formData.fallbackImagePath : null,
        categories: (formData.categories && formData.categories.length > 0) ? formData.categories : null,
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        let message = 'Failed to save item'
        try {
          const errJson = await response.json()
          if (errJson?.error) message = errJson.error
        } catch {}
        throw new Error(message)
      }

      setSuccess(itemId ? "Item updated successfully!" : "Item created successfully!")
      setTimeout(() => {
        router.push("/dashboard")
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save item")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">{itemId ? "Edit Item" : "Create New Item"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-4 rounded-lg">{error}</div>}

          {success && (
            <div className="bg-green-900/20 border border-green-700 text-green-400 p-4 rounded-lg">{success}</div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Title</label>
            <Input
              type="text"
              name="title"
              value={formData.title || ''}
              onChange={handleInputChange}
              placeholder="Menu item title (optional)"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Description</label>
            <textarea
              name="description"
              value={formData.description || ''}
              onChange={handleInputChange}
              placeholder="Item description (optional)"
              rows={4}
              className="w-full bg-slate-700 border border-slate-600 text-white placeholder:text-slate-500 rounded-md px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Price</label>
              <Input
                type="number"
                name="price"
                value={formData.price === undefined || isNaN(formData.price!) ? '' : formData.price}
                onChange={handleInputChange}
                placeholder="Price (optional)"
                step="0.01"
                min="0"
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Image URL</label>
              <Input
                type="text"
                name="imageUrl"
                value={formData.imageUrl || ''}
                onChange={handleInputChange}
                placeholder="Image URL (optional)"
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Fallback Image Path (optional)</label>
            <Input
              type="text"
              name="fallbackImagePath"
              value={formData.fallbackImagePath || ''}
              onChange={handleInputChange}
              placeholder="/assets/img/menu/menu-1-item-1-1.jpg"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
            />
            <p className="text-xs text-slate-400">Served by the frontend app public folder. Used when remote images should render as local assets.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Categories</label>
            <div className="flex items-start gap-3 flex-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                    {(!formData.categories || formData.categories.length === 0)
                      ? "Select categories"
                      : `Selected (${formData.categories.length})`}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-800 border-slate-700 text-slate-200">
                  {availableCategories.map((opt) => (
                    <DropdownMenuCheckboxItem
                      key={opt.value}
                      checked={(formData.categories || []).includes(opt.value)}
                      onCheckedChange={() => handleCategoryToggle(opt.value)}
                    >
                      {opt.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Selected category chips */}
              <div className="flex gap-2 flex-wrap">
                {(formData.categories || []).length === 0 ? (
                  <span className="text-slate-400">No categories selected</span>
                ) : (
                  <>
                    {(formData.categories || []).map((cat) => {
                      const found = availableCategories.find((o) => o.value === cat)
                      const label = found?.label || cat
                      return (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1 text-xs bg-slate-700 text-slate-200 px-2 py-1 rounded"
                      >
                        {label}
                        <button
                          type="button"
                          onClick={() => handleCategoryToggle(cat)}
                          aria-label={`Remove ${cat}`}
                          className="hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                      )
                    })}
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-slate-400 hover:text-white"
                      onClick={() => setFormData((p) => ({ ...p, categories: [] }))}
                    >
                      Clear
                    </Button>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-400">Categories optional. Add cuisine tags like "south-indian" for better filtering.</p>
            {/* No auto-retry or placeholder values; empty fields saved as null */}
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Item"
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
  )
}
