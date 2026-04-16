// Value Object: DateRangeFilter
// Encapsulates query filter parameters for all KPI queries

export interface SalesFilters {
  from: Date;
  to: Date;
  orderStatus?: string;
  customerState?: string;
  categoryName?: string;
}

export class DateRangeFilter {
  public readonly from: Date;
  public readonly to: Date;
  public readonly orderStatus?: string;
  public readonly customerState?: string;
  public readonly categoryName?: string;

  constructor(params: SalesFilters) {
    if (params.from > params.to) {
      throw new Error('DateRangeFilter: "from" must be before or equal to "to"');
    }
    this.from = params.from;
    this.to = params.to;
    this.orderStatus = params.orderStatus;
    this.customerState = params.customerState;
    this.categoryName = params.categoryName;
  }
}
