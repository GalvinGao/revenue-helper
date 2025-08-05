export interface CurrencyTotal {
  currency: string;
  totalRevenue: number;
  totalTaxes: number;
  totalChargedAmount: number;
  transactionCount: number;
}

export interface ConvertedTotal {
  originalCurrency: string;
  convertedCurrency: string;
  originalAmount: number;
  convertedAmount: number;
  exchangeRate: number;
}

export type SupportedCurrency = 'JPY' | 'USD';

export interface ExchangeRateResponse {
  rates: {
    [key: string]: number;
  };
  base: string;
  date: string;
}

export interface ReportParser<T> {
  parseRecord(record: any): T | null;
  getCurrency(record: T): string;
  getChargedAmount(record: T): number;
  getTaxes(record: T): number;
  getRevenue(record: T): number;
  isValidTransaction(record: T): boolean;
}

export interface ConsolidatedData {
  currencyTotals: CurrencyTotal[];
  totalTransactions: number;
  reportSource: string;
}