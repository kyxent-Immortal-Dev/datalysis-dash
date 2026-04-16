# Datalysis Dashboard

> Commercial intelligence platform for e-commerce sales monitoring — Built for Datalysis technical assessment.

![Stack](https://img.shields.io/badge/Next.js-15-black?logo=next.js) ![Stack](https://img.shields.io/badge/Express-4-blue?logo=express) ![Stack](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql) ![Stack](https://img.shields.io/badge/Prisma-5-teal?logo=prisma) ![Stack](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)

---

## Architecture Overview

```
datalysis-dashboard/
├── backend/              # Node.js + Express + TypeScript (Hexagonal)
│   ├── src/
│   │   ├── domain/       # Entities, Value Objects, Ports (interfaces)
│   │   ├── application/  # Use Cases
│   │   ├── infrastructure/ # Prisma repos, ETL pipeline, migrations
│   │   └── adapters/http/  # Controllers, Routes, DTOs, Middleware
│   └── tests/            # Unit + integration tests
├── frontend/             # Next.js 15 + TypeScript + Tailwind CSS
│   └── src/
│       ├── app/          # Pages (overview, rankings)
│       ├── components/   # Cards, Charts, Filters, Layout
│       └── lib/          # API client, hooks, types, utils
└── docker-compose.yml    # 3 services: db, backend, frontend
```

### Hexagonal Architecture (Backend)

```
HTTP Request
    ↓
[Controller]  → validates + calls use case
    ↓
[Use Case]    → business logic, depends on ports (interfaces)
    ↓
[Port]        → interface (IKpiRepository, etc.)
    ↓
[Repository]  → Prisma implementation, SQL against gold.*
    ↓
[PostgreSQL]  → gold.fact_sales (driving table)
```

---

## Data Model — Star Schema (gold layer)

### Grain
`gold.fact_sales` → **1 row per order item** (`order_id + order_item_id`)

### Dimensions

| Table | Key | Description |
|---|---|---|
| `gold.dim_date` | `date_key (DATE)` | Calendar dimension from purchase timestamps |
| `gold.dim_customer` | `customer_key (TEXT)` | Customer + geo (city, state) |
| `gold.dim_product` | `product_key (TEXT)` | Product + category (PT + EN) |
| `gold.dim_order` | `order_key (TEXT)` | Order metadata + all timestamps + status |

### Fact Table

| Column | Type | Description |
|---|---|---|
| `order_id` | TEXT | Order identifier |
| `order_item_id` | INT | Item within the order |
| `date_key` | FK → dim_date | Purchase date |
| `customer_key` | FK → dim_customer | Customer |
| `product_key` | FK → dim_product | Product |
| `order_key` | FK → dim_order | Order |
| `item_price` | DECIMAL | Unit price of item |
| `freight_value` | DECIMAL | Freight for this item |
| `payment_value_allocated` | DECIMAL | **Prorated payment** (see below) |
| `is_delivered` | BOOL | delivered_customer_date IS NOT NULL |
| `is_canceled` | BOOL | status = 'canceled' |
| `is_on_time` | BOOL | delivered_date ≤ estimated_date |

### Payment allocation strategy (Opción A)

Payments in Olist exist at **order level**, not item level. To maintain item-grain in the fact table:

```
payment_value_allocated =
  (item_price / sum_of_all_item_prices_in_order) × total_order_payment
```

If `total_price_in_order = 0`, allocated value is `0`.

---

## KPI Definitions

| KPI | Formula |
|---|---|
| **GMV** | `SUM(item_price)` per order range |
| **Revenue** | `SUM(payment_value_allocated)` per order range |
| **Orders** | `COUNT(DISTINCT order_id)` |
| **AOV** | `Revenue / Orders` (0 if no orders) |
| **Items per Order** | `COUNT(rows) / Orders` |
| **Cancellation Rate** | `canceled_orders / total_orders` · uses `status = 'canceled'` |
| **On-Time Delivery** | `delivered_on_or_before_estimated / total_delivered` · `delivered_customer_date ≤ estimated_delivery_date` |

> **Note on Cancellation Rate:** Only `status = 'canceled'` is used (not `unavailable`). This is documented here.

---

## Data Layers

| Layer | Schema | Description |
|---|---|---|
| Raw | `raw.*` | CSV files loaded verbatim (all TEXT columns) |
| Clean | `clean.*` | Typed, deduplicated, null-handled, translations joined |
| DWH | `gold.*` | Star schema. **Only layer the backend queries** |

---

## Quick Start

### Prerequisites
- Docker + Docker Compose
- Dataset CSVs (see below)

### 1. Get the dataset

Download the [Olist Brazilian E-Commerce dataset](https://github.com/berinhard/olist-ecommerce) CSV files and place them in a `data/` folder at the project root:

```
data/
├── olist_orders_dataset.csv
├── olist_order_items_dataset.csv
├── olist_order_payments_dataset.csv
├── olist_products_dataset.csv
├── olist_customers_dataset.csv
└── product_category_name_translation.csv
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 3. Start with Docker Compose

```bash
docker compose up --build -d
```

### 4. Run ETL pipeline

```bash
# Load raw → clean → gold (run once after DB is up)
docker compose exec backend npm run etl:run
```

### 5. Access

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000/api |
| Health | http://localhost:4000/api/health |

---

## Local Development (without Docker)

```bash
# Backend
cd backend
npm install
cp .env.example .env   # set DATABASE_URL to your local postgres
npm run dev

# Frontend
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

---

## API Endpoints

```
GET /api/health
GET /api/kpis?from=YYYY-MM-DD&to=YYYY-MM-DD[&order_status=][&customer_state=][&category_name=]
GET /api/trend/revenue?from=...&to=...&grain=day|week[&filters...]
GET /api/rankings/products?from=...&to=...&metric=gmv|revenue&limit=10[&filters...]
```

---

## Running Tests

```bash
cd backend
npm test
# or with coverage
npm test -- --coverage
```

---

## Technical Decisions

| Decision | Rationale |
|---|---|
| Hexagonal architecture | Clean separation of concerns; use cases testable without DB |
| Prisma ORM | Type-safe queries, schema migrations, generator for DWH |
| Item-grain fact table | Enables product, category, and order-level analytics from one table |
| Prorated payment (Opción A) | Only consistent way to maintain item-grain with revenue measure |
| `$queryRawUnsafe` for analytics | Complex dynamic WHERE clauses not expressible in Prisma ORM query API |
| Next.js App Router | RSC-ready, layout system, easy routing |
| Recharts | Lightweight, composable, works well with SSR |
| Tailwind CSS | Utility-first, responsive, dark theme trivial |

---

## Author

**kyxent-Immortal-Dev** · Datalysis Technical Assessment
