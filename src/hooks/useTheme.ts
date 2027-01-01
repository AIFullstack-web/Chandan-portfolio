import { useEffect, useState } from "react";

export type Theme = "light" | "dark" | "fancy";

const STORAGE_KEY = "chandan-portfolio-theme";

function readSavedTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "fancy") return saved;
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }
  return "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readSavedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Theme remains usable for this session if storage is unavailable.
    }
  }, [theme]);

  return { theme, setTheme };
}
