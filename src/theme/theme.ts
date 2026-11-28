import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#174a78', dark: '#103554', light: '#3d79aa' },
    secondary: { main: '#e87622', dark: '#b9500b', light: '#ffa04f' },
    background: { default: '#f2f5f8', paper: '#ffffff' },
    text: { primary: '#172533', secondary: '#526575' },
    warning: { main: '#b96b00' },
    error: { main: '#b3261e' },
    success: { main: '#28734b' },
  },
  typography: {
    fontFamily: 'Arial, Helvetica, sans-serif',
    h1: { fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.035em' },
    h2: { fontSize: '1.25rem', fontWeight: 750, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.05rem', fontWeight: 750 },
    h4: { fontSize: '0.95rem', fontWeight: 750 },
    button: { fontWeight: 700, textTransform: 'none' },
    overline: { fontWeight: 800, letterSpacing: '0.1em' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { minWidth: 360, backgroundColor: '#f2f5f8' },
        body: { margin: 0, color: '#172533', fontVariantNumeric: 'tabular-nums' },
        '*': { boxSizing: 'border-box' },
        '@media print': {
          'html, body': { backgroundColor: '#fff !important', color: '#111 !important' },
          '.no-print': { display: 'none !important' },
          '.print-card': { breakInside: 'avoid', boxShadow: 'none !important' },
          'main': { padding: '0 !important', maxWidth: '100% !important' },
          '@page': { size: 'A4 portrait', margin: '12mm' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { border: '1px solid #cbd5df', boxShadow: '0 2px 7px rgba(24, 49, 70, 0.05)' },
      },
    },
    MuiAppBar: { styleOverrides: { root: { boxShadow: 'none' } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 7 } } },
    MuiToggleButton: { styleOverrides: { root: { fontWeight: 700, textTransform: 'none' } } },
    MuiInputLabel: { styleOverrides: { root: { fontWeight: 600 } } },
  },
});

export default theme;
