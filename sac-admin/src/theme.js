import { createTheme } from '@mui/material/styles';

const getAdminTheme = (mode = 'dark') =>
  createTheme({
    palette: {
      mode,
      ...(mode === 'dark'
        ? {
            background: {
              default: '#090d16',
              paper: '#0f172a',
            },
            primary: {
              main: '#6366f1',
              light: '#818cf8',
              dark: '#4f46e5',
            },
            secondary: {
              main: '#ec4899',
              light: '#f472b6',
              dark: '#db2777',
            },
            success: {
              main: '#10b981',
              light: '#34d399',
              dark: '#059669',
            },
            warning: {
              main: '#f59e0b',
              light: '#fbbf24',
              dark: '#d97706',
            },
            error: {
              main: '#ef4444',
              light: '#f87171',
              dark: '#dc2626',
            },
            text: {
              primary: '#f8fafc',
              secondary: '#94a3b8',
            },
            divider: 'rgba(255, 255, 255, 0.08)',
          }
        : {
            background: {
              default: '#f8fafc',
              paper: '#ffffff',
            },
            primary: {
              main: '#4f46e5',
              light: '#6366f1',
              dark: '#3730a3',
            },
            secondary: {
              main: '#db2777',
              light: '#ec4899',
              dark: '#be185d',
            },
            success: {
              main: '#10b981',
              light: '#34d399',
              dark: '#059669',
            },
            warning: {
              main: '#f59e0b',
              light: '#fbbf24',
              dark: '#d97706',
            },
            error: {
              main: '#ef4444',
              light: '#f87171',
              dark: '#dc2626',
            },
            text: {
              primary: '#0f172a',
              secondary: '#64748b',
            },
            divider: '#e2e8f0',
          }),
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Outfit", -apple-system, sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-1.5px' },
      h2: { fontWeight: 800, letterSpacing: '-1px' },
      h3: { fontWeight: 700, letterSpacing: '-0.5px' },
      h4: { fontWeight: 700, letterSpacing: '-0.5px' },
      h5: { fontWeight: 700, letterSpacing: '-0.3px' },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 700, textTransform: 'none' },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            padding: '8px 18px',
            fontSize: '13.5px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.3)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

export default getAdminTheme;
