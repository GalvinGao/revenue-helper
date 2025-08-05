import { Badge, Group, NumberFormatter, Paper, Table, Text } from '@mantine/core';
import type { FC } from 'react';
import type { ConvertedTotal, CurrencyTotal, SupportedCurrency } from '../types/common';

interface RevenueTableProps {
  currencyTotals: CurrencyTotal[];
  convertedTotals?: ConvertedTotal[];
  targetCurrency?: SupportedCurrency;
  reportSource: string;
}

const RevenueTable: FC<RevenueTableProps> = ({ 
  currencyTotals, 
  convertedTotals, 
  targetCurrency,
  reportSource 
}) => {
  const formatCurrency = (amount: number, currency: string) => (
    <NumberFormatter 
      value={amount} 
      thousandSeparator 
      decimalScale={2} 
      prefix={getCurrencySymbol(currency)} 
    />
  );

  const getCurrencySymbol = (currency: string): string => {
    const symbols: { [key: string]: string } = {
      USD: '$',
      JPY: '¥',
      EUR: '€',
      GBP: '£',
      CHF: 'CHF ',
      PLN: 'zł',
      IDR: 'Rp ',
    };
    return symbols[currency] || `${currency} `;
  };

  const rows = currencyTotals.map((total) => {
    const converted = convertedTotals?.find(c => c.originalCurrency === total.currency);
    
    return (
      <Table.Tr key={total.currency}>
        <Table.Td>
          <Badge variant="light" size="lg">
            {total.currency}
          </Badge>
        </Table.Td>
        <Table.Td ta="right">
          {formatCurrency(total.totalRevenue, total.currency)}
        </Table.Td>
        <Table.Td ta="right">
          {formatCurrency(total.totalTaxes, total.currency)}
        </Table.Td>
        <Table.Td ta="right">
          {formatCurrency(total.totalChargedAmount, total.currency)}
        </Table.Td>
        <Table.Td ta="center">
          <Text fw={500}>{total.transactionCount}</Text>
        </Table.Td>
        {targetCurrency && (
          <Table.Td ta="right">
            {converted ? (
              <Group gap="xs" justify="flex-end">
                <Text>
                  {formatCurrency(converted.convertedAmount, targetCurrency)}
                </Text>
                <Text size="xs" c="dimmed">
                  (1 {converted.originalCurrency} = {converted.exchangeRate.toFixed(4)} {targetCurrency})
                </Text>
              </Group>
            ) : (
              <Text c="dimmed">-</Text>
            )}
          </Table.Td>
        )}
      </Table.Tr>
    );
  });

  return (
    <Paper withBorder p="md">
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={600}>Revenue Summary</Text>
        <Badge variant="outline">{reportSource}</Badge>
      </Group>
      
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Currency</Table.Th>
            <Table.Th ta="right">Revenue</Table.Th>
            <Table.Th ta="right">Taxes</Table.Th>
            <Table.Th ta="right">Total Charged</Table.Th>
            <Table.Th ta="center">Transactions</Table.Th>
            {targetCurrency && (
              <Table.Th ta="right">Converted ({targetCurrency})</Table.Th>
            )}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>{rows}</Table.Tbody>
      </Table>
    </Paper>
  );
};

export default RevenueTable;