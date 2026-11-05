import type { StorybookConfig } from '@storybook/react-vite';
const config: StorybookConfig = {
  stories: [
    '../../../packages/button/src/**/*.stories.@(ts|tsx)',
    '../../../packages/input/src/**/*.stories.@(ts|tsx)',
    '../../../packages/tabview/src/**/*.stories.@(ts|tsx)',
    '../../../packages/avatar/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/badge/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/card/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/container/stories/**/*.stories.@(ts|tsx)'
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: { autodocs: 'tag' }
};
export default config;
