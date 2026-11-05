import type { Meta, StoryObj } from "@storybook/react";
import { PrxBadge } from "../src";
const meta = {
  title: "Components/Misc/Badge",
  component: PrxBadge,
  tags: ["autodocs"],
  args: {
    text: '0'
  },
} satisfies Meta<typeof PrxBadge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
