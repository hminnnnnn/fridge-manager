# 냉장고 매니저 — 프로젝트 제작기

## 한 줄 요약
> 장보고 온 스크린샷 하나로 냉장고 식재료를 자동 등록하고, 유통기한 관리부터 AI 레시피 추천까지 — Claude Code와 함께 이틀 만에 만든 풀스택 PWA

---

## 1. 결과물 — 뭘 만들었나?

### 핵심 기능
| 기능 | 설명 | 사용 기술 |
|------|------|-----------|
| 스크린샷 OCR | 쿠팡/컬리 구매 스크린샷 → AI가 식품 자동 인식 | Claude Vision API |
| 냉장고 대시보드 | 식품 현황 한눈에 (전체/임박/만료 통계 + 히어로 알림) | Next.js + Supabase |
| 유통기한 관리 | 카테고리별 자동 유통기한 설정 + D-day 배지 | 클라이언트 status 계산 |
| 소비 체크 | 원터치 소비 처리 (체크박스 패턴) | REST API + 낙관적 UI |
| AI 레시피 추천 | 냉장고 재료 기반 레시피 3개 실시간 추천 | Gemini 2.0 Flash |
| 레시피 즐겨찾기 | 마음에 드는 레시피 저장/관리 | Supabase CRUD |

### 기술 스택
```
Frontend:  Next.js 16 (App Router) + React 19 + TailwindCSS v4 + shadcn/ui
Backend:   Supabase (PostgreSQL + Auth + Storage + RLS)
AI:        Claude Vision API (OCR) + Gemini 2.0 Flash (레시피)
Testing:   Vitest + Testing Library
Deploy:    Vercel (PWA)
```

### 규모
- TypeScript/TSX 파일: **51개**
- 소스코드: **약 4,000줄**
- API 엔드포인트: **12개**
- DB 테이블: **5개** (RLS 적용)
- Git 커밋: **32개**

---

## 2. 전체 제작 흐름 — 어떻게 만들었나?

### Phase 1: 기획 & 설계 (brainstorming → writing-plans)

```
[사용자 아이디어] → brainstorming 스킬 → [설계 문서] → writing-plans 스킬 → [구현 계획서]
```

**사용한 스킬:**
- `superpowers:brainstorming` — 아이디어를 체계적으로 탐색
  - 인터랙티브 HTML 아티팩트 생성 (우선순위 매트릭스, 디자인 방향 투표, 로드맵)
  - 사용자와 대화하며 스코프를 좁혀감
- `superpowers:writing-plans` — 설계 문서를 구현 가능한 단계별 계획서로 변환

**생성된 문서:**
```
docs/superpowers/
├── specs/
│   ├── 2026-03-15-fridge-manager-design.md      ← 초기 설계 문서
│   ├── 2026-03-16-recipe-recommendation-design.md  ← 레시피 기능 설계
│   └── 2026-03-16-ui-redesign-dashboard-design.md  ← UI 리디자인 설계
└── plans/
    ├── 2026-03-15-fridge-manager.md              ← 초기 구현 계획
    ├── 2026-03-16-recipe-recommendation.md       ← 레시피 구현 계획
    └── 2026-03-16-ui-redesign-dashboard.md       ← UI 리디자인 계획
```

> **포인트:** brainstorming 스킬은 인터랙티브 HTML 페이지를 띄워서, 디자인 방향 A/B 투표나 우선순위 매트릭스를 시각적으로 보여줌. 단순 텍스트 나열이 아니라 의사결정을 도와주는 도구.

### Phase 2: MVP 구현 (executing-plans)

```
[구현 계획서] → executing-plans / subagent-driven-development → [동작하는 앱]
```

**사용한 스킬:**
- `superpowers:executing-plans` — 계획서의 체크박스를 하나씩 완료하며 구현
- `superpowers:subagent-driven-development` — 독립적인 작업을 병렬 서브에이전트로 동시 실행

**구현 순서:**
1. 프로젝트 스캐폴딩 (Next.js + TypeScript + Tailwind + shadcn)
2. 타입 정의 + 상수 + 유틸리티
3. Supabase 인증 (Google/Kakao OAuth)
4. DB 스키마 + RLS 정책 + Seed 데이터
5. API 라우트 (Items CRUD, Stats, Scan)
6. UI 컴포넌트 (BottomNav, ItemCard, StatsCards, FilterTabs 등)
7. 페이지 조립 (Dashboard, Scan, Items, Settings)
8. 빌드 검증 + 정리

### Phase 3: 기능 확장 — 레시피 추천

```
[기존 앱] → brainstorming → [레시피 설계] → writing-plans → [구현 계획] → executing-plans → [레시피 기능]
```

**같은 사이클 반복:** 기획 → 설계 → 계획 → 구현
- 설계 문서에 대해 **스펙 리뷰**를 진행하여 7개 이슈 발견 및 수정
  - 누락된 TypeScript 타입, 잘못된 파서 재사용, 데이터 흐름 문서 부재, Rate Limiting 미고려 등

### Phase 4: UI 리디자인

```
[UX 개선 필요] → brainstorming (A/B 디자인 비교) → [A+B 하이브리드 결정] → 구현
```

**디자인 원칙 (A+B 하이브리드):**
- **A에서 가져온 것:** 화이트 배경, 부드러운 그림자, 에메랄드 포인트, 따뜻한 톤
- **B에서 가져온 것:** 굵은 폰트, 상태 뱃지 그라데이션, 높은 대비, 명료한 정보 계층

### Phase 5: UX 개선 반복

사용자 피드백 기반으로 지속적 개선:
- 보관 타입별 섹션 그룹핑 (냉장/냉동/실온)
- 소비 버튼 리디자인 (pill → circle checkbox)
- 아이템 편집 → 페이지 이동 대신 Bottom Sheet(Drawer)
- 대시보드 상단 영역 비율 최적화

---

## 3. 사용한 스킬 & 플러그인 정리

### 설치된 플러그인

| 플러그인 | 제공처 | 용도 |
|----------|--------|------|
| **superpowers** | claude-plugins-official | 기획/구현/디버깅/리뷰 등 개발 전 과정 스킬 모음 |
| **clarify** | team-attention-plugins | 모호한 요구사항 구체화 (vague/metamedium/unknown) |
| **session-wrap** | team-attention-plugins | 세션 종료 시 문서 업데이트, 자동화 기회 분석 |
| **interactive-review** | team-attention-plugins | 마크다운 파일 웹 UI 리뷰 |
| **doubt** | team-attention-plugins | 전략/가정 검증 |

### 실제로 사용한 스킬과 사용 시점

| 스킬 | 언제 사용했나 | 뭘 해주나 |
|------|-------------|-----------|
| `superpowers:brainstorming` | 새 기능 기획 시 (초기 설계, 레시피, UI 리디자인) | 아이디어 탐색 → 인터랙티브 HTML 투표/매트릭스 → 설계 문서 생성 |
| `superpowers:writing-plans` | 설계 문서 완성 후 | 설계 → 파일별 체크박스 구현 계획서로 변환 |
| `superpowers:executing-plans` | 구현 시작 시 | 계획서 체크박스를 순서대로 실행, 리뷰 체크포인트 |
| `superpowers:subagent-driven-development` | 독립 작업이 여러 개일 때 | 병렬 서브에이전트로 동시 구현 (속도↑) |
| `superpowers:systematic-debugging` | 버그 발생 시 | 추측 금지, 근본 원인 추적 후 수정 (4단계 프로세스) |
| `superpowers:verification-before-completion` | 작업 완료 주장 전 | 실제로 빌드/테스트 돌려서 증거 확인 후 완료 선언 |
| `superpowers:requesting-code-review` | 주요 기능 완성 후 | 구현물을 계획서 대비 검증 |

### 스킬 활용 사이클 (반복 패턴)

```
brainstorming ──→ writing-plans ──→ executing-plans ──→ verification
    │                                                        │
    │              systematic-debugging ◄────── 버그 발견 ◄──┘
    │                     │
    └──── 새 기능 ◄───── 수정 완료
```

> **핵심 인사이트:** 모든 기능이 이 사이클을 반복함. "아이디어 → 설계 → 계획 → 구현 → 검증" 흐름이 스킬로 구조화되어 있어서, 빠뜨리는 단계 없이 진행 가능.

---

## 4. 삽질 & 어려웠던 부분

### 삽질 1: TypeScript 타입 vs 런타임 불일치

**상황:** 아이템 수정 후 리스트에 반영이 안 되는 버그

**원인 추적 (systematic-debugging):**
- `FridgeItemWithStatus`는 `FridgeItem`을 확장하여 `status`, `days_until_expiry` 필드 추가
- 대시보드에서 아이템을 편집 Drawer에 넘길 때, TypeScript는 `FridgeItem` 타입으로 보지만 런타임에는 `FridgeItemWithStatus` 객체가 전달됨
- Drawer의 `handleSave`에서 스프레드(`...rest`)로 업데이트 객체를 만들면, DB에 없는 `status`, `days_until_expiry` 컬럼이 포함
- Supabase가 에러를 반환 → `res.ok === false` → `onSaved()` 미호출 → 리스트 갱신 안 됨

**교훈:** TypeScript의 구조적 타이핑(structural typing)은 런타임을 보장하지 않는다. API 호출 시에는 스프레드 대신 필요한 필드만 명시적으로 Pick하는 게 안전.

```typescript
// ❌ 위험: 런타임에 예상 외 필드가 포함될 수 있음
const { id, user_id, ...updates } = form

// ✅ 안전: DB 컬럼만 명시적으로 지정
const updates = {
  name: form.name,
  quantity: form.quantity,
  // ... 필요한 필드만
}
```

### 삽질 2: Next.js 16 미들웨어 이름 변경

**상황:** Supabase Auth 미들웨어가 작동하지 않음

**원인:** Next.js 16에서 `middleware.ts` → `proxy.ts`로 파일 이름이 변경됨. 공식 문서와 Supabase 가이드가 모두 기존 이름 기준이라 혼동.

**교훈:** 최신 프레임워크 사용 시, 공식 문서와 실제 동작이 다를 수 있다. 에러 메시지를 정확히 읽는 것이 중요.

### 삽질 3: Hydration Mismatch 에러

**상황:** 콘솔에 hydration 에러 발생

**원인:** 브라우저 확장 프로그램이 `<body>`에 `cz-shortcut-listen="true"` 속성을 삽입. 서버 렌더링 HTML과 클라이언트 HTML이 불일치.

**교훈:** 내 코드가 아닌 외부 요인도 에러를 발생시킬 수 있다. `suppressHydrationWarning`으로 해결.

### 삽질 4: 앱 철학의 방향 수정

**상황:** 대시보드에 "냉장고가 깨끗해요! 🎉" 축하 메시지를 넣었더니 사용자가 수정 요청

**피드백:** "냉장고가 깨끗한 게 축하할 일은 아니야. 이 앱은 식재료 소비 촉진이 아니라 식재료를 잘 관리할 수 있게 도와주는 앱이야."

**교훈:**
- 기술 구현보다 **제품 철학**이 먼저. 같은 기능이라도 메시지 톤이 사용자 경험을 완전히 바꿈.
- "냉장고에 아이템이 많아도 만료 없이 잘 돌아가면 좋은 상태" — 이 관점이 히어로 섹션, 빈 상태 메시지, 통계 카드 전체 설계에 영향.

### 삽질 5: 대시보드 상단 비율 문제

**상황:** 헤더 + 통계 + 히어로 + 필터 2줄이 화면의 ~70%를 차지해서 아이템 리스트가 안 보임

**해결 과정:**
- 통계 카드 컴팩트화 (패딩, 폰트 크기 축소)
- UX 분석 결과, 상태 필터가 통계 카드와 완전 중복이라 제거 결정
- 보관 필터는 섹션 그룹핑과 일부 중복이지만, 아이템이 많아질 때 유용하므로 유지

**교훈:** "기능이 많을수록 좋다"가 아님. 같은 기능을 2곳에 두면 인지 부하만 높아진다. UX는 뺄셈의 미학.

---

## 5. Claude Code로 개발하면서 느낀 점

### 좋았던 점
- **기획부터 구현까지 일관된 흐름** — 스킬이 단계별 프로세스를 강제해서, 설계 없이 코드부터 짜는 실수를 방지
- **병렬 서브에이전트** — 독립적인 파일들을 동시에 생성하여 시간 단축
- **디버깅 프로세스** — `systematic-debugging`이 "추측 금지, 근본 원인 먼저"를 강제해서 삽질 시간 단축
- **인터랙티브 아티팩트** — brainstorming이 HTML 투표 페이지를 생성해서 디자인 의사결정이 쉬웠음

### 주의할 점
- **세션 스위칭** — 작업 중 세션을 전환하면 진행 중인 작업이 중단됨. 컨텍스트는 요약으로 보존되지만 세부 사항 손실 가능
- **최신 프레임워크** — Claude의 학습 데이터에 없는 최신 변경사항(Next.js 16 등)은 직접 확인 필요
- **사용자 피드백** — AI가 만드는 UX는 기술적으로는 맞지만 제품 철학을 놓칠 수 있음. 사용자의 "이건 아닌데" 피드백이 핵심

---

## 6. 프로젝트 구조 요약

```
fridge-manager/
├── src/
│   ├── app/
│   │   ├── page.tsx                 ← 로그인 (Google/Kakao OAuth)
│   │   ├── dashboard/page.tsx       ← 메인 대시보드
│   │   ├── scan/page.tsx            ← 스크린샷 업로드 + OCR
│   │   ├── items/new/page.tsx       ← 수동 식품 추가
│   │   ├── items/[id]/page.tsx      ← 식품 상세/편집
│   │   ├── recipes/page.tsx         ← AI 레시피 추천
│   │   ├── recipes/[id]/page.tsx    ← 저장된 레시피 상세
│   │   ├── settings/page.tsx        ← 설정
│   │   └── api/                     ← 12개 API 엔드포인트
│   ├── components/                  ← 20+ 컴포넌트
│   ├── hooks/                       ← useItems, useStats
│   └── lib/                         ← 타입, 상수, 유틸, AI 프롬프트
├── supabase/migrations/             ← DB 스키마 (2개)
├── docs/superpowers/                ← 설계문서 + 구현계획서
└── .superpowers/brainstorm/         ← 인터랙티브 기획 아티팩트
```

---

## 7. Q&A를 위한 키워드

- **PWA (Progressive Web App):** 웹이지만 앱처럼 설치/사용 가능
- **OCR (Optical Character Recognition):** 이미지에서 텍스트를 추출하는 기술
- **RLS (Row Level Security):** DB 레벨에서 사용자별 데이터 접근 제어
- **shadcn/ui:** 복사-붙여넣기 방식의 UI 컴포넌트 라이브러리 (npm 설치 X)
- **App Router:** Next.js의 파일 기반 라우팅 시스템
- **Structural Typing:** TypeScript의 타입 호환성 규칙 (형태가 맞으면 호환)
