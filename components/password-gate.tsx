'use client'

import { useState, useEffect } from 'react'
import { Lock, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const PASSWORD_KEY = 'app_auth'
const SITE_PASSWORD = 'english123'

export function PasswordGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(PASSWORD_KEY)
    if (stored === 'true') {
      setAuthed(true)
    }
    setChecking(false)
  }, [])

  const handleLogin = () => {
    if (password === SITE_PASSWORD) {
      localStorage.setItem(PASSWORD_KEY, 'true')
      setAuthed(true)
      setError('')
    } else {
      setError('Wrong password')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(PASSWORD_KEY)
    setAuthed(false)
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    )
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Protected</h1>
            <p className="text-sm text-gray-500">Enter password to access the app</p>
          </div>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              autoFocus
            />
            {error && <p className="text-sm text-red-500 text-center">{error}</p>}
            <Button className="w-full" onClick={handleLogin}>
              <Lock className="w-4 h-4" />
              Unlock
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <button
        onClick={handleLogout}
        className="fixed bottom-4 right-4 z-50 p-2 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
        title="Lock app"
      >
        <LogOut className="w-4 h-4 text-gray-500" />
      </button>
      {children}
    </>
  )
}
