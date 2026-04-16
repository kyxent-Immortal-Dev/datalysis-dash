// Adapters: Express Router
// Wires HTTP routes to controllers

import { Router } from 'express';
import { KpiController } from '../controllers/KpiController';
import { TrendController } from '../controllers/TrendController';
import { RankingsController } from '../controllers/RankingsController';
import { IHealthRepository } from '../../../domain/ports/repositories';

export function createRouter(deps: {
  kpiController: KpiController;
  trendController: TrendController;
  rankingsController: RankingsController;
  healthRepository: IHealthRepository;
}): Router {
  const router = Router();

  // ── Health ────────────────────────────────────────────────────────
  router.get('/health', async (_req, res) => {
    const dbOk = await deps.healthRepository.ping();
    res.status(dbOk ? 200 : 503).json({
      status: dbOk ? 'ok' : 'degraded',
      db: dbOk ? 'connected' : 'unreachable',
      timestamp: new Date().toISOString(),
    });
  });

  // ── KPIs ──────────────────────────────────────────────────────────
  router.get('/kpis', (req, res) => deps.kpiController.getKpis(req, res));

  // ── Trend ─────────────────────────────────────────────────────────
  router.get('/trend/revenue', (req, res) =>
    deps.trendController.getRevenueTrend(req, res)
  );

  // ── Rankings ──────────────────────────────────────────────────────
  router.get('/rankings/products', (req, res) =>
    deps.rankingsController.getTopProducts(req, res)
  );

  return router;
}
