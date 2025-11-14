# Code Audit - Potentially Unused/Extra Content

This document lists code that may not be in use. Review before deletion.

## 1. Unused Dependencies (package.json)

### html2pdf.js
- **Location**: `package.json` line 14
- **Status**: No longer used (replaced with direct html2canvas + jsPDF)
- **Current Version**: ^0.10.2
- **Action**: Can be removed from dependencies
- **Restore**: `npm install html2pdf.js@^0.10.2`

---

## 2. Unused Type Declarations

### html2pdf.js module declaration
- **Location**: `src/vite-env.d.ts` lines 3-20
- **Status**: Type definitions for html2pdf.js (no longer used)
- **Action**: Can be removed
- **Restore**: Copy entire `declare module 'html2pdf.js' { ... }` block back

---

## 3. Unused Vite Configuration

### html2pdf.js in optimizeDeps
- **Location**: `vite.config.ts` line 13
- **Status**: `include: ['html2pdf.js']` in optimizeDeps
- **Action**: Can be removed (or remove entire optimizeDeps section if only html2pdf.js)
- **Restore**: Add `optimizeDeps: { include: ['html2pdf.js'] }` back

---

## 4. Duplicate Utility Functions

### formatCurrency function
Found in multiple files with slightly different implementations:

1. **src/utils/export.ts** (lines 11-18)
   - Uses: 2 decimal places
   - Used in: PDF export
   - **Status**: ACTIVE - needed for PDF export

2. **src/components/TierCard.tsx** (lines 15-22)
   - Uses: 2 decimal places  
   - Used in: Tier card display
   - **Status**: ACTIVE - component-local utility

3. **src/components/GlobalCosts.tsx** (lines 12-19)
   - Uses: 0 decimal places
   - Used in: Global costs display
   - **Status**: ACTIVE - component-local utility with different formatting

4. **src/components/SummaryBar.tsx** (lines 11-18)
   - Uses: 0 decimal places
   - Used in: Summary dashboard
   - **Status**: ACTIVE - component-local utility with different formatting

**Action**: These are intentionally different (0 vs 2 decimals) - KEEP ALL

### formatNumber function
Found in multiple files:

1. **src/utils/export.ts** (lines 23-28)
   - Used in: PDF export
   - **Status**: ACTIVE

2. **src/components/TierCard.tsx** (lines 27-32)
   - Used in: Tier card display
   - **Status**: ACTIVE - component-local utility

3. **src/components/SummaryBar.tsx** (lines 23-28)
   - Used in: Summary dashboard
   - **Status**: ACTIVE - component-local utility

**Action**: These are identical but component-local - Could potentially be shared but low priority - KEEP

---

## 5. Helper Functions

### getTierMetrics function
- **Location**: `src/utils/calculations.ts` lines 143-152
- **Status**: WRAPPER FUNCTION - used as convenience wrapper for `calculateTierMetrics`
- **Used in**: 
  - `src/components/TierCard.tsx` (line 103)
  - `src/utils/export.ts` (line 117)
- **Action**: KEEP - actively used

---

## 6. Unused React Imports

### TierCard.tsx
- **Location**: Line 1
- **Imports**: `useState, useEffect, useRef`
- **Status**: All are used (useState/useEffect in useSyncedSlider, useRef for tierRef)
- **Action**: KEEP

---

## Summary of Actions

### Safe to Remove:
1. ✅ `html2pdf.js` dependency from package.json
2. ✅ html2pdf.js type declarations from vite-env.d.ts
3. ✅ html2pdf.js from vite.config.ts optimizeDeps

### Keep (Active/Needed):
- ❌ All formatCurrency/formatNumber functions (different formatting needs)
- ❌ getTierMetrics wrapper function (actively used)
- ❌ All React imports (all in use)

---

## Notes

- The duplicate formatCurrency/formatNumber functions serve different purposes (0 vs 2 decimal places)
- If you want to consolidate these later, create a shared utility file but maintain format options
- The getTierMetrics wrapper provides a cleaner API for components

