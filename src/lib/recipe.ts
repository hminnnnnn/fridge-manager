import { GoogleGenerativeAI } from '@google/generative-ai'
import { calculateDaysUntilExpiry } from './status'
import type { FridgeItem, RecipeIngredient, RecommendedRecipe } from './types'

const RECIPE_PROMPT_TEMPLATE = `현재 냉장고 재료:
{items}

위 재료로 만들 수 있는 요리 3가지를 추천해주세요.
임박한 재료를 우선 활용하는 레시피를 추천해주세요.
부족한 기본 양념(소금, 간장, 설탕, 식용유 등)은 있다고 가정합니다.

반드시 아래 JSON 형식으로만 응답해주세요:
{
  "recipes": [
    {
      "title": "요리 이름",
      "difficulty": "쉬움|보통|어려움 중 하나",
      "cook_time": "소요시간 (예: 15분)",
      "description": "한 줄 설명",
      "ingredients": [
        {"name": "재료명", "amount": "분량"}
      ],
      "steps": ["조리 1단계", "조리 2단계"]
    }
  ]
}
JSON만 출력하세요. 다른 텍스트는 포함하지 마세요.`

export function buildRecipePrompt(items: FridgeItem[]): string {
  const expiring: string[] = []
  const fresh: string[] = []

  for (const item of items) {
    if (!item.expiry_date) {
      fresh.push(`${item.name} ${item.quantity}${item.unit}`)
      continue
    }
    const days = calculateDaysUntilExpiry(item.expiry_date)
    const label = `${item.name} ${item.quantity}${item.unit} (D${days <= 0 ? days : '-' + days})`
    if (days <= 3) {
      expiring.push(label)
    } else {
      fresh.push(label)
    }
  }

  const lines: string[] = []
  if (expiring.length > 0) lines.push(`[임박] ${expiring.join(', ')}`)
  if (fresh.length > 0) lines.push(`[신선] ${fresh.join(', ')}`)

  return RECIPE_PROMPT_TEMPLATE.replace('{items}', lines.join('\n'))
}

export function parseRecipeResponse(text: string): Array<{
  title: string
  difficulty: string
  cook_time: string
  description: string
  ingredients: Array<{ name: string; amount: string }>
  steps: string[]
}> {
  let jsonStr = text.trim()

  // Try code block extraction first
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim()
  }

  const parsed = JSON.parse(jsonStr)

  if (!parsed.recipes || !Array.isArray(parsed.recipes)) {
    throw new Error('Invalid recipe response: missing recipes array')
  }

  return parsed.recipes
}

export function enrichRecipeIngredients(
  ingredients: Array<{ name: string; amount: string }>,
  fridgeItems: FridgeItem[]
): RecipeIngredient[] {
  return ingredients.map((ing) => {
    const matched = fridgeItems.find((fi) =>
      fi.name.includes(ing.name) || ing.name.includes(fi.name)
    )
    const isExpiring = matched?.expiry_date
      ? calculateDaysUntilExpiry(matched.expiry_date) <= 3
      : false

    return {
      name: ing.name,
      amount: ing.amount,
      from_fridge: !!matched,
      is_expiring: isExpiring,
    }
  })
}

function normalizeDifficulty(d: string): '쉬움' | '보통' | '어려움' {
  if (['쉬움', '보통', '어려움'].includes(d)) return d as '쉬움' | '보통' | '어려움'
  return '보통'
}

export async function recommendRecipes(fridgeItems: FridgeItem[]): Promise<RecommendedRecipe[]> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const prompt = buildRecipePrompt(fridgeItems)
  const result = await model.generateContent(prompt)
  const text = result.response.text()

  const rawRecipes = parseRecipeResponse(text)

  return rawRecipes.map((raw) => {
    const enriched = enrichRecipeIngredients(raw.ingredients, fridgeItems)
    return {
      title: raw.title,
      difficulty: normalizeDifficulty(raw.difficulty),
      cook_time: raw.cook_time,
      description: raw.description,
      ingredients: enriched,
      steps: raw.steps,
      used_fridge_items: enriched.filter((i) => i.from_fridge).map((i) => i.name),
    }
  })
}
