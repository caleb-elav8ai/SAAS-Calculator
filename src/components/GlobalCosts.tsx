import type { GlobalSettings, FixedCost } from '../utils/types';
import { createNewFixedCost } from '../utils/storage';

interface GlobalCostsProps {
  globalSettings: GlobalSettings;
  onUpdate: (settings: GlobalSettings) => void;
}

/**
 * Format currency
 */
function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function GlobalCosts({
  globalSettings,
  onUpdate,
}: GlobalCostsProps) {
  const totalFixedCosts = globalSettings.fixedMonthlyCosts.reduce(
    (sum, cost) => sum + cost.amount,
    0
  );

  const handleAddFixedCost = () => {
    const newCost = createNewFixedCost('New Cost');
    onUpdate({
      ...globalSettings,
      fixedMonthlyCosts: [...globalSettings.fixedMonthlyCosts, newCost],
    });
  };

  const handleRemoveFixedCost = (id: string) => {
    onUpdate({
      ...globalSettings,
      fixedMonthlyCosts: globalSettings.fixedMonthlyCosts.filter(
        (cost) => cost.id !== id
      ),
    });
  };

  const handleUpdateFixedCost = (updatedCost: FixedCost) => {
    onUpdate({
      ...globalSettings,
      fixedMonthlyCosts: globalSettings.fixedMonthlyCosts.map((cost) =>
        cost.id === updatedCost.id ? updatedCost : cost
      ),
    });
  };

  return (
    <div className="bg-panel border border-border rounded-xl p-5 shadow-lg">
      <h3 className="text-lg font-semibold mb-4 text-ink">
        Global Cost Settings
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs text-muted mb-1">
            Processor Fee Percent
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={globalSettings.processorFeePercent}
            onChange={(e) =>
              onUpdate({
                ...globalSettings,
                processorFeePercent: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">
            Processor Flat Fee Per Transaction
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={globalSettings.processorFlatFeePerTxn}
            onChange={(e) =>
              onUpdate({
                ...globalSettings,
                processorFlatFeePerTxn: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full bg-charcoal-dark text-ink border border-border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-ink">Fixed Monthly Costs</h4>
          <button
            onClick={handleAddFixedCost}
            className="px-3 py-1.5 text-xs bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium"
          >
            + Add Cost
          </button>
        </div>

        {globalSettings.fixedMonthlyCosts.length === 0 ? (
          <div className="text-sm text-muted py-4 text-center">
            No fixed costs added yet
          </div>
        ) : (
          <div className="space-y-2">
            {globalSettings.fixedMonthlyCosts.map((cost) => (
              <div
                key={cost.id}
                className="flex items-center gap-2 bg-charcoal-dark border border-border rounded-lg p-3"
              >
                <input
                  type="text"
                  value={cost.label}
                  onChange={(e) =>
                    handleUpdateFixedCost({ ...cost, label: e.target.value })
                  }
                  placeholder="Cost label"
                  className="flex-1 bg-panel text-ink border border-border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cost.amount}
                  onChange={(e) =>
                    handleUpdateFixedCost({
                      ...cost,
                      amount: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="Amount"
                  className="w-32 bg-panel text-ink border border-border rounded-lg px-3 py-2 text-sm"
                />
                <button
                  onClick={() => handleRemoveFixedCost(cost.id)}
                  className="px-2 py-1 text-xs bg-bad/20 hover:bg-bad/30 text-bad rounded transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-charcoal-dark border border-border rounded-lg p-3 mt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Total Fixed Monthly Costs</span>
          <span className="text-lg font-semibold text-ink">
            {formatCurrency(totalFixedCosts, globalSettings.currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

