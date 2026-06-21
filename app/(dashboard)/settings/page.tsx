'use client'

import { Settings, Info, Bot, Globe } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

const envVars = [
  { key: 'NEXT_PUBLIC_SUPABASE_URL', description: 'Supabase project URL', status: 'Configured' as const },
  { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', description: 'Supabase anonymous key', status: 'Configured' as const },
  { key: 'OPENAI_API_KEY', description: 'OpenAI API key (server-only)', status: 'Available' as const },
]

const aiFeatures = [
  { name: 'Grammar', description: 'Improve, simplify, translate grammar rules with examples and practice' },
  { name: 'Vocabulary', description: 'Generate examples, synonyms, antonyms, and translations' },
  { name: 'Sentences', description: 'Explain, break down, and translate saved sentences' },
  { name: 'Reading Analyzer', description: 'Analyze articles for vocabulary, idioms, and grammar patterns' },
]

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your application configuration</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold">Environment Variables</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {envVars.map((env) => (
              <div key={env.key} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{env.key}</p>
                  <p className="text-xs text-gray-500">{env.description}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                  {env.status}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-400">
            Server-only variables are not exposed to the client. Configure them in your .env file or hosting dashboard.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold">AI Features</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aiFeatures.map((feature) => (
              <div key={feature.name} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{feature.name}</p>
                  <p className="text-xs text-gray-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-400">
            All AI features use OpenAI&apos;s GPT-4o-mini model. Ensure your API key is set in the environment variables.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold">About</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Application</span>
              <span className="text-gray-900 font-medium">English Learning Platform</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Framework</span>
              <span className="text-gray-900 font-medium">Next.js 16</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Database</span>
              <span className="text-gray-900 font-medium">Supabase (PostgreSQL)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">AI Provider</span>
              <span className="text-gray-900 font-medium">OpenAI</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Styling</span>
              <span className="text-gray-900 font-medium">Tailwind CSS v4</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
