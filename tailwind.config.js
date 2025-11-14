/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Charcoal black palette
        charcoal: {
          DEFAULT: '#1a1a1a',     // Very dark charcoal (background)
          dark: '#0f0f0f',        // Darker charcoal
          light: '#2a2a2a',       // Lighter charcoal
          'panel-light': '#353535', // Even lighter charcoal
        },
        panel: '#2a2a2a',         // Charcoal panels (for cards)
        border: '#404040',         // Charcoal borders
        
        // Text colors
        ink: '#f5f5f5',           // Almost white for main text
        muted: '#b0b0b0',         // Muted gray for secondary text
        
        // Turquoise sapphire blue (primary accent)
        accent: {
          DEFAULT: '#2EC4B6',     // Turquoise sapphire
          light: '#40E0D0',       // Lighter turquoise
          dark: '#1BA9CC',        // Darker sapphire
        },
        
        // Status colors
        ok: '#10b981',            // Success/Profit (green)
        warn: '#f97316',          // Warning/Cost (red-orange)
        bad: '#E63946',           // Error (red)
        
        // Chip/badge colors
        chip: '#353535',
      },
    },
  },
  plugins: [],
}

