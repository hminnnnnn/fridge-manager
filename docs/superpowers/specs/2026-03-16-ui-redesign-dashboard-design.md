# UI 리디자인 + 대시보드 강화 설계

## 개요
전체 앱 UI를 A+B 하이브리드 스타일로 통일하고, 대시보드를 "관리 현황 중심"으로 강화한다.
앱의 핵심 가치는 식재료 소비 촉진이 아닌 **지속적 관리**이며, 냉장고에 식품이 많더라도 만료 없이 잘 돌아가면 좋은 상태다.

## 디자인 원칙 (A+B 하이브리드)
- **A에서**: 화이트 배경, 부드러운 그림자(`shadow-sm`), 에메랄드/그린 포인트, 따뜻한 톤
- **B에서**: 굵은 폰트(`font-bold`), 상태 뱃지 그라데이션, 높은 색상 대비, 명료한 정보 계층
- **결과**: 밝고 따뜻하지만 정보가 또렷하게 읽히는 UI

## 스코프
1. 대시보드 히어로 섹션 신규 추가
2. 통계 카드 비주얼 업그레이드
3. 아이템 리스트 정렬 개선 (임박순 기본)
4. 전체 페이지 비주얼 통일 (카드, 버튼, 폼, 로딩)
5. 네이티브 select → shadcn Select 교체

## 변경하지 않는 것
- 기존 기능 로직 (API, DB, 인증)
- 라우팅 구조
- 이미 적용된 Lucide 아이콘 체계
- 색상 체계의 근본 (에메랄드 그린 유지)

---

## 1. 대시보드 히어로 섹션

기존 `ExpiryBanner`를 **히어로 카드**로 교체. 앱을 열면 가장 먼저 관리 상태를 한눈에 파악.

### 상태별 메시지

| 상황 | 메시지 | 보조 정보 | CTA |
|------|--------|-----------|-----|
| 식품 0개 | "냉장고에 식품을 등록해보세요" | 스캔 또는 직접 추가 안내 | 스캔하기 / 직접 추가 버튼 |
| 임박+만료 있음 | "확인이 필요한 식품 N건" | 임박/만료 아이템 미니 리스트 (최대 3개) | 전체 보기 → 필터 연동 |
| 모두 신선 | "모든 식품이 신선해요" | 가장 빠른 만료 예정: "우유 D-5" | 없음 |

### 히어로 카드 스타일
- 배경: `bg-gradient-to-br from-emerald-50 to-white` (A 톤)
- 테두리: `border border-emerald-100`
- 아이콘: 상태에 따라 `ShieldCheck`(안전), `AlertTriangle`(주의), `Plus`(비어있음)
- 메시지 텍스트: `text-lg font-bold text-gray-900` (B 명료성)
- 임박 아이템 미니카드: 이름 + D-day 뱃지 + 소비 버튼

### 데이터 흐름

**FridgeItemWithStatus 생성**: 클라이언트 사이드에서 계산.
- `useItems`가 반환하는 `FridgeItem[]`에 대해 `dashboard/page.tsx`에서 `calculateStatus()`와 `calculateDaysUntilExpiry()`를 적용하여 `FridgeItemWithStatus[]`를 생성
- 이 함수들은 이미 `src/lib/status.ts`에 존재하며 `ItemCard`에서도 사용 중
- API 변경 불필요

**히어로 데이터 도출**:
- `expiringItems`: status가 `expiring_soon` 또는 `expired`인 아이템 필터링 (최대 3개)
- `nearestExpiring`: 모두 신선일 때 `days_until_expiry`가 가장 작은 아이템 1개
- 빈 냉장고 판단: `items.length === 0` (consumed 제외)

**히어로 CTA 동작**:
- "스캔하기": `router.push('/scan')`
- "직접 추가": `router.push('/items/new')`
- "전체 보기": 같은 페이지의 `setStatusFilter('expiring_soon')` 호출 → 아이템 리스트가 자동 필터링됨 (기존 필터 연동 활용)

### 컴포넌트
- `DashboardHero` — 새 컴포넌트, `ExpiryBanner` 대체
- Props: `stats: DashboardStats`, `expiringItems: FridgeItemWithStatus[]`, `nearestExpiring: FridgeItemWithStatus | null`, `onFilterExpiring: () => void`, `onConsume: (id: string) => void`

---

## 2. 통계 카드 업그레이드

### 현재
- 3컬럼 그리드, 단색 배경, 숫자 + 라벨

### 개선
- 배경: 부드러운 그라데이션 (`from-blue-50 to-blue-100/50` 등)
- 숫자: `text-2xl font-bold` 유지 + 색상 대비 강화
- 아이콘: 기존 Lucide 유지하되 아이콘 배경에 더 강한 색상 원형
- 활성 상태: `ring-2 ring-{color}-300 shadow-md` (B의 명확한 선택 피드백)
- 탭 시 `scale-[0.97]` → `scale-100` 트랜지션 (누르는 느낌)

### 수정 파일
- `src/components/stats-cards.tsx` — 스타일 변경만

---

## 3. 아이템 리스트 개선

### 기본 정렬: 임박순 (클라이언트 사이드)
- `dashboard/page.tsx`에서 `FridgeItemWithStatus[]`를 정렬
- 소비 완료 아이템은 하단으로
- 만료 → 임박 → 신선 순서
- 같은 상태 내에서는 D-day 오름차순
- 정렬은 `useMemo`로 메모이제이션

### ItemCard 비주얼
- 카드 좌측: 카테고리 아이콘 배경 `size-10` 유지 (현재 이미 적용됨)
- D-day 뱃지: 그라데이션 적용 (B 스타일)
  - 만료: `bg-gradient-to-r from-red-500 to-red-600 text-white`
  - 임박: `bg-gradient-to-r from-amber-400 to-amber-500 text-white`
  - 신선: `bg-emerald-100 text-emerald-700` (A 스타일, 부드럽게)
- 소비 버튼: 현재 스타일 유지 (이미 개선됨)
- 호버: `hover:shadow-md hover:border-gray-200 transition-all`

### 수정 파일
- `src/components/item-card.tsx` — D-day 뱃지 + 호버 스타일
- `src/app/dashboard/page.tsx` — 정렬 로직 추가

---

## 4. 전체 비주얼 통일

### 4-1. 카드 스타일 통일
모든 Card 컴포넌트에 일관된 스타일:
- `rounded-2xl border border-gray-100 shadow-sm`
- 호버 시: `hover:shadow-md transition-shadow`

적용 대상: 대시보드 카드, 레시피 카드, 설정 카드, 폼 카드

### 4-2. 버튼 스타일 강화
- Primary (CTA): `bg-emerald-600 hover:bg-emerald-700 shadow-sm font-semibold`
- 로딩 시: 버튼 내 `Loader2` 스피너 + 텍스트 (현재 패턴 유지)

### 4-3. 폼 요소 통일
- 네이티브 `<select>` → 통일된 스타일의 커스텀 select
  - `rounded-lg border-gray-200 h-10 text-sm` (Input과 동일한 높이/라운딩)
  - 포커스: `ring-2 ring-emerald-200 border-emerald-300`
  - 현재 shadcn Select가 Radix 기반이라 모바일 UX가 네이티브보다 나쁠 수 있음
  - **결정**: 네이티브 select 유지하되 스타일만 통일 (`appearance-none` + 커스텀 화살표)

### 4-4. 로딩 상태 개선
- 대시보드: 전체 스피너 → 스켈레톤 플레이스홀더
  - 통계 카드 영역: 3개 회색 펄스 블록
  - 아이템 리스트: 3-4개 카드 모양 펄스 블록
- 다른 페이지: 현재 Loader2 스피너 유지 (충분)

### 4-5. 로그인 페이지
- 현재 에메랄드 그라데이션 배경 유지
- 로고/아이콘 영역 강화: `Refrigerator` 아이콘을 더 크게 + 원형 배경
- "냉장고 매니저" 타이틀: `text-2xl font-bold`

---

## 5. 스켈레톤 컴포넌트

새 유틸리티 컴포넌트:

```typescript
// src/components/skeleton.tsx
function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-gray-200", className)} />
}
```

대시보드에서 사용:
```tsx
// 로딩 시
<div className="grid grid-cols-3 gap-3">
  <Skeleton className="h-20 rounded-xl" />
  <Skeleton className="h-20 rounded-xl" />
  <Skeleton className="h-20 rounded-xl" />
</div>
<div className="space-y-3 mt-4">
  <Skeleton className="h-16 rounded-xl" />
  <Skeleton className="h-16 rounded-xl" />
  <Skeleton className="h-16 rounded-xl" />
</div>
```

---

## 파일 변경 요약

### 새 파일
- `src/components/dashboard-hero.tsx` — 히어로 섹션
- `src/components/skeleton.tsx` — 스켈레톤 유틸리티

### 수정 파일
- `src/app/dashboard/page.tsx` — 히어로 통합, 정렬 로직, 스켈레톤 로딩
- `src/components/stats-cards.tsx` — 비주얼 업그레이드
- `src/components/item-card.tsx` — D-day 뱃지 그라데이션, 호버
- `src/components/recipe-card.tsx` — 카드 스타일 통일
- `src/components/saved-recipe-list.tsx` — 카드 스타일 통일
- `src/components/scan-uploader.tsx` — 카드/버튼 스타일 통일
- `src/components/scan-result-editor.tsx` — 폼 스타일 통일
- `src/app/page.tsx` (로그인) — 로고 강화
- `src/app/items/new/page.tsx` — 폼 select 스타일 통일
- `src/app/items/[id]/page.tsx` — 폼 select 스타일 통일
- `src/app/settings/page.tsx` — 카드 스타일 통일
- `src/app/recipes/[id]/page.tsx` — 카드 스타일 통일

### 삭제 파일
- `src/components/expiry-banner.tsx` — DashboardHero로 대체
- `dashboard/page.tsx`에서 `ExpiryBanner` import도 제거하고 `DashboardHero`로 교체

## 기술 결정
- **네이티브 select 유지** — 모바일에서 OS 네이티브 피커가 UX 상 우수, 스타일만 통일
- **스켈레톤은 대시보드만** — 다른 페이지는 데이터 적어서 스피너 충분
- **기존 색상 체계 유지** — 에메랄드 그린 기반, 상태색(red/amber) 유지
- **애니메이션 최소한** — `transition-all`, `animate-pulse`만, 과도한 모션 지양
