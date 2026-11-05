import type { Meta, StoryObj } from "@storybook/react";
import { PrxCard } from "../src";
const meta = {
  title: "Components/Panel/Card",
  component: PrxCard,
  tags: ["autodocs"],
  args: {
    header: <span>Example header</span>,
    children:<h2>Example content</h2>
  },
} satisfies Meta<typeof PrxCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
