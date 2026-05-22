import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "pms-theme-preference";

const ThemeContext = createContext(null);

/** Normalize stored value (trim, lowercase) so "Light" / accidental spaces still work. */
export const normalizeThemePreference = (raw) => {
  const v = String(raw ?? "")
    .trim()
    .toLowerCase();
  if (v === "light" || v === "dark" || v === "system") return v;
  return "system";
};

const readStoredPreference = () => {
  try {
    return normalizeThemePreference(localStorage.getItem(STORAGE_KEY));
  } catch {
    /* ignore */
  }
  return "system";
};

const isSystemDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

/**
 * Apply theme on <html> via data-theme (Tailwind darkMode: selector).
 * Removes legacy "dark" class so old class-based rules cannot linger.
 */
export const applyThemeToDocument = (resolvedDark) => {
  const root = document.documentElement;
  root.setAttribute("data-theme", resolvedDark ? "dark" : "light");
  root.classList.remove("dark");
  root.style.colorScheme = resolvedDark ? "dark" : "light";
};

export const ThemeProvider = ({ children }) => {
  const [preference, setPreferenceState] = useState(() => readStoredPreference());

  const resolvedDark = useMemo(() => {
    if (preference === "dark") return true;
    if (preference === "light") return false;
    return isSystemDark();
  }, [preference]);

  /* useLayoutEffect: sync data-theme on <html> before paint. */
  useLayoutEffect(() => {
    applyThemeToDocument(resolvedDark);
  }, [resolvedDark]);

  useEffect(() => {
    if (preference !== "system") return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const stored = readStoredPreference();
      if (stored !== "system") return;
      applyThemeToDocument(mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next) => {
    const normalized = normalizeThemePreference(next);
    if (normalized !== "light" && normalized !== "dark" && normalized !== "system") return;
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      /* ignore */
    }
    setPreferenceState(normalized);
    const dark =
      normalized === "dark"
        ? true
        : normalized === "light"
          ? false
          : isSystemDark();
    applyThemeToDocument(dark);
  }, []);

  const value = useMemo(
    () => ({
      preference,
      resolvedDark,
      setPreference,
      /** Short alias: cycle or use setPreference */
      toggleLightDark: () =>
        setPreference(resolvedDark ? "light" : "dark"),
    }),
    [preference, resolvedDark, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};

export default ThemeProvider;
