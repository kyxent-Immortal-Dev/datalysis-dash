// Adapters: DTOs and Zod validation schemas

import { z } from 'zod';

// ── Shared base filter ────────────────────────────────────────────────
export const BaseDateFilterSchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD')
    .transform((v) => new Date(v)),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD')
    .transform((v) => new Date(v)),
  order_status: z.string().optional(),
  customer_state: z.string().optional(),
  category_name: z.string().optional(),
});

export type BaseDateFilterDto = z.infer<typeof BaseDateFilterSchema>;

// ── /kpis ─────────────────────────────────────────────────────────────
export const KpisQuerySchema = BaseDateFilterSchema;
export type KpisQueryDto = BaseDateFilterDto;

// ── /trend/revenue ────────────────────────────────────────────────────
export const TrendQuerySchema = BaseDateFilterSchema.extend({
  grain: z.enum(['day', 'week']).default('day'),
});
export type TrendQueryDto = z.infer<typeof TrendQuerySchema>;

// ── /rankings/products ────────────────────────────────────────────────
export const RankingQuerySchema = BaseDateFilterSchema.extend({
  metric: z.enum(['gmv', 'revenue']).default('revenue'),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
export type RankingQueryDto = z.infer<typeof RankingQuerySchema>;

// ── Response shapes ───────────────────────────────────────────────────
export interface KpiResponseDto {
  gmv: number;
  revenue: number;
  totalOrders: number;
  aov: number;
  itemsPerOrder: number;
  cancellationRate: number;
  onTimeDeliveryRate: number;
}

export interface TrendPointDto {
  period: string;
  revenue: number;
  orders: number;
  gmv: number;
}

export interface TrendResponseDto {
  grain: string;
  points: TrendPointDto[];
}

export interface ProductRankingItemDto {
  rank: number;
  productId: string;
  categoryName: string;
  gmv: number;
  revenue: number;
  orders: number;
  items: number;
}

export interface RankingResponseDto {
  metric: string;
  items: ProductRankingItemDto[];
}
