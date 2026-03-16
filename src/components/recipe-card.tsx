'use client'

import { Heart, Clock, Refrigerator, AlertTriangle } from 'lucide-react'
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
  const fridgeCount = recipe.ingredients.filter(i => i.from_fridge).length
  const expiringItems = recipe.ingredients.filter(i => i.is_expiring)

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{recipe.title}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 size-8"
            onClick={() => onSave(recipe)}
            disabled={isSaved || saving}
          >
            <Heart
              className={`size-4 transition-colors ${
                isSaved ? 'fill-red-500 text-red-500' : 'text-gray-400'
              }`}
            />
          </Button>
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
    </Card>
  )
}
