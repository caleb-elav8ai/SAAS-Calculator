/**
 * Export utilities for PDF and JSON
 */

import type { AppState, GlobalCalculationResult } from './types';
import { getTierMetrics } from './calculations';

/**
 * Format currency for export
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
 * Format number with commas
 */
function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Export app state to JSON file
 */
export function exportToJSON(state: AppState): void {
  const dataStr = JSON.stringify(state, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `elevate-revenue-planner-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Migrate old tier data to include missing fields
 */
function migrateTier(tier: any): any {
  return {
    ...tier,
    isFree: tier.isFree !== undefined ? tier.isFree : false,
    goalUsers: tier.goalUsers !== undefined ? tier.goalUsers : 10000,
    active: tier.active !== undefined ? tier.active : true,
  };
}

/**
 * Migrate old global settings to include missing fields
 */
function migrateGlobalSettings(settings: any): any {
  return {
    ...settings,
    currency: settings.currency || 'USD',
    processorFeePercent: settings.processorFeePercent ?? 2.9,
    processorFlatFeePerTxn: settings.processorFlatFeePerTxn ?? 0.3,
    fixedMonthlyCosts: settings.fixedMonthlyCosts || [],
  };
}

/**
 * Import app state from JSON file
 */
export function importFromJSON(file: File): Promise<AppState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content) as AppState;
        // Validate the structure
        if (parsed.tiers && parsed.globalSettings) {
          // Migrate tiers to include any missing fields
          const migratedTiers = parsed.tiers.map(migrateTier);
          const migratedSettings = migrateGlobalSettings(parsed.globalSettings);
          
          resolve({
            tiers: migratedTiers,
            globalSettings: migratedSettings,
          });
        } else {
          reject(new Error('Invalid file format: missing tiers or globalSettings'));
        }
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Error reading file'));
    reader.readAsText(file);
  });
}

/**
 * Create PDF export content
 */
function createPDFContent(state: AppState, globalMetrics: GlobalCalculationResult): string {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeTiers = state.tiers.filter((t) => t.active);
  
  // Create tier table rows with metrics
  const tierRows = activeTiers.map((tier) => {
    const tierMetrics = getTierMetrics(tier, state.globalSettings);
    return `
      <tr style="border-bottom: 1px solid #404040;">
        <td style="padding: 8px;">${tier.name}${tier.isFree ? ' (Free)' : ''}</td>
        <td style="padding: 8px; text-align: right;">${formatCurrency(tier.monthlyPrice, state.globalSettings.currency)}</td>
        <td style="padding: 8px; text-align: right;">${formatCurrency(tier.yearlyPrice, state.globalSettings.currency)}</td>
        <td style="padding: 8px; text-align: right;">${formatNumber(tier.monthlyUsers)}</td>
        <td style="padding: 8px; text-align: right;">${formatNumber(tier.yearlyUsers)}</td>
        <td style="padding: 8px; text-align: right;">${formatNumber(tierMetrics.totalTierUsers)}</td>
        <td style="padding: 8px; text-align: right; color: #10b981;">${formatCurrency(tierMetrics.tierMonthlyRevenue, state.globalSettings.currency)}</td>
        <td style="padding: 8px; text-align: right; color: #f97316;">${formatCurrency(tierMetrics.tierMonthlyCost, state.globalSettings.currency)}</td>
        <td style="padding: 8px; text-align: right; color: ${tierMetrics.tierMonthlyProfit >= 0 ? '#10b981' : '#E63946'};">${formatCurrency(tierMetrics.tierMonthlyProfit, state.globalSettings.currency)}</td>
      </tr>
    `;
  }).join('');

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; background: #1a1a1a; color: #f5f5f5; max-width: 1000px; margin: 0 auto;">
      <!-- Header -->
      <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #2EC4B6;">
        <img src="/elav8t-gbg.png" alt="Elevate Logo" style="height: 60px; width: auto;" />
        <div>
          <h1 style="margin: 0; font-size: 32px; color: #f5f5f5; font-weight: bold;">Elevate SaaS Revenue Planner</h1>
          <p style="margin: 5px 0 0 0; color: #b0b0b0; font-size: 14px;">Revenue Report - ${date}</p>
        </div>
      </div>

      <!-- Summary Metrics -->
      <div style="background: #2a2a2a; border-radius: 12px; padding: 30px; margin-bottom: 30px; border: 1px solid #404040;">
        <h2 style="margin: 0 0 20px 0; font-size: 24px; color: #f5f5f5;">Summary Dashboard</h2>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px;">
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Total Monthly Revenue</div>
            <div style="font-size: 24px; font-weight: bold; color: #10b981;">${formatCurrency(globalMetrics.totalMonthlyRevenue, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Total Monthly Cost</div>
            <div style="font-size: 24px; font-weight: bold; color: #f97316;">${formatCurrency(globalMetrics.totalMonthlyCost, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Total Monthly Profit</div>
            <div style="font-size: 24px; font-weight: bold; color: ${globalMetrics.totalMonthlyProfit >= 0 ? '#10b981' : '#E63946'};">${formatCurrency(globalMetrics.totalMonthlyProfit, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Total Users</div>
            <div style="font-size: 24px; font-weight: bold; color: #f5f5f5;">${formatNumber(globalMetrics.totalUsers)}</div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-top: 20px;">
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Avg Revenue Per User</div>
            <div style="font-size: 20px; font-weight: bold; color: #b0b0b0;">${formatCurrency(globalMetrics.avgRevenuePerUser, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Avg Profit Per User</div>
            <div style="font-size: 20px; font-weight: bold; color: ${globalMetrics.avgProfitPerUser >= 0 ? '#b0b0b0' : '#E63946'};">${formatCurrency(globalMetrics.avgProfitPerUser, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Annual Revenue</div>
            <div style="font-size: 20px; font-weight: bold; color: #10b981;">${formatCurrency(globalMetrics.estimatedAnnualRevenue, state.globalSettings.currency)}</div>
          </div>
          <div style="background: #0f0f0f; padding: 15px; border-radius: 8px; border: 1px solid #404040;">
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px; text-transform: uppercase;">Annual Profit</div>
            <div style="font-size: 20px; font-weight: bold; color: ${globalMetrics.estimatedAnnualProfit >= 0 ? '#10b981' : '#E63946'};">${formatCurrency(globalMetrics.estimatedAnnualProfit, state.globalSettings.currency)}</div>
          </div>
        </div>
      </div>

      <!-- Pricing Tiers -->
      <div style="background: #2a2a2a; border-radius: 12px; padding: 30px; margin-bottom: 30px; border: 1px solid #404040;">
        <h2 style="margin: 0 0 20px 0; font-size: 24px; color: #f5f5f5;">Pricing Tiers</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid #404040;">
              <th style="padding: 12px; text-align: left; color: #b0b0b0; font-weight: 600;">Tier Name</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Monthly Price</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Yearly Price</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Monthly Users</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Yearly Users</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Total Users</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Revenue</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Cost</th>
              <th style="padding: 12px; text-align: right; color: #b0b0b0; font-weight: 600;">Profit</th>
            </tr>
          </thead>
          <tbody>
            ${tierRows}
          </tbody>
        </table>
      </div>

      <!-- Global Settings -->
      <div style="background: #2a2a2a; border-radius: 12px; padding: 30px; border: 1px solid #404040;">
        <h2 style="margin: 0 0 20px 0; font-size: 24px; color: #f5f5f5;">Global Cost Settings</h2>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 20px;">
          <div>
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px;">Processor Fee Percent</div>
            <div style="font-size: 18px; color: #f5f5f5;">${state.globalSettings.processorFeePercent}%</div>
          </div>
          <div>
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 5px;">Processor Flat Fee</div>
            <div style="font-size: 18px; color: #f5f5f5;">${formatCurrency(state.globalSettings.processorFlatFeePerTxn, state.globalSettings.currency)}</div>
          </div>
        </div>
        ${state.globalSettings.fixedMonthlyCosts.length > 0 ? `
          <div>
            <div style="font-size: 12px; color: #b0b0b0; margin-bottom: 10px; text-transform: uppercase;">Fixed Monthly Costs</div>
            <div style="background: #0f0f0f; border-radius: 8px; padding: 15px;">
              ${state.globalSettings.fixedMonthlyCosts.map(cost => `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #404040;">
                  <span style="color: #f5f5f5;">${cost.label}</span>
                  <span style="color: #f97316; font-weight: bold;">${formatCurrency(cost.amount, state.globalSettings.currency)}</span>
                </div>
              `).join('')}
              <div style="display: flex; justify-content: space-between; padding: 8px 0; margin-top: 8px; border-top: 2px solid #404040; font-weight: bold;">
                <span style="color: #f5f5f5;">Total Fixed Costs</span>
                <span style="color: #f97316;">${formatCurrency(state.globalSettings.fixedMonthlyCosts.reduce((sum, c) => sum + c.amount, 0), state.globalSettings.currency)}</span>
              </div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Footer -->
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #404040; text-align: center; color: #b0b0b0; font-size: 12px;">
        Generated by Elevate SaaS Revenue Planner on ${date}
      </div>
    </div>
  `;
}

/**
 * Export current state to PDF using html2canvas and jsPDF directly
 */
export async function exportToPDF(state: AppState, globalMetrics: GlobalCalculationResult): Promise<void> {
  const content = createPDFContent(state, globalMetrics);
  
  // Dynamically import html2canvas and jsPDF
  const [html2canvasModule, jsPDFModule] = await Promise.all([
    import('html2canvas'),
    import('jspdf')
  ]);
  
  const html2canvas = html2canvasModule.default;
  const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default;
  
  // Create a temporary container (positioned off-screen but still renderable)
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-10000px'; // Far off-screen but still in DOM
  container.style.top = '0';
  container.style.width = '1000px';
  container.style.backgroundColor = '#1a1a1a';
  container.innerHTML = content;
  document.body.appendChild(container);

  try {
    // Wait for images to load
    const images = container.querySelectorAll('img');
    await Promise.all(
      Array.from(images).map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = resolve; // Continue even if image fails
          setTimeout(resolve, 3000); // 3 second timeout
        });
      })
    );

    // Wait for rendering
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Capture with html2canvas
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      width: 1000,
      height: container.scrollHeight,
      windowWidth: 1000,
      windowHeight: container.scrollHeight,
    });

    // Create PDF - single page for now
    const imgWidth = 8.5; // Letter width in inches
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    const pdf = new jsPDF('portrait', 'in', 'letter');
    
    // Add image to single page (will scale to fit if needed)
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);

    // Save PDF
    pdf.save(`elevate-revenue-planner-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  } finally {
    // Clean up
    if (container.parentNode) {
      document.body.removeChild(container);
    }
  }
}

