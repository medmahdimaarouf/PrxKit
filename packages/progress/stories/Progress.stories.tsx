import type { Meta, StoryObj } from "@storybook/react";
import { PrxProgress } from "../src";
const meta = {
  title: "Components/Misc/ProgressBar",
  component: PrxProgress,
  tags: ["autodocs"],
  args: {
    value: 65,
  },
} satisfies Meta<typeof PrxProgress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
