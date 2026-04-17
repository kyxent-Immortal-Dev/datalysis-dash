/**
 * Integration test: /api/health
 *
 * Spins up a real Express app with a mocked DB connection.
 * Does NOT require a live PostgreSQL — the health repo is stubbed.
 */

import express, { Express } from 'express';
import request from 'supertest';
import { createRouter } from '../../src/adapters/http/routes/router';
import { KpiController } from '../../src/adapters/http/controllers/KpiController';
import { TrendController } from '../../src/adapters/http/controllers/TrendController';
import { RankingsController } from '../../src/adapters/http/controllers/RankingsController';
import { MetaController } from '../../src/adapters/http/controllers/MetaController';
import { errorHandler } from '../../src/adapters/http/middlewares/errorHandler';
import { IHealthRepository } from '../../src/domain/ports/repositories';
import { GetKpisUseCase } from '../../src/application/use-cases/GetKpis';
import { GetRevenueTrendUseCase } from '../../src/application/use-cases/GetRevenueTrend';
import { GetTopProductsUseCase } from '../../src/application/use-cases/GetTopProducts';
import { KpiSummary } from '../../src/domain/entities/KpiSummary';
import { RevenueTrend } from '../../src/domain/entities/RevenueTrend';
import { ProductRanking } from '../../src/domain/entities/ProductRanking';

// ── Stub repositories ─────────────────────────────────────────────────

const healthRepoOk: IHealthRepository = { ping: jest.fn().mockResolvedValue(true) };
const healthRepoDown: IHealthRepository = { ping: jest.fn().mockResolvedValue(false) };

const stubKpiRepo = {
  getKpiSummary: jest.fn().mockResolvedValue(
    KpiSummary.create({
      gmv: 100000, revenue: 95000, totalOrders: 500,
      totalItems: 750, canceledOrders: 10,
      deliveredOnTime: 420, totalDelivered: 450,
    })
  ),
};

const stubTrendRepo = {
  getRevenueTrend: jest
    .fn()
    .mockImplementation(async (_filter, grain: 'day' | 'week') => new RevenueTrend(grain, [])),
};

const stubRankingRepo = {
  getTopProducts: jest.fn().mockResolvedValue(new ProductRanking('revenue', [])),
};

const stubPrisma = {
  $queryRaw: jest.fn().mockResolvedValue([{ category: 'electronics' }]),
  $queryRawUnsafe: jest.fn().mockResolvedValue([{ 'QUERY PLAN': 'Seq Scan on fact_sales' }]),
} as any;

// ── App factory ───────────────────────────────────────────────────────

function buildApp(healthRepo: IHealthRepository): Express {
  const app = express();
  app.use(express.json());

  const router = createRouter({
    kpiController: new KpiController(new GetKpisUseCase(stubKpiRepo)),
    trendController: new TrendController(new GetRevenueTrendUseCase(stubTrendRepo)),
    rankingsController: new RankingsController(new GetTopProductsUseCase(stubRankingRepo)),
    metaController: new MetaController(stubPrisma),
    healthRepository: healthRepo,
  });

  app.use('/api', router);
  app.use(errorHandler);
  return app;
}

// ── Tests ─────────────────────────────────────────────────────────────

describe('GET /api/health', () => {
  it('returns 200 and status ok when DB is up', async () => {
    const res = await request(buildApp(healthRepoOk)).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
    expect(res.body.timestamp).toBeDefined();
  });

  it('returns 503 and status degraded when DB is down', async () => {
    const res = await request(buildApp(healthRepoDown)).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.db).toBe('unreachable');
  });
});

describe('GET /api/kpis', () => {
  const app = buildApp(healthRepoOk);

  it('returns 400 when dates are missing', async () => {
    const res = await request(app).get('/api/kpis');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation Error');
  });

  it('returns 400 when date format is invalid', async () => {
    const res = await request(app).get('/api/kpis?from=01-01-2017&to=2017-12-31');
    expect(res.status).toBe(400);
  });

  it('returns 200 with KPI data when dates are valid', async () => {
    const res = await request(app).get('/api/kpis?from=2017-01-01&to=2017-12-31');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      gmv: expect.any(Number),
      revenue: expect.any(Number),
      totalOrders: expect.any(Number),
      aov: expect.any(Number),
      itemsPerOrder: expect.any(Number),
      cancellationRate: expect.any(Number),
      onTimeDeliveryRate: expect.any(Number),
    });
  });
});

describe('GET /api/trend/revenue', () => {
  const app = buildApp(healthRepoOk);

  it('returns 200 with grain=day by default', async () => {
    const res = await request(app).get('/api/trend/revenue?from=2017-01-01&to=2017-12-31');
    expect(res.status).toBe(200);
    expect(res.body.grain).toBe('day');
    expect(Array.isArray(res.body.points)).toBe(true);
  });

  it('accepts grain=week', async () => {
    const res = await request(app).get('/api/trend/revenue?from=2017-01-01&to=2017-12-31&grain=week');
    expect(res.status).toBe(200);
    expect(res.body.grain).toBe('week');
  });

  it('rejects invalid grain', async () => {
    const res = await request(app).get('/api/trend/revenue?from=2017-01-01&to=2017-12-31&grain=month');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/rankings/products', () => {
  const app = buildApp(healthRepoOk);

  it('returns 200 with valid params', async () => {
    const res = await request(app).get('/api/rankings/products?from=2017-01-01&to=2017-12-31&metric=revenue&limit=5');
    expect(res.status).toBe(200);
    expect(res.body.metric).toBe('revenue');
  });

  it('rejects limit > 50', async () => {
    const res = await request(app).get('/api/rankings/products?from=2017-01-01&to=2017-12-31&limit=999');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation Error');
  });
});
