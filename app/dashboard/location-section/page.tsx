"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardHeader from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"

interface LocationSection { _id?: string; address: string; openingLine1: string; openingLine2?: string; socialLinks: { facebook?: string; twitter?: string; linkedin?: string; whatsapp?: string }; mapEmbedUrl: string }

export default function LocationSectionPage(){
  const router = useRouter()
  const [data, setData] = useState<LocationSection>({ address: '', openingLine1: '', openingLine2: '', socialLinks: {}, mapEmbedUrl: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(()=>{ const t=localStorage.getItem('token'); if(!t){router.push('/login')} else { fetchData() } },[router])

  const fetchData = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/location-section`)
      if(res.status === 404){ setData({ address:'', openingLine1:'', openingLine2:'', socialLinks:{}, mapEmbedUrl:'' }) }
      else if(!res.ok){ throw new Error('Failed to fetch location section') }
      else { setData(await res.json()) }
    } catch(err){ setError(err instanceof Error ? err.message : 'Failed to load data') }
    finally { setLoading(false) }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if(name.startsWith('socialLinks.')){
      const key = name.split('.')[1] as keyof LocationSection['socialLinks']
      setData((prev)=> ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }))
    } else {
      setData((prev)=> ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setSaving(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/location-section`, { method:'PUT', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(data) })
      if(!res.ok) throw new Error('Failed to save location section')
      setSuccess('Location section updated successfully!')
      setTimeout(()=> router.push('/dashboard'), 1500)
    } catch(err){ setError(err instanceof Error ? err.message : 'Failed to save') }
    finally { setSaving(false) }
  }

  if(loading){ return (<div className="min-h-screen bg-slate-900"><DashboardHeader /><main className="max-w-4xl mx-auto px-4 py-8"><div className="flex justify-center items-center py-12"><div className="text-slate-400">Loading...</div></div></main></div>) }

  return (
    <div className="min-h-screen bg-slate-900">
      <DashboardHeader />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/dashboard"><Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700 mb-8 bg-transparent"><ArrowLeft className="w-4 h-4 mr-2" />Back</Button></Link>
        <div className="mb-8"><h1 className="text-3xl font-bold text-white">Location Section</h1><p className="text-slate-400 mt-2">Edit address, hours, map</p></div>
        <Card className="bg-slate-800 border-slate-700"><CardHeader><CardTitle className="text-white">Location</CardTitle></CardHeader><CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="bg-red-900/20 border border-red-700 text-red-400 p-4 rounded-lg">{error}</div>}
            {success && <div className="bg-green-900/20 border border-green-700 text-green-400 p-4 rounded-lg">{success}</div>}

            <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Address</label><Input name="address" value={data.address} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Opening Line 1</label><Input name="openingLine1" value={data.openingLine1} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white" required/></div>
            <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Opening Line 2 (optional)</label><Input name="openingLine2" value={data.openingLine2 || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white"/></div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Facebook</label><Input name="socialLinks.facebook" value={data.socialLinks.facebook || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white"/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Twitter</label><Input name="socialLinks.twitter" value={data.socialLinks.twitter || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white"/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">LinkedIn</label><Input name="socialLinks.linkedin" value={data.socialLinks.linkedin || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white"/></div>
              <div className="space-y-2"><label className="text-sm font-medium text-slate-300">WhatsApp</label><Input name="socialLinks.whatsapp" value={data.socialLinks.whatsapp || ''} onChange={handleChange} className="bg-slate-700 border-slate-600 text-white"/></div>
            </div>

            <div className="space-y-2"><label className="text-sm font-medium text-slate-300">Map Embed URL</label><Input name="mapEmbedUrl" value={data.mapEmbedUrl} onChange={handleChange} placeholder="https://maps.google.com/..." className="bg-slate-700 border-slate-600 text-white" required/></div>

            <div className="flex gap-4">
              <Button type="submit" disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">{saving ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Saving...</>) : 'Save Changes'}</Button>
              <Button type="button" onClick={()=>router.push('/dashboard')} variant="outline" className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700">Cancel</Button>
            </div>
          </form>
        </CardContent></Card>
      </main>
    </div>
  )
}
