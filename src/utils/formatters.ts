import { formatDistanceToNowStrict, parseISO } from 'date-fns';

export function formatCompactNumber(value?: number) {
  if (typeof value !== 'number') {
    return '0';
  }

  return Intl.NumberFormat('en-US', {
    notation: value >= 1000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatCurrency(value?: number) {
  if (typeof value !== 'number') {
    return '$0';
  }

  return Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: value >= 1000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatTimestamp(value: string) {
  return formatDistanceToNowStrict(parseISO(value), { addSuffix: true });
}
