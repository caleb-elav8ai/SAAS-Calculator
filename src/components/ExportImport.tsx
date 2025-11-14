import { useRef } from 'react';
import type { AppState, GlobalCalculationResult } from '../utils/types';
import { exportToJSON, importFromJSON, exportToPDF } from '../utils/export';

interface ExportImportProps {
  state: AppState;
  globalMetrics: GlobalCalculationResult;
}

export function ExportImport({ state, globalMetrics }: ExportImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    exportToJSON(state);
  };

  const handleExportPDF = async () => {
    try {
      await exportToPDF(state, globalMetrics);
    } catch (error) {
      alert('Error generating PDF. Please try again.');
      console.error(error);
    }
  };

  const handleImportJSON = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      alert('Please select a JSON file to import.');
      return;
    }

    try {
      const importedState = await importFromJSON(file);
      // Emit an event or use callback to update parent state
      const event = new CustomEvent('importState', { detail: importedState });
      window.dispatchEvent(event);
      alert('Successfully imported configuration!');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      alert(`Error importing file: ${error instanceof Error ? error.message : 'Invalid file format'}`);
      console.error(error);
    }
  };

  return (
    <div className="bg-panel border border-border rounded-xl p-5 shadow-lg mb-6">
      <h3 className="text-lg font-semibold mb-4 text-ink">Export & Import</h3>
      
      <div className="flex flex-wrap gap-3 items-end">
        <button
          onClick={handleExportPDF}
          className="px-4 py-2 bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium"
        >
          📄 Export to PDF
        </button>
        
        <button
          onClick={handleExportJSON}
          className="px-4 py-2 bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium"
        >
          💾 Export to JSON
        </button>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            id="import-file-input"
            onChange={handleImportJSON}
          />
          <label
            htmlFor="import-file-input"
            className="px-4 py-2 bg-accent hover:bg-accent-light text-charcoal-dark rounded-lg transition-colors font-medium cursor-pointer"
          >
            📥 Import from JSON
          </label>
        </div>
      </div>

      <p className="text-xs text-muted mt-3">
        Export your revenue planner configuration as PDF (for presentations) or JSON (for backup/restore).
      </p>
    </div>
  );
}

