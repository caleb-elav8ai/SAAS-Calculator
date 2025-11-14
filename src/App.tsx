import { useState, useEffect } from 'react';
import type { AppState, Tier, GlobalSettings } from './utils/types';
import { loadFromLocalStorage, saveToLocalStorage } from './utils/storage';
import { calculateGlobalMetrics } from './utils/calculations';
import { SummaryBar } from './components/SummaryBar';
import { TierList } from './components/TierList';
import { GlobalCosts } from './components/GlobalCosts';
import { ExportImport } from './components/ExportImport';

function App() {
  const [state, setState] = useState<AppState>(loadFromLocalStorage());

  // Save to localStorage whenever state changes
  useEffect(() => {
    saveToLocalStorage(state);
  }, [state]);

  // Calculate global metrics
  const globalMetrics = calculateGlobalMetrics(
    state.tiers,
    state.globalSettings
  );

  // Tier management handlers
  const handleUpdateTier = (updatedTier: Tier) => {
    setState((prevState) => ({
      ...prevState,
      tiers: prevState.tiers.map((tier) =>
        tier.id === updatedTier.id ? updatedTier : tier
      ),
    }));
  };

  const handleRemoveTier = (id: string) => {
    setState({
      ...state,
      tiers: state.tiers.filter((tier) => tier.id !== id),
    });
  };

  const handleAddTier = (newTier: Tier) => {
    setState({
      ...state,
      tiers: [...state.tiers, newTier],
    });
  };

  // Global settings handlers
  const handleUpdateGlobalSettings = (updatedSettings: GlobalSettings) => {
    setState({
      ...state,
      globalSettings: updatedSettings,
    });
  };

  // Import handler - listen for import events
  useEffect(() => {
    const handleImport = (e: Event) => {
      const customEvent = e as CustomEvent<AppState>;
      if (customEvent.detail) {
        setState(customEvent.detail);
      }
    };

    window.addEventListener('importState', handleImport);
    return () => window.removeEventListener('importState', handleImport);
  }, []);

  return (
    <div className="min-h-screen p-6 relative">
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-8 flex items-center gap-6 pb-6 border-b border-border">
          <img 
            src="/elav8t-gbg.png" 
            alt="Elevate Logo" 
            className="h-12 w-auto"
          />
          <div className="h-12 w-px bg-border"></div>
          <div>
            <h1 className="text-3xl font-bold text-ink mb-1">
              Elevate SaaS Revenue Planner
            </h1>
            <p className="text-muted text-sm">
              Model and understand revenue, cost, and net profit across multiple
              SaaS pricing tiers
            </p>
          </div>
        </header>

        <SummaryBar
          globalMetrics={globalMetrics}
          currency={state.globalSettings.currency}
        />

        <TierList
          tiers={state.tiers}
          globalSettings={state.globalSettings}
          onUpdateTier={handleUpdateTier}
          onRemoveTier={handleRemoveTier}
          onAddTier={handleAddTier}
        />

        <GlobalCosts
          globalSettings={state.globalSettings}
          onUpdate={handleUpdateGlobalSettings}
        />

        <ExportImport state={state} globalMetrics={globalMetrics} />
      </div>
    </div>
  );
}

export default App;

