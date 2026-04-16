// Unit Tests: DateRangeFilter value object

import { DateRangeFilter } from '../../src/domain/value-objects/DateRangeFilter';

describe('DateRangeFilter', () => {
  it('creates a valid filter', () => {
    const from = new Date('2017-01-01');
    const to = new Date('2017-12-31');

    const filter = new DateRangeFilter({ from, to });

    expect(filter.from).toEqual(from);
    expect(filter.to).toEqual(to);
  });

  it('throws when from > to', () => {
    expect(
      () =>
        new DateRangeFilter({
          from: new Date('2018-01-01'),
          to: new Date('2017-01-01'),
        })
    ).toThrow('"from" must be before or equal to "to"');
  });

  it('allows same from and to date', () => {
    const date = new Date('2017-06-15');
    expect(() => new DateRangeFilter({ from: date, to: date })).not.toThrow();
  });

  it('stores optional filters correctly', () => {
    const filter = new DateRangeFilter({
      from: new Date('2017-01-01'),
      to: new Date('2017-12-31'),
      orderStatus: 'delivered',
      customerState: 'SP',
      categoryName: 'electronics',
    });

    expect(filter.orderStatus).toBe('delivered');
    expect(filter.customerState).toBe('SP');
    expect(filter.categoryName).toBe('electronics');
  });
});
