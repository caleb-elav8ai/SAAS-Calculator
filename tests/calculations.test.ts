import { describe, it, expect } from 'vitest';
import {
  calculateTierMetrics,
  calculateGlobalMetrics,
  getTierMetrics,
} from '../src/utils/calculations';
import type { Tier, GlobalSettings } from '../src/utils/types';

describe('calculateTierMetrics', () => {
  const processorFeePercent = 2.9;
  const processorFlatFeePerTxn = 0.3;

  it('calculates revenue from monthly users correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2,
      monthlyUsers: 100,
      yearlyUsers: 0,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    expect(result.monthlyRevenueFromMonthlyUsers).toBe(2900);
    expect(result.monthlyRevenueFromYearlyUsers).toBe(0);
    expect(result.tierMonthlyRevenue).toBe(2900);
  });

  it('calculates revenue from yearly users correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2,
      monthlyUsers: 0,
      yearlyUsers: 120,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    // Yearly price of 290 * 120 users / 12 months
    expect(result.monthlyRevenueFromYearlyUsers).toBe(2900);
    expect(result.tierMonthlyRevenue).toBe(2900);
  });

  it('calculates mixed monthly and yearly revenue correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2,
      monthlyUsers: 50,
      yearlyUsers: 60,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    expect(result.monthlyRevenueFromMonthlyUsers).toBe(1450);
    expect(result.monthlyRevenueFromYearlyUsers).toBe(1450);
    expect(result.tierMonthlyRevenue).toBe(2900);
  });

  it('calculates user costs correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2.5,
      monthlyUsers: 100,
      yearlyUsers: 50,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    // 150 total users * 2.5 cost per user
    expect(result.totalTierUsers).toBe(150);
    expect(result.tierMonthlyUserCosts).toBe(375);
  });

  it('calculates processor fees correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 100,
      yearlyPrice: 1000,
      avgMonthlyCostPerUser: 5,
      monthlyUsers: 10,
      yearlyUsers: 10,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    // Revenue: 100*10 + (1000*10)/12 = 1000 + 833.33 = 1833.33
    const expectedRevenue = 100 * 10 + (1000 * 10) / 12;
    expect(result.tierMonthlyRevenue).toBeCloseTo(expectedRevenue, 2);

    // Processor fee: 2.9% of revenue + 0.3 per transaction
    // Monthly transactions: 10 + 10/12 = 10.833
    const expectedFee =
      expectedRevenue * (processorFeePercent / 100) +
      processorFlatFeePerTxn * (10 + 10 / 12);
    expect(result.estimatedProcessorFees).toBeCloseTo(expectedFee, 2);
  });

  it('calculates profit correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 50,
      yearlyPrice: 500,
      avgMonthlyCostPerUser: 10,
      monthlyUsers: 20,
      yearlyUsers: 10,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    const profit = result.tierMonthlyRevenue - result.tierMonthlyCost;
    expect(result.tierMonthlyProfit).toBeCloseTo(profit, 2);
  });

  it('handles zero users correctly', () => {
    const tier: Tier = {
      id: '1',
      name: 'Test',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2,
      monthlyUsers: 0,
      yearlyUsers: 0,
      active: true,
    };

    const result = calculateTierMetrics(
      tier,
      processorFeePercent,
      processorFlatFeePerTxn
    );

    expect(result.tierMonthlyRevenue).toBe(0);
    expect(result.totalTierUsers).toBe(0);
    expect(result.tierMonthlyUserCosts).toBe(0);
    expect(result.profitPerUser).toBe(0);
  });
});

describe('calculateGlobalMetrics', () => {
  const defaultSettings: GlobalSettings = {
    currency: 'USD',
    processorFeePercent: 2.9,
    processorFlatFeePerTxn: 0.3,
    fixedMonthlyCosts: [],
  };

  it('calculates totals across active tiers', () => {
    const tiers: Tier[] = [
      {
        id: '1',
        name: 'Tier 1',
        monthlyPrice: 10,
        yearlyPrice: 100,
        avgMonthlyCostPerUser: 1,
        monthlyUsers: 100,
        yearlyUsers: 0,
        active: true,
      },
      {
        id: '2',
        name: 'Tier 2',
        monthlyPrice: 20,
        yearlyPrice: 200,
        avgMonthlyCostPerUser: 2,
        monthlyUsers: 50,
        yearlyUsers: 0,
        active: true,
      },
    ];

    const result = calculateGlobalMetrics(tiers, defaultSettings);

    expect(result.totalMonthlyRevenue).toBeGreaterThan(0);
    expect(result.totalUsers).toBe(150);
  });

  it('excludes inactive tiers from calculations', () => {
    const tiers: Tier[] = [
      {
        id: '1',
        name: 'Active Tier',
        monthlyPrice: 10,
        yearlyPrice: 100,
        avgMonthlyCostPerUser: 1,
        monthlyUsers: 100,
        yearlyUsers: 0,
        active: true,
      },
      {
        id: '2',
        name: 'Inactive Tier',
        monthlyPrice: 20,
        yearlyPrice: 200,
        avgMonthlyCostPerUser: 2,
        monthlyUsers: 50,
        yearlyUsers: 0,
        active: false,
      },
    ];

    const result = calculateGlobalMetrics(tiers, defaultSettings);

    expect(result.totalUsers).toBe(100);
  });

  it('includes fixed monthly costs in total cost', () => {
    const settings: GlobalSettings = {
      ...defaultSettings,
      fixedMonthlyCosts: [
        { id: '1', label: 'Hosting', amount: 500 },
        { id: '2', label: 'Support', amount: 300 },
      ],
    };

    const tiers: Tier[] = [
      {
        id: '1',
        name: 'Tier 1',
        monthlyPrice: 10,
        yearlyPrice: 100,
        avgMonthlyCostPerUser: 1,
        monthlyUsers: 100,
        yearlyUsers: 0,
        active: true,
      },
    ];

    const result = calculateGlobalMetrics(tiers, settings);

    expect(result.totalFixedMonthlyCosts).toBe(800);
    expect(result.totalMonthlyCost).toBeGreaterThan(800);
  });

  it('calculates annual projections correctly', () => {
    const tiers: Tier[] = [
      {
        id: '1',
        name: 'Tier 1',
        monthlyPrice: 10,
        yearlyPrice: 100,
        avgMonthlyCostPerUser: 1,
        monthlyUsers: 100,
        yearlyUsers: 0,
        active: true,
      },
    ];

    const result = calculateGlobalMetrics(tiers, defaultSettings);

    expect(result.estimatedAnnualRevenue).toBe(
      result.totalMonthlyRevenue * 12
    );
    expect(result.estimatedAnnualProfit).toBe(
      result.totalMonthlyProfit * 12
    );
  });

  it('handles division by zero for average calculations', () => {
    const tiers: Tier[] = [
      {
        id: '1',
        name: 'Tier 1',
        monthlyPrice: 10,
        yearlyPrice: 100,
        avgMonthlyCostPerUser: 1,
        monthlyUsers: 0,
        yearlyUsers: 0,
        active: true,
      },
    ];

    const result = calculateGlobalMetrics(tiers, defaultSettings);

    expect(result.avgRevenuePerUser).toBe(0);
    expect(result.avgProfitPerUser).toBe(0);
  });
});

