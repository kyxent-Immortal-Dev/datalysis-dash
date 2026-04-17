// Entry point: Composition Root

import 'express-async-errors';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import prisma from './infrastructure/database/prisma';

import { PrismaKpiRepository } from './infrastructure/repositories/PrismaKpiRepository';
import { PrismaRevenueTrendRepository } from './infrastructure/repositories/PrismaRevenueTrendRepository';
import { PrismaProductRankingRepository } from './infrastructure/repositories/PrismaProductRankingRepository';
import { PrismaHealthRepository } from './infrastructure/repositories/PrismaHealthRepository';

import { GetKpisUseCase } from './application/use-cases/GetKpis';
import { GetRevenueTrendUseCase } from './application/use-cases/GetRevenueTrend';
import { GetTopProductsUseCase } from './application/use-cases/GetTopProducts';

import { KpiController } from './adapters/http/controllers/KpiController';
import { TrendController } from './adapters/http/controllers/TrendController';
import { RankingsController } from './adapters/http/controllers/RankingsController';
import { MetaController } from './adapters/http/controllers/MetaController';
import { createRouter } from './adapters/http/routes/router';
import { errorHandler } from './adapters/http/middlewares/errorHandler';

async function bootstrap(): Promise<void> {
  const app = express();

  app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000' }));
  app.use(express.json());

  const kpiRepo     = new PrismaKpiRepository(prisma);
  const trendRepo   = new PrismaRevenueTrendRepository(prisma);
  const rankingRepo = new PrismaProductRankingRepository(prisma);
  const healthRepo  = new PrismaHealthRepository(prisma);

  const getKpis       = new GetKpisUseCase(kpiRepo);
  const getTrend      = new GetRevenueTrendUseCase(trendRepo);
  const getTopProducts = new GetTopProductsUseCase(rankingRepo);

  const kpiController      = new KpiController(getKpis);
  const trendController    = new TrendController(getTrend);
  const rankingsController = new RankingsController(getTopProducts);
  const metaController     = new MetaController(prisma);

  const router = createRouter({
    kpiController,
    trendController,
    rankingsController,
    metaController,
    healthRepository: healthRepo,
  });

  app.use('/api', router);
  app.use((_req, res) => res.status(404).json({ error: 'Not Found' }));
  app.use(errorHandler);

  const PORT = Number(process.env.PORT ?? 4000);
  app.listen(PORT, () => {
    console.log('Datalysis Backend running on port ' + PORT);
  });
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});
