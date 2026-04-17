// Adapters: Express Router

import { Router } from 'express';
import { KpiController } from '../controllers/KpiController';
import { TrendController } from '../controllers/TrendController';
import { RankingsController } from '../controllers/RankingsController';
import { MetaController } from '../controllers/MetaController';
import { IHealthRepository } from '../../../domain/ports/repositories';

export function createRouter(deps: {
  kpiController: KpiController;
  trendController: TrendController;
  rankingsController: RankingsController;
  metaController: MetaController;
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

  // ── Meta (filter options) ─────────────────────────────────────────
  router.get('/meta/categories', (req, res) =>
    deps.metaController.getCategories(req, res)
  );
  router.get('/meta/order-statuses', (req, res) =>
    deps.metaController.getOrderStatuses(req, res)
  );
  router.get('/meta/customer-states', (req, res) =>
    deps.metaController.getCustomerStates(req, res)
  );

  // ── Debug ─────────────────────────────────────────────────────────
  router.get('/debug/query-plan', (req, res) =>
    deps.metaController.getQueryPlan(req, res)
  );

  return router;
}
