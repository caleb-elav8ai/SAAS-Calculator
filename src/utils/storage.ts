/**
 * LocalStorage utilities for persisting app state
 */

import type { AppState, Tier, GlobalSettings, FixedCost } from './types';

const STORAGE_KEY = 'elevate-saas-revenue-planner-state';

/**
 * Generate a unique ID for tiers and fixed costs
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create default tier data
 */
function createDefaultTiers(): Tier[] {
  return [
    {
      id: generateId(),
      name: 'Freemium',
      monthlyPrice: 0,
      yearlyPrice: 0,
      avgMonthlyCostPerUser: 0.1,
      monthlyUsers: 1000,
      yearlyUsers: 0,
      active: true,
      isFree: true, // Freemium tier doesn't pay processor fees
      goalUsers: 10000,
    },
    {
      id: generateId(),
      name: 'Standard',
      monthlyPrice: 29,
      yearlyPrice: 290,
      avgMonthlyCostPerUser: 2.0,
      monthlyUsers: 500,
      yearlyUsers: 200,
      active: true,
      isFree: false,
      goalUsers: 5000,
    },
    {
      id: generateId(),
      name: 'Premium',
      monthlyPrice: 99,
      yearlyPrice: 990,
      avgMonthlyCostPerUser: 5.0,
      monthlyUsers: 100,
      yearlyUsers: 150,
      active: true,
      isFree: false,
      goalUsers: 2000,
    },
  ];
}

/**
 * Create default global settings
 */
function createDefaultGlobalSettings(): GlobalSettings {
  return {
    currency: 'USD',
    processorFeePercent: 2.9,
    processorFlatFeePerTxn: 0.3,
    fixedMonthlyCosts: [],
  };
}

/**
 * Create default app state
 */
export function createDefaultState(): AppState {
  return {
    tiers: createDefaultTiers(),
    globalSettings: createDefaultGlobalSettings(),
  };
}

/**
 * Load app state from localStorage
 */
export function loadFromLocalStorage(): AppState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as AppState;
      // Validate structure and merge with defaults if needed
      // Migrate existing tiers to include isFree and goalUsers fields if missing
      const migratedTiers = (parsed.tiers || []).map((tier: Tier) => ({
        ...tier,
        isFree: tier.isFree !== undefined ? tier.isFree : false, // Default to false for existing tiers
        goalUsers: tier.goalUsers !== undefined ? tier.goalUsers : 10000, // Default to 10,000 for existing tiers
      }));
      return {
        tiers: migratedTiers.length > 0 ? migratedTiers : createDefaultTiers(),
        globalSettings: {
          ...createDefaultGlobalSettings(),
          ...parsed.globalSettings,
          fixedMonthlyCosts: parsed.globalSettings?.fixedMonthlyCosts || [],
        },
      };
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
  return createDefaultState();
}

/**
 * Save app state to localStorage
 */
export function saveToLocalStorage(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

/**
 * Create a new tier with default values
 */
export function createNewTier(name: string = 'New Tier'): Tier {
  return {
    id: generateId(),
    name,
    monthlyPrice: 29,
    yearlyPrice: 290,
    avgMonthlyCostPerUser: 2.0,
    monthlyUsers: 0,
    yearlyUsers: 0,
    active: true,
    isFree: false,
    goalUsers: 10000,
  };
}

/**
 * Create a new fixed cost with default values
 */
export function createNewFixedCost(label: string = 'New Cost'): FixedCost {
  return {
    id: generateId(),
    label,
    amount: 0,
  };
}

