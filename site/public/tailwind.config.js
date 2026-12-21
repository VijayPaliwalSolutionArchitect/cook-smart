tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "#121212",
        surface: "#1E1E1E",
        elevated: "#282828",
        subtle: "#333333",
        primary: "#FF8C42",
        "primary-hover": "#FF741A",
        "on-primary": "#121212",
        "text-primary": "#FFFFFF",
        "text-secondary": "#D1D5DB",
        "text-muted": "#9CA3AF",
        "accent-success": "#34D399",
        danger: "#F87171",
      },
      fontFamily: {
        headline: ['"Varela Round"', "sans-serif"],
        body: ['"Nunito Sans"', "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        chip: "12px",
      },
    },
  },
};
