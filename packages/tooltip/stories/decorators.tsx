import { useLayoutEffect, type ReactNode } from 'react';
import type { Decorator } from '@storybook/react-vite';

export type PrxTheme = 'light' | 'dark';

/**
 * Add to `.storybook/preview.ts` so the toolbar shows a Light / Dark switch:
 *
 * ```ts
 * import { prxThemeGlobalTypes, prxThemeInitialGlobals, withPrxTheme } from '../packages/tooltip/stories/decorators';
 * export const globalTypes = { ...prxThemeGlobalTypes };
 * export const initialGlobals = { ...prxThemeInitialGlobals };
 * export const decorators = [withPrxTheme];
 * ```
 *
 * Stories also apply `withPrxTheme` themselves, so they work without it (light only).
 */
export const prxThemeGlobalTypes = {
  theme: {
    name: 'Theme',
    description: 'Prx color theme',
    toolbar: {
      icon: 'circlehollow',
      dynamicTitle: true,
      items: [
        { value: 'light', title: 'Light', icon: 'sun' },
        { value: 'dark', title: 'Dark', icon: 'moon' },
      ],
    },
  },
} as const;

export const prxThemeInitialGlobals = { theme: 'light' } as const;

function ThemeScope({ theme, children }: { theme: PrxTheme; children: ReactNode }) {
  // The drawer renders in a portal on <body>, so the theme lives on <html>.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  }, [theme]);
  return <div className="story-stage">{children}</div>;
}

export const withPrxTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme as PrxTheme | undefined) ?? 'light';
  return (
    <ThemeScope theme={theme}>
      <Story />
    </ThemeScope>
  );
};
