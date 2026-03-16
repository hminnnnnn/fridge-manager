'use client'

import { useState } from 'react'
import { Heart, Clock, Refrigerator, AlertTriangle, ChevronDown, CheckCircle, Circle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { RecommendedRecipe } from '@/lib/types'

interface RecipeCardProps {
  recipe: RecommendedRecipe
  onSave: (recipe: RecommendedRecipe) => void
  isSaved?: boolean
  saving?: boolean
}

const difficultyColors: Record<string, string> = {
  '쉬움': 'bg-green-100 text-green-700 border-green-200',
  '보통': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  '어려움': 'bg-red-100 text-red-700 border-red-200',
}

export function RecipeCard({ recipe, onSave, isSaved, saving }: RecipeCardProps) {
  const [expanded, setExpanded] = useState(false)
  const fridgeCount = recipe.ingredients.filter(i => i.from_fridge).length
  const expiringItems = recipe.ingredients.filter(i => i.is_expiring)

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      {/* 요약 영역 — 클릭 시 펼치기 */}
      <div className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug">{recipe.title}</CardTitle>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={(e) => {
                  e.stopPropagation()
                  onSave(recipe)
                }}
                disabled={isSaved || saving}
              >
                <Heart
                  className={`size-4 transition-colors ${
                    isSaved ? 'fill-red-500 text-red-500' : 'text-gray-400'
                  }`}
                />
              </Button>
              <ChevronDown
                className={`size-4 text-gray-400 transition-transform duration-200 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className={difficultyColors[recipe.difficulty]}>
              {recipe.difficulty}
            </Badge>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="size-3" />
              {recipe.cook_time}
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          <p className="text-sm text-gray-600">{recipe.description}</p>

          <div className="flex items-center gap-1.5 text-xs text-emerald-600">
            <Refrigerator className="size-3.5" />
            <span>냉장고 재료 {fridgeCount}개 사용</span>
          </div>

          {expiringItems.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-orange-500">
              <AlertTriangle className="size-3.5" />
              <span>임박: {expiringItems.map(i => i.name).join(', ')}</span>
            </div>
          )}
        </CardContent>
      </div>

      {/* 상세 영역 — 펼쳐졌을 때만 표시 */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 space-y-4 animate-in slide-in-from-top-2 duration-200">
          {/* 재료 목록 */}
          <div>
            <h4 className="text-xs font-semibold text-gray-500 mb-2">재료</h4>
            <div className="space-y-1.5">
              {recipe.ingredients.map((ing, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {ing.from_fridge ? (
                    <CheckCircle className="size-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="size-3.5 text-gray-300 shrink-0" />
                  )}
                  <span className={ing.is_expiring ? 'text-orange-600 font-medium' : 'text-gray-700'}>
                    {ing.name}
                  </span>
                  <span className="text-gray-400 ml-auto text-xs">{ing.amount}</span>
                  {ing.is_expiring && (
                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0">임박</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 조리 순서 */}
          <div>
            <h4 className="text-xs font-semibold text-gray-500 mb-2">조리 순서</h4>
            <div className="space-y-2">
              {recipe.steps.map((step, i) => (
                <div key={i} className="flex gap-2.5">
                  <span className="flex items-center justify-center size-5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-700 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
