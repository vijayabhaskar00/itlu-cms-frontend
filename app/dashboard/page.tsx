"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import Link from "next/link"
import { LayoutGrid, UtensilsCrossed, ImageIcon, HelpCircle, Calendar, Utensils, Settings, Map, Users, Quote, List, Navigation } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
    } else {
      setIsAuthenticated(true)
    }
  }, [router])

  if (!isAuthenticated) {
    return null
  }

  const sections = [
    {
      title: "Menu Items",
      description: "Manage restaurant menu items",
      icon: UtensilsCrossed,
      href: "/dashboard/menu",
      color: "bg-emerald-600 hover:bg-emerald-700",
    },
    {
      title: "Header Banner",
      description: "Edit header contact information",
      icon: Settings,
      href: "/dashboard/header-banner",
      color: "bg-blue-600 hover:bg-blue-700",
    },
    {
      title: "Hero Section",
      description: "Manage hero section content",
      icon: LayoutGrid,
      href: "/dashboard/hero-section",
      color: "bg-purple-600 hover:bg-purple-700",
    },
    {
      title: "Hero Scroll Menu",
      description: "Manage scrollable hero menu items",
      icon: Utensils,
      href: "/dashboard/hero-scroll-menu",
      color: "bg-orange-600 hover:bg-orange-700",
    },
    {
      title: "About Section",
      description: "Edit about section content",
      icon: Settings,
      href: "/dashboard/about-section",
      color: "bg-pink-600 hover:bg-pink-700",
    },
    {
      title: "How We Work",
      description: "Manage how we work items",
      icon: Utensils,
      href: "/dashboard/how-we-work",
      color: "bg-indigo-600 hover:bg-indigo-700",
    },
    {
      title: "Gallery",
      description: "Manage gallery images",
      icon: ImageIcon,
      href: "/dashboard/gallery",
      color: "bg-cyan-600 hover:bg-cyan-700",
    },
    {
      title: "FAQ",
      description: "Manage frequently asked questions",
      icon: HelpCircle,
      href: "/dashboard/faq",
      color: "bg-yellow-600 hover:bg-yellow-700",
    },
    {
      title: "Events",
      description: "Manage restaurant events",
      icon: Calendar,
      href: "/dashboard/events",
      color: "bg-red-600 hover:bg-red-700",
    },
    {
      title: "Contact Section",
      description: "Edit contact information",
      icon: Settings,
      href: "/dashboard/contact-section",
      color: "bg-teal-600 hover:bg-teal-700",
    },
    {
      title: "Footer Contact",
      description: "Manage footer phone & email",
      icon: Settings,
      href: "/dashboard/footer-contact",
      color: "bg-slate-600 hover:bg-slate-700",
    },
    {
      title: "Navbar",
      description: "Manage navigation items",
      icon: Navigation,
      href: "/dashboard/navbar",
      color: "bg-emerald-700 hover:bg-emerald-800",
    },
    {
      title: "Team",
      description: "Manage team members",
      icon: Users,
      href: "/dashboard/team",
      color: "bg-fuchsia-600 hover:bg-fuchsia-700",
    },
    {
      title: "Testimonials",
      description: "Manage customer testimonials",
      icon: Quote,
      href: "/dashboard/testimonials",
      color: "bg-amber-600 hover:bg-amber-700",
    },
    {
      title: "Food Categories",
      description: "Manage marquee categories",
      icon: List,
      href: "/dashboard/food-categories",
      color: "bg-lime-600 hover:bg-lime-700",
    },
    {
      title: "Location Section",
      description: "Hours, address, map",
      icon: Map,
      href: "/dashboard/location-section",
      color: "bg-sky-600 hover:bg-sky-700",
    },
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      <DashboardHeader />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">CMS Dashboard</h1>
          <p className="text-slate-400 mt-2">Manage all sections of your restaurant website</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <Link key={section.href} href={section.href}>
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-emerald-500 transition-colors cursor-pointer h-full">
                  <div className={`${section.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{section.title}</h3>
                  <p className="text-slate-400 text-sm">{section.description}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </main>
    </div>
  )
}
