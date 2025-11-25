"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import Image from "next/image"
import { Trash2, Edit2, ChevronDown, X } from "lucide-react"

interface MenuItem {
  _id: string
  title: string
  description: string
  price: number
  imageUrl: string | null
  // Backend may return null for categories when no tags are set.
  categories: string[] | null
}

export default function MenuItemsList() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  // Multi-select categories. "all" as a sentinel meaning show everything.
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["all"]) 
  const [searchTerm, setSearchTerm] = useState("")
  const [categories, setCategories] = useState<string[]>([])

  useEffect(() => {
    // Fetch items and categories from backend
    fetchMenuItems()
    fetchCategories()
  }, [])

  useEffect(() => {
    filterItems()
  }, [items, selectedCategories, searchTerm])

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menu`)
      if (!response.ok) throw new Error("Failed to fetch menu items")
      const data = await response.json()
      // Normalize data to ensure categories is always an array for rendering logic
      const normalized: MenuItem[] = data.map((item: any) => ({
        _id: item._id,
        title: typeof item.title === 'string' ? item.title : '',
        description: typeof item.description === 'string' ? item.description : '',
        price: typeof item.price === 'number' && !isNaN(item.price) ? item.price : 0,
        imageUrl: typeof item.imageUrl === 'string' && item.imageUrl.trim() !== '' ? item.imageUrl : null,
        categories: Array.isArray(item.categories) ? item.categories : [],
      }))
      setItems(normalized)

      // Extract unique categories
      const uniqueCategories = Array.from(
        new Set(normalized.flatMap((item: MenuItem) => item.categories || [])),
      ) as string[]
      setCategories(uniqueCategories)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu items")
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/food-categories`)
      if (!res.ok) throw new Error("Failed to fetch categories")
      const data = await res.json()
      // Prefer slug, then category, then title lower-cased
      const values = (Array.isArray(data) ? data : []).map((c: any) =>
        typeof c?.slug === 'string' && c.slug.trim() !== ''
          ? c.slug
          : typeof c?.category === 'string' && c.category.trim() !== ''
            ? c.category
            : typeof c?.title === 'string'
              ? c.title.toLowerCase().replace(/\s+/g, '-')
              : null,
      ).filter(Boolean)
      const unique = (Array.from(new Set(values)) as string[])
        .filter((v) => v !== 'all-categories' && v !== 'all')
      if (unique.length > 0) setCategories(unique)
    } catch (e) {
      // Non-fatal; UI can still fall back to categories derived from items
      console.warn('Failed to fetch categories list; using derived set from items')
    }
  }

  const filterItems = () => {
    let filtered = items

    // If not "all", show items that match ANY selected category
    if (!(selectedCategories.length === 1 && selectedCategories[0] === "all")) {
      const setSel = new Set(selectedCategories)
      filtered = filtered.filter((item) => {
        const cats = item.categories || []
        return cats.some((c) => setSel.has(c))
      })
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredItems(filtered)
  }

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => {
      // Clicking All resets selection to only "all"
      if (cat === "all") return ["all"]

      // If previously only "all", start fresh with the clicked category
      const base = prev.includes("all") ? [] : [...prev]
      const exists = base.includes(cat)
      const next = exists ? base.filter((c) => c !== cat) : [...base, cat]

      // If user deselects everything, fall back to "all"
      return next.length === 0 ? ["all"] : next
    })
  }

  const removeChip = (cat: string) => {
    toggleCategory(cat)
  }

  const clearAll = () => setSelectedCategories(["all"]) 

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menu/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) throw new Error("Failed to delete item")
      setItems(items.filter((item) => item._id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item")
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-slate-400">Loading menu items...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-4 rounded-lg">{error}</div>}

      <div className="space-y-4">
        <Input
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
        />

        {/* Categories: Dropdown multi-select + visible selected chips */}
        <div className="flex items-start gap-3 flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                {selectedCategories.length === 1 && selectedCategories[0] === "all"
                  ? "All Categories"
                  : `Categories (${selectedCategories.length})`}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-slate-800 border-slate-700 text-slate-200">
              <DropdownMenuCheckboxItem
                checked={selectedCategories.length === 1 && selectedCategories[0] === "all"}
                onCheckedChange={() => toggleCategory("all")}
              >
                All Categories
              </DropdownMenuCheckboxItem>
              {categories.map((category) => (
                <DropdownMenuCheckboxItem
                  key={category}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => toggleCategory(category)}
                >
                  {category}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Selected chips shown outside */}
          <div className="flex gap-2 flex-wrap">
            {selectedCategories.length === 1 && selectedCategories[0] === "all" ? (
              <span className="text-slate-400">Showing all categories</span>
            ) : (
              <>
                {selectedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 text-xs bg-slate-700 text-slate-200 px-2 py-1 rounded"
                  >
                    {cat}
                    <button
                      onClick={() => removeChip(cat)}
                      aria-label={`Remove ${cat}`}
                      className="hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <Button variant="ghost" className="text-slate-400 hover:text-white" onClick={clearAll}>
                  Clear
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <Card
            key={item._id}
            className="bg-slate-800 border-slate-700 overflow-hidden hover:border-emerald-500 transition-colors"
          >
            <div className="relative h-48 bg-slate-700">
              <Image
                src={item.imageUrl || "/placeholder.svg"}
                alt={item.title}
                fill
                className="object-cover"
                onError={(e) => {
                  const img = e.target as HTMLImageElement
                  img.src = "/placeholder.svg?height=200&width=300"
                }}
              />
            </div>
            <CardHeader>
              <CardTitle className="text-white">{item.title}</CardTitle>
              <CardDescription className="text-slate-400">{item.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-emerald-500">${item.price}</span>
                <div className="flex gap-2">
                  {(item.categories || []).map((cat) => (
                    <span key={cat} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/edit/${item._id}`} className="flex-1">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </Link>
                <Button
                  onClick={() => handleDelete(item._id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">No menu items found</p>
        </div>
      )}
    </div>
  )
}
