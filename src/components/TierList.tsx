import type { Tier, GlobalSettings } from '../utils/types';
import { TierCard } from './TierCard';
import { createNewTier } from '../utils/storage';

interface TierListProps {
  tiers: Tier[];
  globalSettings: GlobalSettings;
  onUpdateTier: (tier: Tier) => void;
  onRemoveTier: (id: string) => void;
  onAddTier: (tier: Tier) => void;
}

export function TierList({
  tiers,
  globalSettings,
  onUpdateTier,
  onRemoveTier,
  onAddTier,
}: TierListProps) {
  const handleAddTier = () => {
    const newTier = createNewTier(`Tier ${tiers.length + 1}`);
    onAddTier(newTier);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-ink">Pricing Tiers</h2>
        <button
          onClick={handleAddTier}
          className="px-4 py-2 bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium"
        >
          + Add Tier
        </button>
      </div>

      {tiers.length === 0 ? (
        <div className="bg-panel border border-border rounded-xl p-8 text-center">
          <p className="text-muted mb-4">No tiers added yet</p>
          <button
            onClick={handleAddTier}
            className="px-4 py-2 bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium"
          >
            Add Your First Tier
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          {tiers.map((tier) => (
            <TierCard
              key={tier.id}
              tier={tier}
              globalSettings={globalSettings}
              onUpdate={onUpdateTier}
              onRemove={onRemoveTier}
            />
          ))}
        </div>
      )}
    </div>
  );
}

