import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig, searchForWorkspaceRoot } from "vite";

const config: StorybookConfig = {
  stories: [
    '../../../packages/button/src/**/*.stories.@(ts|tsx)',
    '../../../packages/input/src/**/*.stories.@(ts|tsx)',
    '../../../packages/tabview/src/**/*.stories.@(ts|tsx)',
    '../../../packages/avatar/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/badge/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/card/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/container/stories/**/*.stories.@(ts|tsx)',
    '../../../packages/datatable/stories/**/*.stories.@(ts|tsx)'
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: { autodocs: 'tag' },
  async viteFinal(viteConfig) {
    return mergeConfig(viteConfig, {
      server: {
        fs: {
          allow: [
            searchForWorkspaceRoot(process.cwd())
          ]
        }
      }
    });
  }
};
export default config;
