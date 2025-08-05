// Import styles of packages that you've installed.
// All packages except `@mantine/hooks` require styles imports
import '@mantine/core/styles.css';

import {
  Alert,
  Button,
  Container,
  Group,
  LoadingOverlay,
  MantineProvider,
  Stack,
  Text,
  Title
} from '@mantine/core';
import { IconInfoCircle, IconRefresh } from '@tabler/icons-react';
import { useState } from 'react';

import CurrencySelector from './components/CurrencySelector';
import FileUpload from './components/FileUpload';
import RevenueTable from './components/RevenueTable';
import { ParserFactory } from './factories/parserFactory';
import type {
  ConsolidatedData,
  ConvertedTotal,
  ExchangeRateResponse,
  SupportedCurrency
} from './types/common';
import { convertAmount, getExchangeRates } from './utils/currencyConverter';
import { ReportProcessor } from './utils/reportProcessor';

export default function App() {
  const [data, setData] = useState<ConsolidatedData | null>(null);
  const [convertedTotals, setConvertedTotals] = useState<ConvertedTotal[]>([]);
  const [targetCurrency, setTargetCurrency] = useState<SupportedCurrency>('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    
    try {
      // Auto-detect the report source and create appropriate parser
      const { parser, reportSource } = ParserFactory.detectAndCreateParser(file);
      const processor = new ReportProcessor(parser, reportSource);
      
      const consolidatedData = await processor.processCSV(file);
      setData(consolidatedData);
      
      // Fetch exchange rates and convert
      await convertCurrencies(consolidatedData, targetCurrency);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while processing the file');
    } finally {
      setLoading(false);
    }
  };

  const convertCurrencies = async (
    consolidatedData: ConsolidatedData, 
    target: SupportedCurrency
  ) => {
    try {
      const rates = await getExchangeRates(target);
      setExchangeRates(rates);
      
      const converted: ConvertedTotal[] = consolidatedData.currencyTotals.map(total => {
        const convertedAmount = convertAmount(
          total.totalChargedAmount,
          total.currency,
          target,
          rates
        );
        
        // Calculate exchange rate for display
        let exchangeRate = 1;
        if (total.currency !== target) {
          if (rates.base === target) {
            exchangeRate = 1 / (rates.rates[total.currency] || 1);
          } else if (rates.base === total.currency) {
            exchangeRate = rates.rates[target] || 1;
          } else {
            // Convert through base currency
            const toBase = 1 / (rates.rates[total.currency] || 1);
            exchangeRate = toBase * (rates.rates[target] || 1);
          }
        }
        
        return {
          originalCurrency: total.currency,
          convertedCurrency: target,
          originalAmount: total.totalChargedAmount,
          convertedAmount,
          exchangeRate,
        };
      });
      
      setConvertedTotals(converted);
    } catch {
      setError('Failed to fetch exchange rates. Please try again.');
    }
  };

  const handleCurrencyChange = async (newCurrency: SupportedCurrency) => {
    setTargetCurrency(newCurrency);
    if (data) {
      setLoading(true);
      await convertCurrencies(data, newCurrency);
      setLoading(false);
    }
  };

  const handleRefreshRates = async () => {
    if (data) {
      setLoading(true);
      await convertCurrencies(data, targetCurrency);
      setLoading(false);
    }
  };

  const getTotalInTargetCurrency = () => {
    return convertedTotals.reduce((sum, converted) => sum + converted.convertedAmount, 0);
  };

  return (
    <MantineProvider>
      <Container size="xl" py="xl">
        <LoadingOverlay visible={loading} />
        
        <Stack gap="xl">
          <div>
            <Title order={1} mb="md">Revenue Helper</Title>
            <Text c="dimmed">
              Upload your revenue reports and consolidate earnings by currency with real-time conversion rates.
            </Text>
          </div>

          {error && (
            <Alert icon={<IconInfoCircle size="1rem" />} title="Error" color="red">
              {error}
            </Alert>
          )}

          {!data ? (
            <FileUpload onFileSelect={handleFileSelect} />
          ) : (
            <Stack gap="md">
              <Group justify="space-between">
                <CurrencySelector
                  value={targetCurrency}
                  onChange={handleCurrencyChange}
                  disabled={loading}
                />
                <Button
                  leftSection={<IconRefresh size="1rem" />}
                  variant="light"
                  onClick={handleRefreshRates}
                  disabled={loading}
                >
                  Refresh Rates
                </Button>
              </Group>

              <RevenueTable
                currencyTotals={data.currencyTotals}
                convertedTotals={convertedTotals}
                targetCurrency={targetCurrency}
                reportSource={data.reportSource}
              />

              {convertedTotals.length > 0 && (
                <Alert icon={<IconInfoCircle size="1rem" />} title="Total Revenue" color="green">
                  <Text size="lg" fw={600}>
                    Total Revenue: {targetCurrency === 'USD' ? '$' : '¥'}
                    {getTotalInTargetCurrency().toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })} {targetCurrency}
                  </Text>
                  <Text size="sm" c="dimmed" mt="xs">
                    Based on {data.totalTransactions} transactions from {data.reportSource}
                    {exchangeRates && ` • Rates from ${exchangeRates.date}`}
                  </Text>
                </Alert>
              )}

              <Button
                variant="outline"
                onClick={() => {
                  setData(null);
                  setConvertedTotals([]);
                  setError(null);
                }}
              >
                Upload New Report
              </Button>
            </Stack>
          )}
        </Stack>
      </Container>
    </MantineProvider>
  );
}