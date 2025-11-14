/**
 * Type definitions for the SaaS Revenue Planner application
 */

export interface FixedCost {
  id: string;
  label: string;
  amount: number;
}

export interface Tier {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  avgMonthlyCostPerUser: number;
  monthlyUsers: number;
  yearlyUsers: number;
  active: boolean;
  isFree: boolean; // If true, processor fees and flat fees don't apply
  goalUsers: number; // Maximum goal users for this tier
}

export interface GlobalSettings {
  currency: string;
  processorFeePercent: number;
  processorFlatFeePerTxn: number;
  fixedMonthlyCosts: FixedCost[];
}

export interface TierCalculationResult {
  monthlyRevenueFromMonthlyUsers: number;
  monthlyRevenueFromYearlyUsers: number;
  tierMonthlyRevenue: number;
  totalTierUsers: number;
  tierMonthlyUserCosts: number;
  estimatedProcessorFees: number;
  tierMonthlyCost: number;
  tierMonthlyProfit: number;
  profitPerUser: number;
}

export interface GlobalCalculationResult {
  totalMonthlyRevenue: number;
  totalMonthlyUserCosts: number;
  totalProcessorFees: number;
  totalFixedMonthlyCosts: number;
  totalMonthlyCost: number;
  totalMonthlyProfit: number;
  totalUsers: number;
  avgRevenuePerUser: number;
  avgProfitPerUser: number;
  estimatedAnnualRevenue: number;
  estimatedAnnualProfit: number;
}

export interface AppState {
  tiers: Tier[];
  globalSettings: GlobalSettings;
}

