export const theme = {
  colors: {
    primary: '#003366', // Dark Blue
    secondary: '#FFA500', // Orange Accent
    background: '#F5F5F5', // Light Gray
    surface: '#FFFFFF', // White
    text: '#333333', // Dark Gray
    textSecondary: '#666666', // Medium Gray
    error: '#D32F2F', // Red
    success: '#388E3C', // Green
    warning: '#FBC02D', // Yellow
    border: '#E0E0E0', // Light Gray Border
    white: '#FFFFFF',
    black: '#000000',
  },
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold' as 'bold', color: '#003366' },
    h2: { fontSize: 24, fontWeight: 'bold' as 'bold', color: '#003366' },
    h3: { fontSize: 20, fontWeight: '600' as '600', color: '#333333' },
    body: { fontSize: 16, color: '#333333' },
    caption: { fontSize: 12, color: '#666666' },
    button: { fontSize: 16, fontWeight: '600' as '600', color: '#FFFFFF' },
  },
  borderRadius: {
    s: 4,
    m: 8,
    l: 12,
    xl: 20,
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
  },
};
