// Entry point: Composition Root
// Wires all dependencies together (Dependency Injection manual)

import 'express-async-errors';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import prisma from './infrastructure/database/prisma';

// Repositories (Infrastructure)
import { PrismaKpiRepository } from './infrastructure/repositories/PrismaKpiRepository';
import { PrismaRevenueTrendRepository } from './infrastructure/repositories/PrismaRevenueTrendRepository';
import { PrismaProductRankingRepository } from './infrastructure/repositories/PrismaProductRankingRepository';
import { PrismaHealthRepository } from './infrastructure/repositories/PrismaHealthRepository';

// Use Cases (Application)
import { GetKpisUseCase } from './application/use-cases/GetKpis';
import { GetRevenueTrendUseCase } from './application/use-cases/GetRevenueTrend';
import { GetTopProductsUseCase } from './application/use-cases/GetTopProducts';

// Controllers (Adapters)
import { KpiController } from './adapters/http/controllers/KpiController';
import { TrendController } from './adapters/http/controllers/TrendController';
import { RankingsController } from './adapters/http/controllers/RankingsController';
import { createRouter } from './adapters/http/routes/router';
import { errorHandler } from './adapters/http/middlewares/errorHandler';

async function bootstrap(): Promise<void> {
  const app = express();

  // ── Middlewares ────────────────────────────────────────────────────
  app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000' }));
  app.use(express.json());

  // ── Infrastructure ─────────────────────────────────────────────────
  const kpiRepo = new PrismaKpiRepository(prisma);
  const trendRepo = new PrismaRevenueTrendRepository(prisma);
  const rankingRepo = new PrismaProductRankingRepository(prisma);
  const healthRepo = new PrismaHealthRepository(prisma);

  // ── Use Cases ──────────────────────────────────────────────────────
  const getKpis = new GetKpisUseCase(kpiRepo);
  const getTrend = new GetRevenueTrendUseCase(trendRepo);
  const getTopProducts = new GetTopProductsUseCase(rankingRepo);

  // ── Controllers ────────────────────────────────────────────────────
  const kpiController = new KpiController(getKpis);
  const trendController = new TrendController(getTrend);
  const rankingsController = new RankingsController(getTopProducts);

  // ── Routes ─────────────────────────────────────────────────────────
  const router = createRouter({
    kpiController,
    trendController,
    rankingsController,
    healthRepository: healthRepo,
  });

  app.use('/api', router);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  // ── Start server ───────────────────────────────────────────────────
  const PORT = Number(process.env.PORT ?? 4000);
  app.listen(PORT, () => {
    console.log(`🚀 Datalysis Backend running on http://localhost:${PORT}/api`);
    console.log(`   Environment: ${process.env.NODE_ENV ?? 'development'}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
