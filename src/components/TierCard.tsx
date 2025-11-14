import { useState, useEffect, useRef } from 'react';
import type { Tier, GlobalSettings } from '../utils/types';
import { getTierMetrics } from '../utils/calculations';

interface TierCardProps {
  tier: Tier;
  globalSettings: GlobalSettings;
  onUpdate: (tier: Tier) => void;
  onRemove: (id: string) => void;
}

/**
 * Format currency
 */
function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format number
 */
function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Sync slider and number input helper
 */
function useSyncedSlider(
  value: number,
  onChange: (value: number) => void,
  min: number = 0,
  max: number = 100000000
) {
  const [sliderValue, setSliderValue] = useState(value);
  const [inputValue, setInputValue] = useState(value.toString());

  useEffect(() => {
    setSliderValue(value);
    setInputValue(value.toString());
  }, [value]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Math.max(min, Math.min(max, parseFloat(e.target.value) || 0));
    setSliderValue(newValue);
    setInputValue(newValue.toString());
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;
    setInputValue(inputVal);
    const numValue = parseFloat(inputVal);
    if (!isNaN(numValue)) {
      const clamped = Math.max(min, Math.min(max, numValue));
      setSliderValue(clamped);
      onChange(clamped);
    }
  };

  const handleInputBlur = () => {
    const numValue = parseFloat(inputValue);
    if (isNaN(numValue)) {
      setInputValue(value.toString());
      setSliderValue(value);
    } else {
      const clamped = Math.max(min, Math.min(max, numValue));
      setInputValue(clamped.toString());
      setSliderValue(clamped);
      onChange(clamped);
    }
  };

  return {
    sliderValue,
    inputValue,
    handleSliderChange,
    handleInputChange,
    handleInputBlur,
    min,
    max,
  };
}

export function TierCard({
  tier,
  globalSettings,
  onUpdate,
  onRemove,
}: TierCardProps) {
  // Keep a ref to the latest tier to avoid stale closures
  const tierRef = useRef(tier);
  tierRef.current = tier;

  const metrics = getTierMetrics(tier, globalSettings);

  // Use tier's goal users as the max for sliders
  const maxUsers = tier.goalUsers || 10000;
  const totalCurrentUsers = tier.monthlyUsers + tier.yearlyUsers;
  const goalReached = totalCurrentUsers >= maxUsers;

  const monthlyUsersSync = useSyncedSlider(
    tier.monthlyUsers,
    (value) => {
      onUpdate({ ...tierRef.current, monthlyUsers: value });
    },
    0,
    maxUsers
  );

  const yearlyUsersSync = useSyncedSlider(
    tier.yearlyUsers,
    (value) => {
      onUpdate({ ...tierRef.current, yearlyUsers: value });
    },
    0,
    maxUsers
  );

  const cardClassName = tier.active
    ? 'bg-panel border border-border rounded-xl p-5 shadow-lg'
    : 'bg-panel border border-border rounded-xl p-5 shadow-lg opacity-60';

  return (
    <div className={cardClassName}>
      <div className="flex items-center justify-between mb-4 gap-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <input
            type="text"
            value={tier.name}
            onChange={(e) => onUpdate({ ...tier, name: e.target.value })}
            className="bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2 font-semibold text-base flex-1 min-w-0"
            placeholder="Tier Name"
          />
          <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={tier.active}
              onChange={(e) =>
                onUpdate({ ...tier, active: e.target.checked })
              }
              className="w-4 h-4 shrink-0"
            />
            <span className="text-xs text-muted whitespace-nowrap">Active</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={tier.isFree}
              onChange={(e) =>
                onUpdate({ ...tier, isFree: e.target.checked })
              }
              className="w-4 h-4 shrink-0"
            />
            <span className="text-xs text-muted whitespace-nowrap" title="Free tier (no processor fees)">
              Free Tier
            </span>
          </label>
        </div>
        <button
          onClick={() => onRemove(tier.id)}
          className="px-2 py-1 text-xs bg-bad/20 hover:bg-bad/30 text-bad rounded-lg transition-colors shrink-0 whitespace-nowrap"
          title="Remove tier"
        >
          ×
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-xs text-muted mb-1">
            Monthly Price
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tier.monthlyPrice}
            onChange={(e) =>
              onUpdate({
                ...tier,
                monthlyPrice: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">
            Yearly Price
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tier.yearlyPrice}
            onChange={(e) =>
              onUpdate({
                ...tier,
                yearlyPrice: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">
            Avg Monthly Cost/User
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tier.avgMonthlyCostPerUser}
            onChange={(e) =>
              onUpdate({
                ...tier,
                avgMonthlyCostPerUser: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs text-muted mb-1">
          Goal Users
          {goalReached && (
            <span className="ml-2 text-ok text-xs font-semibold">✓ Goal Reached!</span>
          )}
        </label>
        <input
          type="number"
          min="0"
          max="100000000"
          step="1"
          value={tier.goalUsers}
          onChange={(e) => {
            const newGoal = Math.max(0, Math.min(100000000, parseInt(e.target.value) || 0));
            onUpdate({
              ...tier,
              goalUsers: newGoal,
            });
          }}
          className={`w-full bg-charcoal-dark text-ink border rounded-lg px-3 py-2 ${
            goalReached ? 'border-ok' : 'border-border'
          }`}
          placeholder="Set your user goal"
        />
        <div className="text-xs text-muted mt-1">
          Current: {formatNumber(totalCurrentUsers)} / Goal: {formatNumber(maxUsers)} (
          {maxUsers > 0 ? Math.round((totalCurrentUsers / maxUsers) * 100) : 0}%)
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-muted">Monthly Users</label>
            <span className="text-xs text-muted">
              {formatNumber(monthlyUsersSync.sliderValue)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={monthlyUsersSync.min}
              max={monthlyUsersSync.max}
              value={monthlyUsersSync.sliderValue}
              onChange={monthlyUsersSync.handleSliderChange}
              className="flex-1"
            />
            <input
              type="number"
              min={monthlyUsersSync.min}
              max={monthlyUsersSync.max}
              value={monthlyUsersSync.inputValue}
              onChange={monthlyUsersSync.handleInputChange}
              onBlur={monthlyUsersSync.handleInputBlur}
              className="w-24 bg-charcoal-dark text-ink border border-border rounded-lg px-2 py-1 text-sm"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-muted">Yearly Users</label>
            <span className="text-xs text-muted">
              {formatNumber(yearlyUsersSync.sliderValue)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={yearlyUsersSync.min}
              max={yearlyUsersSync.max}
              value={yearlyUsersSync.sliderValue}
              onChange={yearlyUsersSync.handleSliderChange}
              className="flex-1"
            />
            <input
              type="number"
              min={yearlyUsersSync.min}
              max={yearlyUsersSync.max}
              value={yearlyUsersSync.inputValue}
              onChange={yearlyUsersSync.handleInputChange}
              onBlur={yearlyUsersSync.handleInputBlur}
              className="w-24 bg-charcoal-dark text-ink border border-border rounded-lg px-2 py-1 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Inline Summary */}
      <div className="bg-charcoal-dark border border-border rounded-lg p-3 mt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <div className="text-xs text-muted mb-0.5">Revenue</div>
            <div className="font-semibold text-ok">
              {formatCurrency(metrics.tierMonthlyRevenue, globalSettings.currency)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-0.5">Cost</div>
            <div className="font-semibold text-warn">
              {formatCurrency(metrics.tierMonthlyCost, globalSettings.currency)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-0.5">Profit</div>
            <div
              className={`font-semibold ${
                metrics.tierMonthlyProfit >= 0 ? 'text-ok' : 'text-bad'
              }`}
            >
              {formatCurrency(
                metrics.tierMonthlyProfit,
                globalSettings.currency
              )}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-0.5">Profit/User</div>
            <div
              className={`font-semibold ${
                metrics.profitPerUser >= 0 ? 'text-muted' : 'text-bad'
              }`}
            >
              {formatCurrency(metrics.profitPerUser, globalSettings.currency)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

