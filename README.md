# Datalysis — Commercial Dashboard

> Full-stack sales intelligence platform built for the Datalysis technical assessment.
> Dataset: Brazilian E-Commerce (Olist) — ≈100K orders.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15 · TypeScript · Tailwind CSS · Recharts |
| Backend | Node.js + Express · TypeScript · Hexagonal Architecture |
| ORM | Prisma 5 (multiSchema) |
| Database | PostgreSQL 16 — 3 layers: `raw`, `clean`, `gold` |
| Infra | Docker Compose (3 services) |
| Tests | Jest · Supertest (unit + integration) |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                │
│  Overview page     Rankings page    FiltersBar       │
│  KpiCard ×7        ProductRankingList  Charts        │
│  useDashboard hooks → API client → /api/*            │
└──────────────────────────┬──────────────────────────┘
                           │ HTTP/REST
┌──────────────────────────▼──────────────────────────┐
│               BACKEND (Express + Hexagonal)          │
│                                                      │
│  [Adapter] Controller → validates (Zod) → Use Case  │
│  [Application] Use Case → calls Port (interface)    │
│  [Infrastructure] Prisma Repository → PostgreSQL    │
│                                                      │
│  Endpoints:                                          │
│    GET /api/health                                   │
│    GET /api/kpis?from=&to=&[filters]                 │
│    GET /api/trend/revenue?from=&to=&grain=day|week   │
│    GET /api/rankings/products?metric=gmv|revenue     │
│    GET /api/meta/categories                          │
│    GET /api/meta/order-statuses                      │
│    GET /api/meta/customer-states                     │
│    GET /api/debug/query-plan?from=&to=               │
└──────────────────────────┬──────────────────────────┘
                           │ Prisma (gold.* only)
┌──────────────────────────▼──────────────────────────┐
│                  PostgreSQL 16                       │
│                                                      │
│  raw.*     CSV mirrors (all TEXT)                    │
│  clean.*   Typed, deduplicated, normalized           │
│  gold.*    Star schema (dim + fact_sales)            │
└─────────────────────────────────────────────────────┘
```

---

## Star Schema (gold layer)

**Grain:** `gold.fact_sales` → **1 row per order item** (`order_id + order_item_id`)

```
                    ┌─────────────┐
                    │  dim_date   │
                    │  date_key   │
                    │  year/month │
                    │  week/day   │
                    └──────┬──────┘
                           │
┌─────────────┐   ┌────────▼────────┐   ┌──────────────┐
│ dim_customer│   │   fact_sales    │   │  dim_product │
│ customer_key├───│  order_id  (PK) ├───│  product_key │
│ state/city  │   │  order_item_id  │   │  category    │
└─────────────┘   │  item_price     │   │  weight/dims │
                  │  freight_value  │   └──────────────┘
                  │  payment_alloc  │
                  │  is_delivered   │   ┌──────────────┐
                  │  is_canceled    │   │  dim_order   │
                  │  is_on_time     ├───│  order_key   │
                  └─────────────────┘   │  status      │
                                        │  timestamps  │
                                        └──────────────┘
```

### Payment allocation (Opción A — prorated)

Payments in Olist exist at **order level**. To keep item grain in fact_sales:

```
payment_value_allocated =
  (item_price / SUM(item_price) for that order) × SUM(payment_value) for that order
```

If total item price = 0, allocated value = 0.

---

## KPI Definitions

| KPI | Formula | Source columns |
|---|---|---|
| **GMV** | `SUM(item_price)` | `fact_sales.item_price` |
| **Revenue** | `SUM(payment_value_allocated)` | `fact_sales.payment_value_allocated` |
| **Orders** | `COUNT(DISTINCT order_id)` | `fact_sales.order_id` |
| **AOV** | `Revenue / Orders` | derived |
| **Items/Order** | `COUNT(rows) / Orders` | derived |
| **Cancellation Rate** | `canceled_orders / total_orders` | `dim_order.status = 'canceled'` |
| **On-Time Delivery** | `on_time / total_delivered` | `fact_sales.is_on_time` flag |

> **Cancellation note:** Only `status = 'canceled'` used (not `unavailable`).
> **On-time note:** `is_on_time = delivered_customer_date <= estimated_delivery_date`

---

## Setup

### 1. Get the dataset

Download the Olist CSVs and place them in backend/data:

```
backend/data/
├── olist_orders_dataset.csv
├── olist_order_items_dataset.csv
├── olist_order_payments_dataset.csv
├── olist_products_dataset.csv
├── olist_customers_dataset.csv
└── product_category_name_translation.csv
```

**Download from GitHub mirror (no Kaggle account needed):**
```bash
cd backend
mkdir -p data && cd data
BASE=https://raw.githubusercontent.com/berinhard/olist-ecommerce/master
curl -O $BASE/olist_orders_dataset.csv
curl -O $BASE/olist_order_items_dataset.csv
curl -O $BASE/olist_order_payments_dataset.csv
curl -O $BASE/olist_products_dataset.csv
curl -O $BASE/olist_customers_dataset.csv
curl -O $BASE/product_category_name_translation.csv
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 3. Start services

```bash
docker compose up --build -d
```

Wait for all 3 containers to be healthy:
```bash
docker compose ps
```

### 4. Run ETL pipeline (once)

```bash
docker compose exec backend npm run etl:run
```

The compose stack mounts project data into the DB container at /data, and ETL uses DATA_DIR=/data so PostgreSQL COPY can read files directly.

This runs in 4 steps:
1. `raw.*` ← CSV files via `COPY`
2. `clean.*` ← typed + normalized data
3. `gold.dim_*` ← dimensions populated
4. `gold.fact_sales` ← fact table with prorated payments + flags

### 5. Access the app

| Service | URL |
|---|---|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:4000/api |
| **Health check** | http://localhost:4000/api/health |
| **Query plan** | http://localhost:4000/api/debug/query-plan?from=2017-01-01&to=2018-12-31 |

---

## Local Development (no Docker)

```bash
# Terminal 1 — Backend
cd backend
npm install
cp .env.example .env   # point DATABASE_URL to your local postgres
npm run dev

# Build once and run ETL against your local DB
npm run build
npm run etl:run:dev

# Terminal 2 — Frontend
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

---

## Running Tests

```bash
cd backend
npm install
npm test              # all unit + integration tests
npm test -- --coverage  # with coverage report
```

**Test coverage:**
- `tests/unit/KpiSummary.test.ts` — entity logic (AOV, rates, IPO)
- `tests/unit/DateRangeFilter.test.ts` — value object validation
- `tests/unit/GetTopProducts.test.ts` — use case (limit clamping, delegation)
- `tests/integration/api.test.ts` — all endpoints with stubbed repos (no DB)

---

## Technical Decisions & Tradeoffs

| Decision | Rationale | Tradeoff |
|---|---|---|
| Hexagonal architecture | Use cases are DB-agnostic, easily unit-tested | More boilerplate than MVC |
| Item-grain fact table | Enables product + category + order analytics from one table | Requires payment proration |
| Opción A (prorated payment) | Only consistent way to maintain item grain | Small floating-point error for orders with 0 price items |
| `$queryRawUnsafe` for analytics | Dynamic WHERE clauses not expressible in Prisma ORM | Must sanitize inputs (done via Zod before reaching SQL) |
| `multiSchema` Prisma preview | Lets Prisma manage gold.* entities with type safety | Preview feature — could change in Prisma major versions |
| Meta endpoints (`/meta/*`) | Frontend filter options are always in sync with actual data | Extra 3 API calls on filter load |
| Next.js App Router | Modern patterns, RSC-ready, easy routing | Slightly more complex than Pages Router |
| Recharts | Lightweight, composable, SSR-compatible | Less features than D3/Victory |

---

## Git History

```
ceccd8a feat(frontend): mobile sidebar, dynamic filters, orders chart
aaa4138 feat(backend): meta endpoints, debug/query-plan, integration tests
112ee2e fix(frontend): public/ folder + Dockerfile chown
24efadf fix: prisma multiSchema + openssl + compose version
0b171e2 feat(frontend): Next.js 15 dashboard with Tailwind CSS
317a1df feat(backend): hexagonal architecture scaffold
7dce724 chore: initial project setup with docker-compose and README
```

---

## Author

**kyxent-Immortal-Dev** · humbertoezequiel.z.c@gmail.com
Datalysis Full-Stack Assessment (L1)
