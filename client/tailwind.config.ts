import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Soft periwinkle lavender — the "Start 5-days Free Trial" pill
        primary: {
          DEFAULT: '#A89FF0',
          container: '#8B7EE8',
          fixed: '#EEEBFC',
          'fixed-dim': '#CFC8F7',
        },
        // Deep ink near-black for headlines and dark pill CTAs ("Get in touch")
        secondary: {
          DEFAULT: '#0B0D14',
          container: '#1A1D28',
          fixed: '#EFF0F4',
          'fixed-dim': '#D5D7DF',
        },
        // Cool slate for muted accents
        tertiary: {
          DEFAULT: '#4A4E5C',
          container: '#6A6F80',
          fixed: '#F1F2F6',
          'fixed-dim': '#D8DAE2',
        },
        // Airy cool off-white base
        surface: {
          DEFAULT: '#F8F9FB',
          bright: '#FFFFFF',
          dim: '#ECEDF2',
          container: {
            DEFAULT: '#F2F3F7',
            low: '#F6F7FA',
            lowest: '#FFFFFF',
            high: '#ECEDF2',
            highest: '#E4E6ED',
          },
          variant: '#E4E6ED',
          tint: '#A89FF0',
        },
        'on-surface': {
          DEFAULT: '#0B0D14',
          variant: '#6A6F80',
        },
        outline: {
          DEFAULT: '#D8DAE2',
          variant: '#E8EAF0',
        },
      },
      borderRadius: {
        'lg': '1.25rem',
        'xl': '2rem',
      },
      fontFamily: {
        headline: ['var(--font-plus-jakarta-sans)', 'Plus Jakarta Sans', 'sans-serif'],
        body: ['var(--font-inter)', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'luminous-gradient': 'linear-gradient(135deg, #BFB7F6 0%, #A89FF0 50%, #8B7EE8 100%)',
        'accent-gradient': 'linear-gradient(135deg, #EEEBFC 0%, #CFC8F7 100%)',
      },
      boxShadow: {
        'premium': '0 1px 2px rgba(11,13,20,0.04), 0 12px 40px rgba(11,13,20,0.06)',
        'premium-lg': '0 2px 6px rgba(11,13,20,0.05), 0 28px 80px rgba(168,159,240,0.25)',
        'inset-hairline': 'inset 0 0 0 1px rgba(11,13,20,0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
