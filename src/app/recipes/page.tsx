'use client'

import { useState, useEffect, useCallback } from 'react'
import { ChefHat, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RecipeCard } from '@/components/recipe-card'
import { SavedRecipeList } from '@/components/saved-recipe-list'
import { BottomNav } from '@/components/bottom-nav'
import { toast } from 'sonner'
import type { RecommendedRecipe, SavedRecipe } from '@/lib/types'

export default function RecipesPage() {
  const [recommendations, setRecommendations] = useState<RecommendedRecipe[]>([])
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([])
  const [loading, setLoading] = useState(false)
  const [savedLoading, setSavedLoading] = useState(true)
  const [savingTitle, setSavingTitle] = useState<string | null>(null)

  const fetchSavedRecipes = useCallback(async () => {
    try {
      const res = await fetch('/api/recipes')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setSavedRecipes(data.recipes || [])
    } catch {
      toast.error('저장된 레시피를 불러오지 못했습니다')
    } finally {
      setSavedLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSavedRecipes()
  }, [fetchSavedRecipes])

  const handleRecommend = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/recipes/recommend', { method: 'POST' })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || '추천 실패')
        return
      }

      setRecommendations(data.recipes || [])
    } catch {
      toast.error('네트워크 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (recipe: RecommendedRecipe) => {
    setSavingTitle(recipe.title)
    try {
      const res = await fetch('/api/recipes/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe),
      })

      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || '저장 실패')
        return
      }

      toast.success(`"${recipe.title}" 저장 완료`)
      fetchSavedRecipes()
    } catch {
      toast.error('저장 중 오류가 발생했습니다')
    } finally {
      setSavingTitle(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 레시피를 삭제할까요?')) return

    try {
      const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast.success('레시피가 삭제되었습니다')
      fetchSavedRecipes()
    } catch {
      toast.error('삭제 실패')
    }
  }

  const savedTitles = new Set(savedRecipes.map(r => r.title))

  return (
    <div className="pb-20 px-4 pt-6">
      <h1 className="text-xl font-bold mb-4">레시피 추천</h1>

      {/* CTA 버튼 */}
      <Button
        className="w-full h-12 text-base gap-2 bg-emerald-600 hover:bg-emerald-700"
        onClick={handleRecommend}
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <ChefHat className="size-5" />
        )}
        {loading ? 'AI가 레시피를 고르는 중...' : '지금 뭐 해먹지?'}
      </Button>

      {/* 추천 결과 */}
      {recommendations.length > 0 && (
        <div className="mt-6 space-y-3">
          <h2 className="text-sm font-semibold text-gray-500">추천 레시피</h2>
          {recommendations.map((recipe, i) => (
            <RecipeCard
              key={`${recipe.title}-${i}`}
              recipe={recipe}
              onSave={handleSave}
              isSaved={savedTitles.has(recipe.title)}
              saving={savingTitle === recipe.title}
            />
          ))}
        </div>
      )}

      {/* 빈 상태 (추천 전) */}
      {recommendations.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <ChefHat className="size-12 mb-3 stroke-[1.2]" />
          <p className="text-sm">버튼을 눌러 레시피를 추천받아보세요</p>
        </div>
      )}

      {/* 저장된 레시피 */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold text-gray-500 mb-3">저장된 레시피</h2>
        {savedLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="size-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <SavedRecipeList recipes={savedRecipes} onDelete={handleDelete} />
        )}
      </div>

      <BottomNav />
    </div>
  )
}
