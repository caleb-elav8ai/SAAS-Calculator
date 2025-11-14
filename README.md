# Elevate SaaS Revenue Planner

A modern web application for modeling and understanding revenue, cost, and net profit across multiple SaaS pricing tiers. Built with React, TypeScript, and Vite.

## Features

- **Dynamic Tier Management**: Add, remove, and configure any number of pricing tiers
- **Comprehensive Calculations**: Model revenue, costs, processor fees, and profit
- **Real-time Updates**: All calculations update instantly as you adjust inputs
- **Cost Modeling**: Track per-user costs, processor fees, and fixed monthly costs
- **Yearly & Monthly Subscriptions**: Support for both monthly and yearly billing models
- **Visual Dashboard**: Summary bar showing totals, averages, and annual projections
- **Persistent Storage**: All settings saved automatically to localStorage
- **Professional UI**: Dark theme with smooth interactions and responsive design

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)

### Installation

1. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

Build the application:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

### Testing

Run unit tests:
```bash
npm test
```

## Project Structure

```
src/
  components/
    SummaryBar.tsx          # Top summary dashboard
    TierCard.tsx            # Individual tier configuration
    GlobalCosts.tsx         # Processor fees and fixed costs
    TierList.tsx            # Container for tier cards
  utils/
    calculations.ts         # Pure calculation functions
    storage.ts              # LocalStorage helpers
    types.ts                # TypeScript type definitions
  App.tsx                   # Main application component
  main.tsx                  # Application entry point
  index.css                 # Tailwind CSS imports
tests/
  calculations.test.ts      # Unit tests for calculations
```

## Default Configuration

The application comes pre-populated with three example tiers:

- **Freemium**: $0/mo, $0/yr, $0.10 cost, 1000 monthly users
- **Standard**: $29/mo, $290/yr, $2.00 cost, 500 monthly + 200 yearly users
- **Premium**: $99/mo, $990/yr, $5.00 cost, 100 monthly + 150 yearly users

Default global settings:
- Currency: USD
- Processor fee: 2.9%
- Processor flat fee: $0.30
- Fixed costs: Empty

## How It Works

### Tier Configuration

Each tier allows you to configure:
- **Name**: Custom tier name
- **Monthly Price**: Price per user per month
- **Yearly Price**: Price per user per year (converted to monthly revenue)
- **Average Monthly Cost Per User**: Cost to serve each user
- **Monthly Users**: Number of monthly-billed subscribers
- **Yearly Users**: Number of yearly-billed subscribers
- **Active Toggle**: Enable/disable tier in calculations

### Calculations

**Per Tier:**
- Monthly revenue from monthly users
- Monthly revenue from yearly users (yearly price ÷ 12)
- Total tier revenue
- Total tier users
- User costs (cost per user × total users)
- Processor fees (percentage + flat fee per transaction)
- Tier profit (revenue - costs)

**Global:**
- Total monthly revenue (sum of active tiers)
- Total monthly costs (user costs + processor fees + fixed costs)
- Total monthly profit
- Average revenue per user
- Average profit per user
- Estimated annual revenue and profit

### Adjusting Default Tiers

To change the default tiers, edit `src/utils/storage.ts` and modify the `createDefaultTiers()` function.

## Technologies

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **Vitest**: Testing framework

## Future Enhancements (v2)

Potential features for future versions:
- Growth and churn modeling
- Multi-currency support
- Save and load multiple scenarios
- Non-tier revenue (consulting, setup fees)
- Export to CSV or PDF

## License

MIT


