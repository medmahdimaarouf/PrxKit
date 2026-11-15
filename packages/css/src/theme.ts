export type Theme = 'light' | 'dark' | 'auto';

const STORAGE_KEY = 'theme';
const CLASSES = ['theme-light', 'theme-dark', 'theme-auto'];

const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark' || value === 'auto';

/** The saved choice, or "auto" (follow the OS) when nothing was saved yet. */
export function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    // storage can be blocked (private mode, embedded frames)
  }
  return 'auto';
}

/**
 * Sets the theme class on <html> and remembers the choice.
 * Pass another element to theme just that region; nothing is saved in that case.
 */
export function applyTheme(
  theme: Theme | string,
  root: HTMLElement = document.documentElement,
) {
  root.classList.remove(...CLASSES);
  root.classList.add(`theme-${theme}`);

  if (root === document.documentElement) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore: the theme still applies for this visit
    }
  }
}

/** Call once at startup, before the first render, to avoid a flash of the wrong theme. */
export function initTheme() {
  applyTheme(getStoredTheme());
}
