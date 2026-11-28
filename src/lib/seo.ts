import { useEffect } from 'react'

export interface PageMetaOptions {
  title: string
  description: string
  path?: string
  noindex?: boolean
}

const SITE_ORIGIN = 'https://099labs.name.ng'

/** Updates document title, meta description, canonical URL, and robots tag per route. */
export function usePageMeta({ title, description, path = '/', noindex = false }: PageMetaOptions) {
  useEffect(() => {
    document.title = title

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null
      if (!el) {
        el = document.createElement('meta')
        el.name = name
        document.head.appendChild(el)
      }
      el.content = content
    }

    setMeta('description', description)
    setMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
  }, [title, description, path, noindex])
}
