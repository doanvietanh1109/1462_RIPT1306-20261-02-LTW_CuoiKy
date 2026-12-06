import React, { createContext, useContext, useEffect } from "react";

const ThemeContext = createContext({ theme: "light" });

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
    document.body.classList.remove("dark-mode");

    // Remove any preference saved by earlier versions that allowed dark mode.
    try {
      window.localStorage.removeItem("ript_theme_mode");
    } catch (error) {
      // The fixed light theme remains in effect when storage is unavailable.
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: "light" }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
