import type { StorybookConfig } from '@storybook/react-vite'

/**
 * One Storybook for the whole kit.
 * `STORYBOOK_PACKAGE=button` (set by `npm run dev` inside a package) narrows it to one package.
 */
const only = process.env.STORYBOOK_PACKAGE
const scope = only ?? '*'

const config: StorybookConfig = {
  stories: [
    ...(only ? [] : ['../docs/*.mdx']),
    `../packages/${scope}/docs/**/*.mdx`,
    `../packages/${scope}/stories/**/*.stories.@(ts|tsx)`,
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
}

export default config
