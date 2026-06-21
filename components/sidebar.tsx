'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Mic, BookOpen, BookText, Languages, MessageSquare, FileText, Save, Settings, GraduationCap,
} from 'lucide-react'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/pronunciation', label: 'Pronunciation Checker', icon: Mic },
  { href: '/grammar', label: 'Grammar', icon: BookOpen },
  { href: '/vocabulary', label: 'Vocabulary', icon: BookText },
  { href: '/idioms', label: 'Idioms', icon: Languages },
  { href: '/phrasal-verbs', label: 'Phrasal Verbs', icon: MessageSquare },
  { href: '/reading-analyzer', label: 'Reading Analyzer', icon: FileText },
  { href: '/saved-sentences', label: 'Saved Sentences', icon: Save },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-white border-r border-gray-200 z-40 flex flex-col">
      <div className="flex items-center gap-3 px-6 py-5 border-b">
        <GraduationCap className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-lg font-bold text-gray-900">English Learn</h1>
          <p className="text-xs text-gray-500">Personal Learning Platform</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
