import type { Meta, StoryObj } from "@storybook/react";
import { PrxAvatar } from "../src";
const meta = {
  title: "Components/Misc/Avatar",
  component: PrxAvatar,
  tags: ["autodocs"],
  args: {
    src:'https://avatars.api.proxtractor.com/api/avatar?name=Mahdi+Maaarouf&background=2563eb&size=8'
  },
} satisfies Meta<typeof PrxAvatar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
