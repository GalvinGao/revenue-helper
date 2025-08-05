import Papa from 'papaparse';
import type { CurrencyTotal, ConsolidatedData, ReportParser } from '../types/common';

export class ReportProcessor<T> {
  private parser: ReportParser<T>;
  private reportSource: string;

  constructor(parser: ReportParser<T>, reportSource: string) {
    this.parser = parser;
    this.reportSource = reportSource;
  }

  async processCSV(file: File): Promise<ConsolidatedData> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const consolidatedData = this.consolidateData(results.data);
            resolve(consolidatedData);
          } catch (error) {
            reject(error);
          }
        },
        error: (error) => {
          reject(new Error(`CSV parsing error: ${error.message}`));
        },
      });
    });
  }

  private consolidateData(rawData: any[]): ConsolidatedData {
    const currencyMap = new Map<string, CurrencyTotal>();
    let totalTransactions = 0;

    for (const rawRecord of rawData) {
      const record = this.parser.parseRecord(rawRecord);
      if (!record || !this.parser.isValidTransaction(record)) {
        continue;
      }

      totalTransactions++;
      const currency = this.parser.getCurrency(record);
      const chargedAmount = this.parser.getChargedAmount(record);
      const taxes = this.parser.getTaxes(record);
      const revenue = this.parser.getRevenue(record);

      if (!currencyMap.has(currency)) {
        currencyMap.set(currency, {
          currency,
          totalRevenue: 0,
          totalTaxes: 0,
          totalChargedAmount: 0,
          transactionCount: 0,
        });
      }

      const currencyTotal = currencyMap.get(currency)!;
      currencyTotal.totalRevenue += revenue;
      currencyTotal.totalTaxes += taxes;
      currencyTotal.totalChargedAmount += chargedAmount;
      currencyTotal.transactionCount++;
    }

    return {
      currencyTotals: Array.from(currencyMap.values()),
      totalTransactions,
      reportSource: this.reportSource,
    };
  }
}