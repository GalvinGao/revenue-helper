import type { ReportParser } from '../types/common';
import type { GooglePlaySalesRecord } from '../types/googlePlay';

export class GooglePlayParser implements ReportParser<GooglePlaySalesRecord> {
  parseRecord(record: any): GooglePlaySalesRecord | null {
    try {
      // Validate required fields
      if (!record['Order Number'] || !record['Currency of Sale'] || !record['Charged Amount']) {
        return null;
      }

      return {
        'Order Number': record['Order Number'] || '',
        'Order Charged Date': record['Order Charged Date'] || '',
        'Order Charged Timestamp': record['Order Charged Timestamp'] || '',
        'Financial Status': record['Financial Status'] || '',
        'Device Model': record['Device Model'] || '',
        'Product Title': record['Product Title'] || '',
        'Product ID': record['Product ID'] || '',
        'Product Type': record['Product Type'] || '',
        'SKU ID': record['SKU ID'] || '',
        'Currency of Sale': record['Currency of Sale'] || '',
        'Item Price': record['Item Price'] || '',
        'Taxes Collected': record['Taxes Collected'] || '',
        'Charged Amount': record['Charged Amount'] || '',
        'City of Buyer': record['City of Buyer'] || '',
        'State of Buyer': record['State of Buyer'] || '',
        'Postal Code of Buyer': record['Postal Code of Buyer'] || '',
        'Country of Buyer': record['Country of Buyer'] || '',
        'Base Plan ID': record['Base Plan ID'] || '',
        'Offer ID': record['Offer ID'] || '',
        'Group ID': record['Group ID'] || '',
        'First USD 1M Eligible': record['First USD 1M Eligible'] || '',
        'Promotion ID': record['Promotion ID'] || '',
        'Coupon Value': record['Coupon Value'] || '',
        'Discount Rate': record['Discount Rate'] || '',
        'Featured Product ID': record['Featured Product ID'] || '',
        'Price Experiment ID': record['Price Experiment ID'] || '',
      };
    } catch (error) {
      console.error('Error parsing Google Play record:', error);
      return null;
    }
  }

  getCurrency(record: GooglePlaySalesRecord): string {
    return record['Currency of Sale'];
  }

  getChargedAmount(record: GooglePlaySalesRecord): number {
    const amount = record['Charged Amount'];
    if (!amount) return 0;
    
    // Remove commas and parse as float
    const cleanAmount = amount.replace(/,/g, '');
    return parseFloat(cleanAmount) || 0;
  }

  getTaxes(record: GooglePlaySalesRecord): number {
    const taxes = record['Taxes Collected'];
    if (!taxes) return 0;
    
    // Remove commas and parse as float
    const cleanTaxes = taxes.replace(/,/g, '');
    return parseFloat(cleanTaxes) || 0;
  }

  getRevenue(record: GooglePlaySalesRecord): number {
    const price = record['Item Price'];
    if (!price) return 0;
    
    // Remove commas and parse as float
    const cleanPrice = price.replace(/,/g, '');
    return parseFloat(cleanPrice) || 0;
  }

  isValidTransaction(record: GooglePlaySalesRecord): boolean {
    // Only count charged transactions, not refunds
    return record['Financial Status'] === 'Charged';
  }
}