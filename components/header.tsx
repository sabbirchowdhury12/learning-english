'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, Circle, User } from 'lucide-react'
import { globalSearch } from '@/actions/search'
import Link from 'next/link'
import type { SearchResult } from '@/types'

export function Header() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [open, setOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  async function handleSearch(value: string) {
    setQuery(value)
    if (value.trim()) {
      const res = await globalSearch(value)
      setResults(res)
      setOpen(true)
    } else {
      setResults([])
      setOpen(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16">
      <div className="flex items-center justify-between h-full px-6 ml-[260px]">
        <div ref={searchRef} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search grammar, vocabulary, idioms..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
          {open && results.length > 0 && (
            <div className="absolute top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
              {results.map((r, i) => (
                <Link
                  key={`${r.type}-${r.id}-${i}`}
                  href={r.url}
                  onClick={() => { setOpen(false); setQuery('') }}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 border-b last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{r.title}</p>
                    <p className="text-xs text-gray-500 truncate">{r.subtitle}</p>
                  </div>
                  <span className="text-xs text-gray-400 capitalize shrink-0">{r.type.replace('_', ' ')}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Circle className="w-2.5 h-2.5 fill-green-500 text-green-500" />
            OpenAI Ready
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700">
            <User className="w-4 h-4" />
            Learner
          </div>
        </div>
      </div>
    </header>
  )
}
