# 레시피 추천 기능 설계

## 개요
냉장고에 있는 재료를 기반으로 Gemini AI가 레시피를 실시간 추천하는 기능.
임박한 재료를 우선 활용하여 음식물 낭비를 줄이는 것이 핵심 목표.
마음에 드는 레시피는 즐겨찾기로 저장 가능.

## 스코프 (1차)
- Gemini 실시간 레시피 추천 (3개)
- 레시피 상세 보기 (재료 + 조리 순서)
- 즐겨찾기 저장/삭제/목록
- 재료 차감은 2차 스코프로 제외

## TypeScript 타입 정의

`src/lib/types.ts`에 추가:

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
  used_fridge_items: string[]   // ingredients에서 from_fridge=true인 항목의 name 목록
}

export interface SavedRecipe extends RecommendedRecipe {
  id: string
  user_id: string
  created_at: string
}
```

## 네비게이션
BottomNav 4탭 구조로 변경:
- 냉장고 (`/dashboard`) | 스캔 (`/scan`) | **레시피 (`/recipes`)** | 설정 (`/settings`)
- 레시피 탭 아이콘: Lucide `ChefHat`

## 페이지 구조

### `/recipes` — 메인 페이지
- **상단**: "지금 뭐 해먹지?" CTA 버튼 → Gemini 호출
- **추천 결과 영역**: 3개 레시피 카드 (세로 나열)
  - 제목, 난이도 Badge, 소요시간, 사용하는 냉장고 재료 수, 임박 재료 하이라이트
  - 하트 버튼으로 즐겨찾기 저장
- **저장된 레시피 섹션**: 즐겨찾기한 레시피 목록
- 빈 상태: 추천 전 → 안내 일러스트, 저장 없음 → "아직 저장된 레시피가 없어요"

### `/recipes/[id]` — 저장된 레시피 상세
- 뒤로가기 버튼
- 제목, 난이도 Badge, 소요시간
- 재료 목록: 냉장고 보유 여부 표시, 임박 재료 강조, 부족 재료 구분
- 조리 순서: 넘버링된 스텝 리스트
- 하단 삭제 버튼

## API 설계

### `POST /api/recipes/recommend`
냉장고 재료를 Gemini에 전달하여 3개 레시피 추천 생성.

**요청**: 없음 (서버에서 현재 사용자의 fridge_items를 직접 조회)

**처리 흐름**:
1. Supabase에서 현재 사용자의 소비 안 된 fridge_items 조회
2. 각 아이템의 유통기한 상태 계산 (임박/신선/만료)
3. 재료 목록을 프롬프트로 구성하여 Gemini API 호출
4. JSON 파싱 후 **서버에서 `from_fridge` / `is_expiring` / `used_fridge_items` 보강**
   - Gemini는 재료 이름만 반환, 서버가 냉장고 목록과 대조하여 `from_fridge`, `is_expiring` 플래그 설정
   - `used_fridge_items`는 `ingredients.filter(i => i.from_fridge).map(i => i.name)`으로 도출
5. 응답 반환

**응답**:
```json
{
  "recipes": [
    {
      "title": "대파 삼겹살 볶음",
      "difficulty": "쉬움",
      "cook_time": "15분",
      "description": "임박한 삼겹살과 대파를 활용한 간단 볶음",
      "ingredients": [
        {"name": "삼겹살", "amount": "300g", "from_fridge": true, "is_expiring": true},
        {"name": "간장", "amount": "2큰술", "from_fridge": false, "is_expiring": false}
      ],
      "steps": ["삼겹살을 한입 크기로 자른다", "팬에 기름 없이 굽는다", "..."],
      "used_fridge_items": ["삼겹살", "대파"]
    }
  ]
}
```

**에러 처리**: Gemini 실패 → 422, rate limit → 429
**쿨다운**: 사용자당 10초 간격 제한 (연속 요청 방지, 인메모리 Map 사용)

### `POST /api/recipes/save`
추천받은 레시피를 즐겨찾기로 저장.

**요청 바디**: `RecommendedRecipe` 객체 전체

**서버 검증**:
- `difficulty`가 `'쉬움' | '보통' | '어려움'` 중 하나인지 확인, 아니면 `'보통'`으로 정규화
- `title` 필수, `ingredients` / `steps` 배열 필수

**응답**: 저장된 레시피 (id 포함)

### `GET /api/recipes`
저장된 레시피 목록 조회.

**응답**: `{ recipes: SavedRecipe[] }`

### `GET /api/recipes/[id]`
저장된 레시피 상세 조회.

**응답**: `{ recipe: SavedRecipe }`

### `DELETE /api/recipes/[id]`
저장된 레시피 삭제.

## DB 스키마

```sql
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

ALTER TABLE saved_recipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own recipes"
  ON saved_recipes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

## Gemini 프롬프트 설계

`src/lib/recipe.ts`에 레시피 추천 로직 구현.

**프롬프트 구조**:
```
현재 냉장고 재료:
[임박] 삼겹살 300g (D-1), 대파 2개 (D-2)
[신선] 계란 10개, 우유 1팩, 양파 3개

위 재료로 만들 수 있는 요리 3가지를 추천해주세요.
임박한 재료를 우선 활용하는 레시피를 추천해주세요.
부족한 기본 양념(소금, 간장 등)은 있다고 가정합니다.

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
JSON만 출력하세요. 다른 텍스트는 포함하지 마세요.
```

**Gemini 응답 → 서버 보강 흐름**:
1. Gemini는 `name`, `amount`만 포함된 간단한 ingredients 반환
2. 서버에서 냉장고 재료 목록과 이름 매칭 → `from_fridge`, `is_expiring` 추가
3. `used_fridge_items` 배열 생성

**파싱**: `parseRecipeResponse()` 함수를 `src/lib/recipe.ts`에 새로 작성.
기존 `parseClaudeResponse()`의 JSON → 코드블록 fallback 패턴을 차용하되, `parsed.recipes` 검증.

## 컴포넌트 구조

### 새 컴포넌트
- `RecipeCard` — 추천 레시피 카드 (제목, 난이도, 시간, 재료 매칭, 저장 버튼)
- `SavedRecipeList` — 저장된 레시피 목록

### 수정 컴포넌트
- `BottomNav` — 4탭으로 확장 (레시피 탭 추가)

레시피 상세 UI는 `/recipes/[id]/page.tsx` 페이지 내에 직접 구현 (별도 컴포넌트 불필요).

## 파일 구조
```
src/
├── app/recipes/
│   ├── page.tsx            — 메인 (추천 + 저장 목록)
│   └── [id]/page.tsx       — 저장된 레시피 상세
├── app/api/recipes/
│   ├── recommend/route.ts  — Gemini 추천 API
│   ├── save/route.ts       — 즐겨찾기 저장
│   ├── route.ts            — 저장 목록 조회
│   └── [id]/route.ts       — 상세 조회 / 삭제
├── components/
│   ├── recipe-card.tsx
│   └── saved-recipe-list.tsx
└── lib/
    └── recipe.ts           — Gemini 프롬프트 + parseRecipeResponse()
```

## 기술 결정
- **Gemini 2.0 Flash** 재사용 (텍스트 전용, 이미지 불필요)
- **Supabase RLS** 적용 (사용자별 데이터 격리)
- **shadcn/ui** 컴포넌트 + **Lucide** 아이콘 일관 사용
- 추천 로딩 시 스피너 표시
- 서버에서 `from_fridge` / `is_expiring` 보강 (Gemini 의존 X)
- difficulty 값 서버 검증 및 정규화
- 사용자당 10초 쿨다운으로 API 남용 방지
