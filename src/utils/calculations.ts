/**
 * Pure calculation functions for revenue, costs, and profit
 * All functions are pure (no side effects) for easy testing
 */

import type {
  Tier,
  GlobalSettings,
  TierCalculationResult,
  GlobalCalculationResult,
} from './types';

/**
 * Calculate all metrics for a single tier
 */
export function calculateTierMetrics(
  tier: Tier,
  processorFeePercent: number,
  processorFlatFeePerTxn: number
): TierCalculationResult {
  // Revenue calculations
  const monthlyRevenueFromMonthlyUsers = tier.monthlyPrice * tier.monthlyUsers;
  const monthlyRevenueFromYearlyUsers = (tier.yearlyPrice * tier.yearlyUsers) / 12;
  const tierMonthlyRevenue =
    monthlyRevenueFromMonthlyUsers + monthlyRevenueFromYearlyUsers;

  // User counts
  const totalTierUsers = tier.monthlyUsers + tier.yearlyUsers;

  // Cost calculations
  const tierMonthlyUserCosts = tier.avgMonthlyCostPerUser * totalTierUsers;

  // Processor fees: percentage of revenue + flat fee per transaction
  // For monthly users, we count monthly transactions
  // For yearly users, we count yearly transactions / 12 (monthly equivalent)
  // Free tiers don't incur processor fees or flat fees
  const estimatedProcessorFees = tier.isFree
    ? 0
    : (tierMonthlyRevenue * (processorFeePercent / 100) +
        processorFlatFeePerTxn * (tier.monthlyUsers + tier.yearlyUsers / 12));

  const tierMonthlyCost = tierMonthlyUserCosts + estimatedProcessorFees;
  const tierMonthlyProfit = tierMonthlyRevenue - tierMonthlyCost;

  // Profit per user (avoid division by zero)
  const profitPerUser =
    totalTierUsers > 0 ? tierMonthlyProfit / totalTierUsers : 0;

  return {
    monthlyRevenueFromMonthlyUsers,
    monthlyRevenueFromYearlyUsers,
    tierMonthlyRevenue,
    totalTierUsers,
    tierMonthlyUserCosts,
    estimatedProcessorFees,
    tierMonthlyCost,
    tierMonthlyProfit,
    profitPerUser,
  };
}

/**
 * Calculate global metrics across all active tiers
 */
export function calculateGlobalMetrics(
  tiers: Tier[],
  globalSettings: GlobalSettings
): GlobalCalculationResult {
  const activeTiers = tiers.filter((tier) => tier.active);

  // Calculate per-tier metrics for active tiers (used for all metrics including avg profit per user)
  const tierMetrics = activeTiers.map((tier) =>
    calculateTierMetrics(
      tier,
      globalSettings.processorFeePercent,
      globalSettings.processorFlatFeePerTxn
    )
  );

  // Aggregate metrics
  const totalMonthlyRevenue = tierMetrics.reduce(
    (sum, metrics) => sum + metrics.tierMonthlyRevenue,
    0
  );

  const totalMonthlyUserCosts = tierMetrics.reduce(
    (sum, metrics) => sum + metrics.tierMonthlyUserCosts,
    0
  );

  const totalProcessorFees = tierMetrics.reduce(
    (sum, metrics) => sum + metrics.estimatedProcessorFees,
    0
  );

  const totalFixedMonthlyCosts = globalSettings.fixedMonthlyCosts.reduce(
    (sum, cost) => sum + cost.amount,
    0
  );

  const totalMonthlyCost =
    totalMonthlyUserCosts + totalProcessorFees + totalFixedMonthlyCosts;

  const totalMonthlyProfit = totalMonthlyRevenue - totalMonthlyCost;

  const totalUsers = tierMetrics.reduce(
    (sum, metrics) => sum + metrics.totalTierUsers,
    0
  );

  // Average metrics (avoid division by zero)
  const avgRevenuePerUser =
    totalUsers > 0 ? totalMonthlyRevenue / totalUsers : 0;
  
  // Average profit per user excludes fixed costs (which aren't per-user)
  // It's the profit from revenue minus per-user costs and processor fees
  // This calculation only looks at ACTIVE pricing tiers
  const profitBeforeFixedCosts = totalMonthlyRevenue - totalMonthlyUserCosts - totalProcessorFees;
  const avgProfitPerUser = totalUsers > 0 ? profitBeforeFixedCosts / totalUsers : 0;

  // Annual projections
  const estimatedAnnualRevenue = totalMonthlyRevenue * 12;
  const estimatedAnnualProfit = totalMonthlyProfit * 12;

  return {
    totalMonthlyRevenue,
    totalMonthlyUserCosts,
    totalProcessorFees,
    totalFixedMonthlyCosts,
    totalMonthlyCost,
    totalMonthlyProfit,
    totalUsers,
    avgRevenuePerUser,
    avgProfitPerUser,
    estimatedAnnualRevenue,
    estimatedAnnualProfit,
  };
}

/**
 * Calculate metrics for a single tier (wrapper for convenience)
 */
export function getTierMetrics(
  tier: Tier,
  globalSettings: GlobalSettings
): TierCalculationResult {
  return calculateTierMetrics(
    tier,
    globalSettings.processorFeePercent,
    globalSettings.processorFlatFeePerTxn
  );
}

