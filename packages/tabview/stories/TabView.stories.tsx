import type { Meta, StoryObj } from "@storybook/react";
import { PrxTab, PrxTabView } from "../src";
const meta = {
  title: "Components/Panel/TabView",
  component: PrxTabView,
  tags: ["autodocs"],
  args: {
    children: [
        <PrxTab title="Tab 1">
          <h2>Content for Tab 1</h2>
        </PrxTab>,
        <PrxTab title="Tab 2">
          <h2>Content for Tab 2</h2>
        </PrxTab>,
        <PrxTab title="Tab 3">
          <h2>Content for Tab 3</h2>
        </PrxTab>
    ],
  },
} satisfies Meta<typeof PrxTabView>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
