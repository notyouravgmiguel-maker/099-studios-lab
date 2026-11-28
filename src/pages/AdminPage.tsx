import { useEffect } from 'react'
import GlassAdminDashboard from '@/components/ui/glass-admin-dashboard'

export default function AdminPage() {
  useEffect(() => {
    document.title = 'Admin — 099 Studios'
    // keep the admin out of search results
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      meta.remove()
      document.title = '099 Studios — Lab'
    }
  }, [])
  return <GlassAdminDashboard accent='#f2140c' theme='dark' />
}
