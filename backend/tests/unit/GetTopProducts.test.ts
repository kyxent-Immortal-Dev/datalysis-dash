// Unit Tests: GetTopProducts use case

import { GetTopProductsUseCase } from '../../src/application/use-cases/GetTopProducts';
import { IProductRankingRepository } from '../../src/domain/ports/repositories';
import { ProductRanking, ProductRankingItem } from '../../src/domain/entities/ProductRanking';
import { DateRangeFilter } from '../../src/domain/value-objects/DateRangeFilter';

const mockRanking = new ProductRanking('revenue', [
  new ProductRankingItem(1, 'prod-1', 'Electronics', 5000, 4800, 20, 25),
  new ProductRankingItem(2, 'prod-2', 'Books', 3000, 2900, 15, 18),
]);

const mockRepo: IProductRankingRepository = {
  getTopProducts: jest.fn().mockResolvedValue(mockRanking),
};

describe('GetTopProductsUseCase', () => {
  const useCase = new GetTopProductsUseCase(mockRepo);
  const filter = new DateRangeFilter({
    from: new Date('2017-01-01'),
    to: new Date('2017-12-31'),
  });

  afterEach(() => jest.clearAllMocks());

  it('calls repository with correct arguments', async () => {
    await useCase.execute({ filter, metric: 'revenue', limit: 10 });

    expect(mockRepo.getTopProducts).toHaveBeenCalledWith(filter, 'revenue', 10);
  });

  it('clamps limit to max 50', async () => {
    await useCase.execute({ filter, metric: 'gmv', limit: 999 });

    expect(mockRepo.getTopProducts).toHaveBeenCalledWith(filter, 'gmv', 50);
  });

  it('clamps limit to min 1', async () => {
    await useCase.execute({ filter, metric: 'gmv', limit: 0 });

    expect(mockRepo.getTopProducts).toHaveBeenCalledWith(filter, 'gmv', 1);
  });

  it('returns ranking from repository', async () => {
    const result = await useCase.execute({ filter, metric: 'revenue', limit: 5 });

    expect(result.items).toHaveLength(2);
    expect(result.items[0].categoryName).toBe('Electronics');
  });
});
