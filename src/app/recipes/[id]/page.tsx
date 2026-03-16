'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Clock, Trash2, CheckCircle, Circle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { BottomNav } from '@/components/bottom-nav'
import { toast } from 'sonner'
import type { SavedRecipe } from '@/lib/types'

const difficultyColors: Record<string, string> = {
  '쉬움': 'bg-green-100 text-green-700 border-green-200',
  '보통': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  '어려움': 'bg-red-100 text-red-700 border-red-200',
}

export default function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [recipe, setRecipe] = useState<SavedRecipe | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRecipe() {
      try {
        const res = await fetch(`/api/recipes/${id}`)
        if (!res.ok) throw new Error('Not found')
        const data = await res.json()
        setRecipe(data.recipe)
      } catch {
        toast.error('레시피를 불러올 수 없습니다')
        router.push('/recipes')
      } finally {
        setLoading(false)
      }
    }
    fetchRecipe()
  }, [id, router])

  const handleDelete = async () => {
    if (!confirm('이 레시피를 삭제할까요?')) return

    try {
      const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed')
      toast.success('레시피가 삭제되었습니다')
      router.push('/recipes')
    } catch {
      toast.error('삭제에 실패했습니다')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="size-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!recipe) return null

  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : []
  const steps = Array.isArray(recipe.steps) ? recipe.steps : []

  return (
    <div className="pb-20 px-4 pt-4">
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => router.push('/recipes')}
        >
          <ArrowLeft className="size-5" />
        </Button>
        <h1 className="text-lg font-bold flex-1 truncate">{recipe.title}</h1>
      </div>

      {/* 메타 정보 */}
      <div className="flex items-center gap-3 mb-3">
        <Badge variant="outline" className={difficultyColors[recipe.difficulty]}>
          {recipe.difficulty}
        </Badge>
        <span className="flex items-center gap-1 text-sm text-gray-500">
          <Clock className="size-4" />
          {recipe.cook_time}
        </span>
      </div>

      {recipe.description && (
        <p className="text-sm text-gray-600 mb-5">{recipe.description}</p>
      )}

      {/* 재료 */}
      <section className="mb-6">
        <h2 className="text-sm font-semibold text-gray-500 mb-2">재료</h2>
        <Card>
          <CardContent className="py-3 px-4 space-y-2">
            {ingredients.map((ing, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                {ing.from_fridge ? (
                  <CheckCircle className="size-4 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="size-4 text-gray-300 shrink-0" />
                )}
                <span className={ing.is_expiring ? 'text-orange-600 font-medium' : ''}>
                  {ing.name}
                </span>
                <span className="text-gray-400 ml-auto text-xs">{ing.amount}</span>
                {ing.is_expiring && (
                  <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                    임박
                  </Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* 조리 순서 */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-gray-500 mb-2">조리 순서</h2>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-3">
              <span className="flex items-center justify-center size-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-gray-700 leading-relaxed">{step as string}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 삭제 버튼 */}
      <Button
        variant="outline"
        className="w-full text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
        onClick={handleDelete}
      >
        <Trash2 className="size-4 mr-2" />
        레시피 삭제
      </Button>

      <BottomNav />
    </div>
  )
}
