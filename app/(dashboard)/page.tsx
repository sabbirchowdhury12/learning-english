import { BookOpen, BookText, Languages, MessageSquare, Save, Mic } from 'lucide-react'
import Link from 'next/link'

const stats = [
  { label: 'Grammar Rules', icon: BookOpen, href: '/grammar', color: 'text-blue-600 bg-blue-50' },
  { label: 'Vocabulary', icon: BookText, href: '/vocabulary', color: 'text-green-600 bg-green-50' },
  { label: 'Idioms', icon: Languages, href: '/idioms', color: 'text-purple-600 bg-purple-50' },
  { label: 'Phrasal Verbs', icon: MessageSquare, href: '/phrasal-verbs', color: 'text-orange-600 bg-orange-50' },
  { label: 'Saved Sentences', icon: Save, href: '/saved-sentences', color: 'text-teal-600 bg-teal-50' },
  { label: 'Pronunciation', icon: Mic, href: '/pronunciation', color: 'text-rose-600 bg-rose-50' },
]

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome to your English Learning Platform</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className={`inline-flex p-3 rounded-lg ${item.color} mb-4`}>
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {item.label}
            </h3>
            <p className="text-sm text-gray-500 mt-1">Start learning</p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <Link href="/reading-analyzer" className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-sm font-medium text-gray-700">Analyze an article</span>
          </Link>
          <Link href="/grammar" className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-sm font-medium text-gray-700">Review grammar rules</span>
          </Link>
          <Link href="/vocabulary" className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            <span className="text-sm font-medium text-gray-700">Add new vocabulary</span>
          </Link>
          <Link href="/pronunciation" className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <div className="w-2 h-2 rounded-full bg-rose-500" />
            <span className="text-sm font-medium text-gray-700">Practice pronunciation</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
