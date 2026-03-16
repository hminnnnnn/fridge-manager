'use client'

import { useRouter } from 'next/navigation'
import { Trash2, Clock, Bookmark } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { SavedRecipe } from '@/lib/types'

interface SavedRecipeListProps {
  recipes: SavedRecipe[]
  onDelete: (id: string) => void
}

const difficultyColors: Record<string, string> = {
  '쉬움': 'bg-green-100 text-green-700 border-green-200',
  '보통': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  '어려움': 'bg-red-100 text-red-700 border-red-200',
}

export function SavedRecipeList({ recipes, onDelete }: SavedRecipeListProps) {
  const router = useRouter()

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
        <Bookmark className="size-10 mb-2 stroke-[1.5]" />
        <p className="text-sm">아직 저장된 레시피가 없어요</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {recipes.map((recipe) => (
        <Card
          key={recipe.id}
          className="cursor-pointer transition-shadow hover:shadow-md"
          onClick={() => router.push(`/recipes/${recipe.id}`)}
        >
          <CardContent className="flex items-center justify-between py-3 px-4">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{recipe.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${difficultyColors[recipe.difficulty]}`}>
                  {recipe.difficulty}
                </Badge>
                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                  <Clock className="size-3" />
                  {recipe.cook_time}
                </span>
              </div>
              {recipe.used_fridge_items.length > 0 && (
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {recipe.used_fridge_items.slice(0, 4).map((item) => (
                    <Badge key={item} variant="secondary" className="text-[10px] px-1.5 py-0">
                      {item}
                    </Badge>
                  ))}
                  {recipe.used_fridge_items.length > 4 && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      +{recipe.used_fridge_items.length - 4}
                    </Badge>
                  )}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 size-8 text-gray-400 hover:text-red-500"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(recipe.id)
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
