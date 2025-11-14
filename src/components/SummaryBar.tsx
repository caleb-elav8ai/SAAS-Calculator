import type { GlobalCalculationResult } from '../utils/types';

interface SummaryBarProps {
  globalMetrics: GlobalCalculationResult;
  currency: string;
}

/**
 * Format a number as currency
 */
function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format a number with commas
 */
function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function SummaryBar({ globalMetrics, currency }: SummaryBarProps) {
  const metrics = [
    {
      label: 'Total Monthly Revenue',
      value: formatCurrency(globalMetrics.totalMonthlyRevenue, currency),
      color: 'text-ok',
    },
    {
      label: 'Total Monthly Cost',
      value: formatCurrency(globalMetrics.totalMonthlyCost, currency),
      color: 'text-warn',
    },
    {
      label: 'Total Monthly Profit',
      value: formatCurrency(globalMetrics.totalMonthlyProfit, currency),
      color:
        globalMetrics.totalMonthlyProfit >= 0 ? 'text-ok' : 'text-bad',
    },
    {
      label: 'Total Users',
      value: formatNumber(globalMetrics.totalUsers),
      color: 'text-ink',
    },
    {
      label: 'Avg Revenue Per User',
      value: formatCurrency(globalMetrics.avgRevenuePerUser, currency),
      color: 'text-muted',
    },
    {
      label: 'Avg Profit Per User',
      value: formatCurrency(globalMetrics.avgProfitPerUser, currency),
      color:
        globalMetrics.avgProfitPerUser >= 0 ? 'text-muted' : 'text-bad',
    },
    {
      label: 'Estimated Annual Revenue',
      value: formatCurrency(globalMetrics.estimatedAnnualRevenue, currency),
      color: 'text-ok',
    },
    {
      label: 'Estimated Annual Profit',
      value: formatCurrency(globalMetrics.estimatedAnnualProfit, currency),
      color:
        globalMetrics.estimatedAnnualProfit >= 0 ? 'text-ok' : 'text-bad',
    },
  ];

  return (
    <div className="bg-panel border border-border rounded-xl p-6 shadow-lg mb-6">
      <h2 className="text-xl font-semibold mb-4 text-ink">
        Summary Dashboard
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-charcoal-dark border border-border rounded-xl p-4"
          >
            <h3 className="text-xs text-muted mb-2 uppercase tracking-wide">
              {metric.label}
            </h3>
            <div className={`text-2xl font-semibold ${metric.color}`}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

