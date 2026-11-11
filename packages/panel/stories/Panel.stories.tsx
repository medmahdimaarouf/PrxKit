import type { Meta, StoryObj } from "@storybook/react";
import { PrxPanel } from "../src";
const meta = {
  title: "Components/Panel/Panel",
  component: PrxPanel,
  tags: ["autodocs"],
  args: {
    header: <span>Example header</span>,
    children:<h2>Example content</h2>
  },
} satisfies Meta<typeof PrxPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
