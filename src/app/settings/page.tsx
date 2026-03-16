'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BottomNav } from '@/components/bottom-nav'
import { Settings, User, Mail, LogOut } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setEmail(user.email || '')
        setDisplayName(user.user_metadata?.full_name || user.email || '')
      }
    })
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="pb-20 bg-gray-50/50 min-h-screen">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="size-9 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Settings className="size-5 text-emerald-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">설정</h1>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-4">
          <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
            <div className="size-9 bg-gray-100 rounded-xl flex items-center justify-center">
              <User className="size-4 text-gray-500" />
            </div>
            <div>
              <div className="text-xs text-gray-400">이름</div>
              <div className="font-medium text-gray-900 text-sm">{displayName}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-4">
            <div className="size-9 bg-gray-100 rounded-xl flex items-center justify-center">
              <Mail className="size-4 text-gray-500" />
            </div>
            <div>
              <div className="text-xs text-gray-400">이메일</div>
              <div className="font-medium text-gray-900 text-sm">{email}</div>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-600 rounded-2xl font-medium hover:bg-gray-50 transition-colors shadow-sm"
        >
          <LogOut className="size-4" />
          로그아웃
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
