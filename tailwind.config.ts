import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#10B981',
        primarydark: '#059669',
        deep: '#064E3B',
        mint: '#D1FAE5',
        mintlight: '#ECFDF5',
        bgsoft: '#F7FCF9',
        ink: '#172B23',
        muted: '#718078',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-system', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(6,78,59,0.08)',
        lift: '0 10px 36px rgba(6,78,59,0.14)',
        pop: '0 2px 10px rgba(23,43,35,0.08)',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
};
export default config;
