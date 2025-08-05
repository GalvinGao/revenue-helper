import { Select } from '@mantine/core';
import type { FC } from 'react';
import type { SupportedCurrency } from '../types/common';

interface CurrencySelectorProps {
  value: SupportedCurrency;
  onChange: (value: SupportedCurrency) => void;
  disabled?: boolean;
}

const CurrencySelector: FC<CurrencySelectorProps> = ({ value, onChange, disabled = false }) => {
  const currencyOptions = [
    { value: 'USD', label: 'USD - US Dollar' },
    { value: 'JPY', label: 'JPY - Japanese Yen' },
  ];

  const handleChange = (selectedValue: string | null) => {
    if (selectedValue && (selectedValue === 'USD' || selectedValue === 'JPY')) {
      onChange(selectedValue as SupportedCurrency);
    }
  };

  return (
    <Select
      label="Convert to Currency"
      placeholder="Select target currency"
      data={currencyOptions}
      value={value}
      onChange={handleChange}
      disabled={disabled}
    />
  );
};

export default CurrencySelector;