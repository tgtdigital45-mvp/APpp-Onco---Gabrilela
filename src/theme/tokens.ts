export const tokens = {
  colors: {
    primary: "#059669", // Emerald 600
    primaryLight: "#d1fae5", // Emerald 100
    primaryDark: "#065f46", // Emerald 800
    
    secondary: "#0284c7", // Sky 600
    secondaryLight: "#e0f2fe", // Sky 100
    
    background: "#ffffff",
    surface: "#f8fafc", // Slate 50
    surfaceDarker: "#f1f5f9", // Slate 100
    
    text: {
      primary: "#0f172a", // Slate 900
      secondary: "#64748b", // Slate 500
      muted: "#94a3b8", // Slate 400
      white: "#ffffff",
    },
    
    status: {
      error: "#ef4444", // Rose 500
      warning: "#f59e0b", // Amber 500
      info: "#3b82f6", // Blue 500
      success: "#10b981", // Emerald 500
    },
    
    border: "#f1f5f9",
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    xl: 28,
    full: 9999,
  },
  
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    lg: {
      shadowColor: "#64748b",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 10,
    },
  },
};
