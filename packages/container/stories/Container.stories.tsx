import type { Meta, StoryObj } from "@storybook/react";
import { PrxContainer } from "../src";
const meta = {
  title: "Components/Panel/Container",
  component: PrxContainer,
  tags: ["autodocs"],
  args: {
    children: <h2>Example content</h2>,
  },
} satisfies Meta<typeof PrxContainer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
