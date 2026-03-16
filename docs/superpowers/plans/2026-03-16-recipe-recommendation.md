# 레시피 추천 기능 구현 계획

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 냉장고 재료 기반 Gemini AI 레시피 추천 + 즐겨찾기 저장 기능 구현

**Architecture:** Gemini 2.0 Flash에 냉장고 재료를 텍스트로 전달하여 3개 레시피를 JSON으로 받고, 서버에서 `from_fridge`/`is_expiring` 플래그를 보강한 뒤 클라이언트에 반환. 저장된 레시피는 `saved_recipes` 테이블(JSONB)에 보관.

**Tech Stack:** Next.js 16 App Router, Gemini 2.0 Flash, Supabase (PostgreSQL + RLS), shadcn/ui, Lucide React, Vitest

**Spec:** `docs/superpowers/specs/2026-03-16-recipe-recommendation-design.md`

---

## Chunk 1: 타입 + DB + Gemini 로직

### Task 1: TypeScript 타입 정의

**Files:**
- Modify: `src/lib/types.ts`

- [ ] **Step 1: 레시피 관련 타입 추가**

`src/lib/types.ts` 파일 끝에 아래 타입을 추가:

```typescript
export interface RecipeIngredient {
  name: string
  amount: string
  from_fridge: boolean
  is_expiring: boolean
}

export interface RecommendedRecipe {
  title: string
  difficulty: '쉬움' | '보통' | '어려움'
  cook_time: string
  description: string
  ingredients: RecipeIngredient[]
  steps: string[]
  used_fridge_items: string[]
}

export interface SavedRecipe extends RecommendedRecipe {
  id: string
  user_id: string
  created_at: string
}
```

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`
Expected: 기존 타입과 충돌 없이 통과

- [ ] **Step 3: 커밋**

```bash
git add src/lib/types.ts
git commit -m "feat: add recipe-related TypeScript types"
```

---

### Task 2: DB 마이그레이션 SQL 생성

**Files:**
- Create: `supabase/migrations/002_saved_recipes.sql`

- [ ] **Step 1: 마이그레이션 파일 생성**

```sql
-- saved_recipes 테이블 생성
CREATE TABLE saved_recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('쉬움', '보통', '어려움')),
  cook_time TEXT,
  description TEXT,
  ingredients JSONB NOT NULL DEFAULT '[]',
  steps JSONB NOT NULL DEFAULT '[]',
  used_fridge_items TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS 활성화
ALTER TABLE saved_recipes ENABLE ROW LEVEL SECURITY;

-- 사용자별 데이터 접근 정책
CREATE POLICY "Users can manage own recipes"
  ON saved_recipes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

- [ ] **Step 2: 커밋**

```bash
git add supabase/migrations/002_saved_recipes.sql
git commit -m "feat: add saved_recipes table migration"
```

> **NOTE:** 사용자가 Supabase SQL Editor에서 직접 실행해야 합니다. 구현 완료 후 안내합니다.

---

### Task 3: Gemini 레시피 추천 로직

**Files:**
- Create: `src/lib/recipe.ts`
- Reference: `src/lib/claude.ts` (Gemini 호출 패턴 참고)
- Reference: `src/lib/status.ts` (calculateDaysUntilExpiry 사용)
- Reference: `src/lib/types.ts` (FridgeItem, RecipeIngredient, RecommendedRecipe)

- [ ] **Step 1: 테스트 파일 작성**

Create: `src/lib/__tests__/recipe.test.ts`

```typescript
import { describe, it, expect } from 'vitest'
import { buildRecipePrompt, parseRecipeResponse, enrichRecipeIngredients } from '../recipe'
import type { FridgeItem } from '../types'

const mockItems: FridgeItem[] = [
  {
    id: '1', user_id: 'u1', name: '삼겹살', category: '육류',
    quantity: 1, unit: '팩', purchase_date: '2026-03-14',
    expiry_date: '2026-03-17', storage_type: '냉장',
    memo: null, consumed_at: null, scan_id: null,
    created_at: '2026-03-14', updated_at: '2026-03-14'
  },
  {
    id: '2', user_id: 'u1', name: '계란', category: '유제품',
    quantity: 10, unit: '개', purchase_date: '2026-03-10',
    expiry_date: '2026-03-30', storage_type: '냉장',
    memo: null, consumed_at: null, scan_id: null,
    created_at: '2026-03-10', updated_at: '2026-03-10'
  },
]

describe('buildRecipePrompt', () => {
  it('should categorize items by expiry status', () => {
    const prompt = buildRecipePrompt(mockItems)
    expect(prompt).toContain('냉장고 재료')
    expect(prompt).toContain('삼겹살')
    expect(prompt).toContain('계란')
    expect(prompt).toContain('JSON')
  })
})

describe('parseRecipeResponse', () => {
  it('should parse valid JSON response', () => {
    const json = JSON.stringify({
      recipes: [{
        title: '삼겹살 볶음',
        difficulty: '쉬움',
        cook_time: '15분',
        description: '간단한 볶음',
        ingredients: [{ name: '삼겹살', amount: '300g' }],
        steps: ['볶는다']
      }]
    })
    const result = parseRecipeResponse(json)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('삼겹살 볶음')
  })

  it('should parse JSON from code block', () => {
    const text = '```json\n{"recipes":[{"title":"테스트","difficulty":"보통","cook_time":"10분","description":"설명","ingredients":[],"steps":["1"]}]}\n```'
    const result = parseRecipeResponse(text)
    expect(result).toHaveLength(1)
  })

  it('should throw on invalid response', () => {
    expect(() => parseRecipeResponse('invalid')).toThrow()
  })
})

describe('enrichRecipeIngredients', () => {
  it('should mark fridge items as from_fridge', () => {
    const ingredients = [
      { name: '삼겹살', amount: '300g' },
      { name: '간장', amount: '2큰술' },
    ]
    const result = enrichRecipeIngredients(ingredients, mockItems)
    expect(result[0].from_fridge).toBe(true)
    expect(result[1].from_fridge).toBe(false)
  })
})
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx vitest run src/lib/__tests__/recipe.test.ts`
Expected: FAIL — recipe 모듈이 존재하지 않음

- [ ] **Step 3: recipe.ts 구현**

Create: `src/lib/recipe.ts`

```typescript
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
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx vitest run src/lib/__tests__/recipe.test.ts`
Expected: 모든 테스트 PASS

- [ ] **Step 5: 커밋**

```bash
git add src/lib/recipe.ts src/lib/__tests__/recipe.test.ts
git commit -m "feat: add Gemini recipe recommendation logic with tests"
```

---

## Chunk 2: API 라우트

### Task 4: 레시피 추천 API

**Files:**
- Create: `src/app/api/recipes/recommend/route.ts`
- Reference: `src/app/api/scan/route.ts` (인증 + 에러 패턴)
- Reference: `src/lib/recipe.ts`

- [ ] **Step 1: 추천 API 라우트 작성**

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { recommendRecipes } from '@/lib/recipe'

// 사용자별 쿨다운 (10초)
const cooldownMap = new Map<string, number>()
const COOLDOWN_MS = 10_000

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 쿨다운 체크
  const lastRequest = cooldownMap.get(user.id) ?? 0
  if (Date.now() - lastRequest < COOLDOWN_MS) {
    return NextResponse.json(
      { error: '잠시 후 다시 시도해주세요 (10초 쿨다운)' },
      { status: 429 }
    )
  }
  cooldownMap.set(user.id, Date.now())

  // 소비 안 된 아이템 조회
  const { data: items, error: fetchError } = await supabase
    .from('fridge_items')
    .select('*')
    .eq('user_id', user.id)
    .is('consumed_at', null)
    .order('expiry_date', { ascending: true })

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  if (!items || items.length === 0) {
    return NextResponse.json(
      { error: '냉장고에 재료가 없습니다. 먼저 재료를 등록해주세요.' },
      { status: 422 }
    )
  }

  try {
    const recipes = await recommendRecipes(items)
    return NextResponse.json({ recipes })
  } catch (err) {
    console.error('[recipes/recommend]', err)
    const message = err instanceof Error ? err.message : 'AI 추천 실패'
    return NextResponse.json({ error: message }, { status: 422 })
  }
}
```

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add src/app/api/recipes/recommend/route.ts
git commit -m "feat: add recipe recommendation API endpoint"
```

---

### Task 5: 레시피 저장/조회/삭제 API

**Files:**
- Create: `src/app/api/recipes/route.ts` (GET: 목록)
- Create: `src/app/api/recipes/save/route.ts` (POST: 저장)
- Create: `src/app/api/recipes/[id]/route.ts` (GET: 상세, DELETE: 삭제)
- Reference: `src/app/api/items/route.ts` (CRUD 패턴)

- [ ] **Step 1: 저장 API 작성**

Create: `src/app/api/recipes/save/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const VALID_DIFFICULTIES = ['쉬움', '보통', '어려움']

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, difficulty, cook_time, description, ingredients, steps, used_fridge_items } = body

  if (!title || !Array.isArray(ingredients) || !Array.isArray(steps)) {
    return NextResponse.json({ error: '필수 항목이 누락되었습니다' }, { status: 400 })
  }

  const normalizedDifficulty = VALID_DIFFICULTIES.includes(difficulty) ? difficulty : '보통'

  const { data, error } = await supabase
    .from('saved_recipes')
    .insert({
      user_id: user.id,
      title,
      difficulty: normalizedDifficulty,
      cook_time: cook_time || null,
      description: description || null,
      ingredients,
      steps,
      used_fridge_items: used_fridge_items || [],
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ recipe: data }, { status: 201 })
}
```

- [ ] **Step 2: 목록 조회 API 작성**

Create: `src/app/api/recipes/route.ts`

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('saved_recipes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ recipes: data })
}
```

- [ ] **Step 3: 상세 조회 + 삭제 API 작성**

Create: `src/app/api/recipes/[id]/route.ts`

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('saved_recipes')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: '레시피를 찾을 수 없습니다' }, { status: 404 })
  }

  return NextResponse.json({ recipe: data })
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { error } = await supabase
    .from('saved_recipes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add src/app/api/recipes/
git commit -m "feat: add recipe CRUD API routes (save, list, detail, delete)"
```

---

## Chunk 3: UI 컴포넌트 + 페이지

### Task 6: BottomNav 4탭 확장

**Files:**
- Modify: `src/components/bottom-nav.tsx`

- [ ] **Step 1: BottomNav에 레시피 탭 추가**

기존 3개 네비게이션에 레시피 탭을 추가. Lucide `ChefHat` 아이콘 사용.
기존 네비게이션 항목:
- `/dashboard` → 냉장고
- `/scan` → 스캔
- `/settings` → 설정

추가할 항목 (스캔과 설정 사이에 삽입):
- `/recipes` → 레시피 (ChefHat 아이콘)

네비게이션 배열에 항목 추가, padding 조정 (`px-5` → `px-3` 또는 flex 균등 분배).

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: 커밋**

```bash
git add src/components/bottom-nav.tsx
git commit -m "feat: add recipe tab to bottom navigation"
```

---

### Task 7: RecipeCard 컴포넌트

**Files:**
- Create: `src/components/recipe-card.tsx`
- Reference: `src/components/item-card.tsx` (카드 패턴)

- [ ] **Step 1: RecipeCard 컴포넌트 작성**

shadcn Card + Badge + Lucide 아이콘 활용.
Props:
- `recipe: RecommendedRecipe`
- `onSave: (recipe: RecommendedRecipe) => void`
- `isSaved?: boolean`

표시 항목:
- 제목 (bold)
- 난이도 Badge (색상: 쉬움=green, 보통=yellow, 어려움=red)
- 소요시간 (Clock 아이콘)
- 냉장고 재료 매칭 수 (Refrigerator 아이콘 + "냉장고 재료 N개 사용")
- 임박 재료 하이라이트 (AlertTriangle + 주황 텍스트)
- 하트 버튼 (Heart / HeartOff 아이콘, 토글)
- 한 줄 설명

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`

- [ ] **Step 3: 커밋**

```bash
git add src/components/recipe-card.tsx
git commit -m "feat: add RecipeCard component"
```

---

### Task 8: SavedRecipeList 컴포넌트

**Files:**
- Create: `src/components/saved-recipe-list.tsx`

- [ ] **Step 1: SavedRecipeList 컴포넌트 작성**

저장된 레시피 목록을 표시하는 컴포넌트.
Props:
- `recipes: SavedRecipe[]`
- `onSelect: (id: string) => void`
- `onDelete: (id: string) => void`

각 항목:
- shadcn Card로 감싸기
- 제목, 난이도 Badge, 소요시간
- 사용된 냉장고 재료 태그 (Badge)
- 삭제 버튼 (Trash2 아이콘)
- 클릭 시 상세 페이지로 이동

빈 상태: Bookmark 아이콘 + "아직 저장된 레시피가 없어요"

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`

- [ ] **Step 3: 커밋**

```bash
git add src/components/saved-recipe-list.tsx
git commit -m "feat: add SavedRecipeList component"
```

---

### Task 9: 레시피 메인 페이지

**Files:**
- Create: `src/app/recipes/page.tsx`

- [ ] **Step 1: 레시피 메인 페이지 작성**

`'use client'` 페이지.

상태 관리:
- `recommendations: RecommendedRecipe[]` — 추천 결과
- `savedRecipes: SavedRecipe[]` — 저장된 레시피
- `loading: boolean` — 추천 로딩
- `savedLoading: boolean` — 저장 목록 로딩

동작:
1. 마운트 시 저장된 레시피 목록 fetch (`GET /api/recipes`)
2. CTA 버튼 클릭 → `POST /api/recipes/recommend` 호출 → 결과 표시
3. 하트 클릭 → `POST /api/recipes/save` → 저장 목록 갱신
4. 저장된 레시피 클릭 → `router.push('/recipes/[id]')`
5. 삭제 → `DELETE /api/recipes/[id]` → 목록 갱신

UI 구조:
```
<header> 레시피 추천 </header>
<Button> 🍳 지금 뭐 해먹지? </Button>  ← CTA (ChefHat 아이콘)

{loading && <Spinner />}
{recommendations.map(r => <RecipeCard />)}

<Separator />

<h2> 저장된 레시피 </h2>
<SavedRecipeList />
```

에러 처리: toast(sonner)로 에러 메시지 표시 (429 쿨다운, 422 재료 없음 등)

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`

- [ ] **Step 3: 커밋**

```bash
git add src/app/recipes/page.tsx
git commit -m "feat: add recipes main page with recommendation and saved list"
```

---

### Task 10: 레시피 상세 페이지

**Files:**
- Create: `src/app/recipes/[id]/page.tsx`

- [ ] **Step 1: 상세 페이지 작성**

`'use client'` 페이지.

마운트 시 `GET /api/recipes/[id]` 호출하여 데이터 로드.

UI 구조:
```
<header>
  <Button variant="ghost" onClick={back}> <ArrowLeft /> </Button>
  <h1> {recipe.title} </h1>
</header>

<div> 난이도 Badge + 소요시간 (Clock) </div>
<p> {recipe.description} </p>

<section> 재료
  {recipe.ingredients.map(ing => (
    <div>
      {ing.from_fridge ? <CheckCircle green /> : <Circle gray />}
      {ing.name} {ing.amount}
      {ing.is_expiring && <Badge variant="destructive">임박</Badge>}
    </div>
  ))}
</section>

<section> 조리 순서
  {recipe.steps.map((step, i) => (
    <div> <span class="number">{i+1}</span> {step} </div>
  ))}
</section>

<Button variant="destructive" onClick={delete}> <Trash2 /> 삭제 </Button>
```

삭제 시 confirm → `DELETE /api/recipes/[id]` → `router.push('/recipes')`

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit`

- [ ] **Step 3: 커밋**

```bash
git add src/app/recipes/[id]/page.tsx
git commit -m "feat: add recipe detail page"
```

---

## Chunk 4: 통합 테스트 + 마무리

### Task 11: 전체 빌드 + 기존 테스트 확인

**Files:** (수정 없음, 검증만)

- [ ] **Step 1: 기존 테스트 실행**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx vitest run`
Expected: 기존 20개 테스트 + recipe 테스트 모두 PASS

- [ ] **Step 2: 프로덕션 빌드 확인**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npm run build`
Expected: 빌드 성공, 새 라우트들 포함:
- `/recipes`
- `/recipes/[id]`
- `/api/recipes/recommend`
- `/api/recipes/save`
- `/api/recipes`
- `/api/recipes/[id]`

- [ ] **Step 3: DB 마이그레이션 안내**

사용자에게 `supabase/migrations/002_saved_recipes.sql` 내용을 Supabase SQL Editor에서 실행하도록 안내.

- [ ] **Step 4: 최종 커밋**

```bash
git add -A
git commit -m "chore: recipe recommendation feature complete"
```
