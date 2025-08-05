import type { ExchangeRateResponse, SupportedCurrency } from '../types/common';

// Using a free exchange rate API (exchangerate-api.com)
const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest';

export async function getExchangeRates(baseCurrency: SupportedCurrency): Promise<ExchangeRateResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/${baseCurrency}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch exchange rates: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    throw new Error('Failed to fetch exchange rates. Please check your internet connection.');
  }
}

export function convertAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: SupportedCurrency,
  exchangeRates: ExchangeRateResponse
): number {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  const baseCurrency = exchangeRates.base;
  
  // If we need to convert from base currency to target
  if (fromCurrency === baseCurrency) {
    return amount * (exchangeRates.rates[toCurrency] || 1);
  }
  
  // If we need to convert to base currency first, then to target
  const rateFromBase = exchangeRates.rates[fromCurrency];
  if (!rateFromBase) {
    throw new Error(`Exchange rate not found for currency: ${fromCurrency}`);
  }
  
  // Convert to base currency first
  const amountInBase = amount / rateFromBase;
  
  // Then convert to target currency
  if (toCurrency === baseCurrency) {
    return amountInBase;
  }
  
  const rateToTarget = exchangeRates.rates[toCurrency];
  if (!rateToTarget) {
    throw new Error(`Exchange rate not found for currency: ${toCurrency}`);
  }
  
  return amountInBase * rateToTarget;
}