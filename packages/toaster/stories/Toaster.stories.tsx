import type { Meta, StoryObj } from "@storybook/react";
import { PrxLoader } from "../../loader/src";
import { PrxToast } from "../src/components/Toast";


const meta = {
  title: "Components/Messages/Toaster",
  component: PrxToast,
  tags: ["autodocs"],
  args: {
    alert:{
      title: "Example title",
    }
  },
} satisfies Meta<typeof PrxLoader>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
