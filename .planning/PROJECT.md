# 구씨컴퍼니 매출 대시보드

## What This Is

구씨컴퍼니의 Google Sheets 원본 데이터(거래내역·상품·고객)를 조합·집계하여 매출 현황, 상품별 분석, 고객별 분석을 한눈에 볼 수 있게 해주는 웹 대시보드다. Next.js 16 스타터킷 위에 구축하며, 사내 관계자가 매출 흐름과 상품·고객 성과를 빠르게 파악하는 것을 목표로 한다.

## Core Value

원본 거래 데이터를 사람이 시트를 열어 계산하지 않아도, 매출·상품·고객 세 관점의 핵심 지표를 정확하게 집계해 한 화면 흐름으로 보여준다.

## Requirements

### Validated

<!-- 기존 스타터킷 코드베이스에서 확인된 동작 기능 -->

- ✓ Google Sheets API v4 연동 (서비스 계정 JWT 인증, 읽기 전용) — existing
- ✓ 시트 페칭 실패 시 영역별 mock 데이터 폴백 (graceful degradation) — existing
- ✓ NextAuth v5 기반 인증 (Google OAuth / 개발용 Credentials 자동 전환, 이메일 화이트리스트) — existing
- ✓ 보호된 대시보드 레이아웃 (사이드바 + 헤더, 다크/라이트 테마 전환) — existing
- ✓ 기본 대시보드 위젯 (KPI 카드, 라인/파이 차트, 최근 주문 테이블) 및 shadcn/ui + Recharts 렌더링 — existing

### Active

<!-- 구씨컴퍼니 대시보드를 위해 새로 만들 범위. shipped 되기 전까지는 가설. -->

- [ ] 원본 3시트(거래내역·상품·고객)를 조인·집계하는 데이터 레이어로 재구성 (기존 사전집계 시트 방식 대체)
- [ ] 기간 필터 (날짜 범위/월/분기 선택으로 모든 뷰에 적용)
- [ ] 매출/상품/고객을 사이드바 메뉴로 분리한 탭/페이지 구조
- [ ] 매출 현황 페이지: KPI 카드, 일별/월별 시계열 추이 차트, 요일·시간대별 매출 패턴
- [ ] 상품별 분석 페이지: 베스트셀러 순위(판매량·매출), 마진·수익 분석(금액×마진율)
- [ ] 고객별 분석 페이지: 등급별 매출 기여도, 신규 vs 재구매 고객 분석(가입일 기반)
- [ ] 주기적 캐시로 시트 데이터 갱신 (성능과 신선도 균형)

### Out of Scope

<!-- 명시적 경계. 나중에 다시 추가하지 않도록 이유 포함. -->

- 인증 방식 개편 — 기존 Google OAuth + 화이트리스트를 그대로 유지, 이번 범위에서는 손대지 않음
- 데이터 쓰기/편집 기능 — 시트는 읽기 전용 소스, 대시보드는 조회 전용
- 카테고리별 매출 비중 차트, 상품별 기간 추이 — v2 후보 (핵심 지표 우선)
- 지역별 분포, VIP 고객 순위 — v2 후보 (고객 분석 1차는 등급·재구매 우선)
- 매출 이번-지난 전기간 나란히 비교 뷰 — v2 후보 (KPI의 전기간 대비 증감으로 1차 충족)

## Context

- **기존 코드베이스**: Next.js 16 (App Router) + React 19 + TypeScript 5 스타터킷. Tailwind v4(CSS `@theme`), shadcn/ui(new-york), lucide-react, Recharts 3, NextAuth v5 beta, next-themes. 상세 구조는 `.planning/codebase/` 참고.
- **데이터 모델 전환**: 현재 코드는 이미 집계된 시트(`KPI!A1:B5`, `매출`, `카테고리`, `주문`)를 그대로 읽어 렌더링한다. 구씨컴퍼니 데이터는 원본 거래 단위라, 대시보드가 거래내역을 상품·고객 시트와 조인해 **애플리케이션 내부에서 직접 집계**해야 한다. 이것이 이번 프로젝트의 핵심 아키텍처 변화다.
- **소스 시트 구성 (3개)**:
  - 거래내역: 주문일, 상품명, 수량, 금액, 고객 정보
  - 상품: (상품명 기준) 카테고리, 단가, 마진율
  - 고객: (고객 기준) 등급, 가입일, 지역
  - 조인 키: 거래내역.상품명 → 상품, 거래내역.고객 → 고객
- **기존 강점 재사용**: 서비스 계정 시트 페칭, mock 폴백, 서버/클라이언트 컴포넌트 분리, 차트/테이블 컴포넌트 패턴을 최대한 재활용한다.

## Constraints

- **Tech stack**: Next.js 16 App Router / React 19 / TypeScript — 기존 스타터킷 스택 유지. 언어 규칙: 주석·커밋·문서는 한국어, 변수/함수명은 영어.
- **Data source**: Google Sheets API v4 (서비스 계정, 읽기 전용) — 유일한 데이터 소스, 실패 시 mock 폴백 유지.
- **Styling**: Tailwind v4 CSS 변수(oklch) + shadcn/ui. Recharts SVG에서는 CSS 변수 대신 직접 색상값 매핑 필요.
- **Performance**: 원본 거래 데이터 집계는 매 요청 재계산이 부담될 수 있으므로 주기적 캐시 전제.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 원본 3시트를 앱 내부에서 조인·집계 (사전집계 시트 방식 폐기) | 구씨컴퍼니 데이터가 원본 거래 단위이며, 다양한 관점 분석을 위해 유연한 집계가 필요 | — Pending |
| 매출/상품/고객 탭·페이지 분리 (단일 스크롤 아님) | 세 영역을 균형있게 다루고 각 영역을 깊이 있게 보여주기 위함 | — Pending |
| 기간 필터를 v1 필수로 포함 | 매출 대시보드의 핵심 사용 패턴이 기간별 비교·조회 | — Pending |
| 주기적 캐시로 시트 갱신 | 집계 비용과 데이터 신선도의 균형 | — Pending |
| 인증은 기존 방식 유지, 범위 밖 | 대시보드 기능에 집중, 인증은 이미 동작 중 | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-20 after initialization*
