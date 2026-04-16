// Use Case: GetKpis
// Orchestrates KPI summary retrieval

import { IKpiRepository } from '../../domain/ports/repositories';
import { DateRangeFilter } from '../../domain/value-objects/DateRangeFilter';
import { KpiSummary } from '../../domain/entities/KpiSummary';

export class GetKpisUseCase {
  constructor(private readonly kpiRepository: IKpiRepository) {}

  async execute(filter: DateRangeFilter): Promise<KpiSummary> {
    return this.kpiRepository.getKpiSummary(filter);
  }
}
