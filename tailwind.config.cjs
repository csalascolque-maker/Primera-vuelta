module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#028090',
        seafoam: '#00A896',
        mint: '#02C39A',
        sidebar: '#1A2E33',
        cardBg: '#16282B',
        cardHover: '#1C3237',
        pageBg: '#0F2024',
        panelBorder: '#1E3A40',
        textPrimary: '#E2E8F0',
        textSecondary: '#8FA8AA',
      },
      fontFamily: {
        inter: ['Inter', 'ui-sans-serif', 'system-ui'],
      }
    },
  },
  plugins: [],
}
