'use client'

import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const handleLogin = async (provider: 'google' | 'kakao') => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🧊 냉장고 매니저</h1>
        <p className="text-gray-500">식료품을 스마트하게 관리하세요</p>
      </div>

      <div className="w-full space-y-3">
        <button
          onClick={() => handleLogin('google')}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
        >
          Google로 시작하기
        </button>
        <button
          onClick={() => handleLogin('kakao')}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#FEE500] rounded-lg text-[#191919] font-medium hover:bg-[#FDD835] transition"
        >
          카카오로 시작하기
        </button>
      </div>
    </div>
  )
}
