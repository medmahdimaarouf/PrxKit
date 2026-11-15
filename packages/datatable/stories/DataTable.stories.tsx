import type { Meta, StoryObj } from "@storybook/react";
import { PrxDataTable } from "../src";

interface Product {
  id: number;
  name: string;
  sku: string;
  category: "Electronics" | "Apparel" | "Home" | "Accessories";
  price: number;
  stock: number;
  status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "DISCONTINUED";
  updatedAt: string;
}

const products: Product[] = [
  {
    id: 1,
    name: "Wireless Noise-Canceling Headphones",
    sku: "PRD-ELC-9042",
    category: "Electronics",
    price: 299.99,
    stock: 142,
    status: "IN_STOCK",
    updatedAt: "2 min ago",
  },
  {
    id: 2,
    name: "Organic Cotton Zip Hoodie",
    sku: "PRD-APP-3310",
    category: "Apparel",
    price: 64.50,
    stock: 8,
    status: "LOW_STOCK",
    updatedAt: "Today 10:15",
  },
  {
    id: 3,
    name: "Ergonomic Standing Desk",
    sku: "PRD-HOM-1102",
    category: "Home",
    price: 549.00,
    stock: 0,
    status: "OUT_OF_STOCK",
    updatedAt: "Yesterday 16:45",
  },
  {
    id: 4,
    name: "Minimalist Leather Wallet",
    sku: "PRD-ACC-7721",
    category: "Accessories",
    price: 45.00,
    stock: 310,
    status: "IN_STOCK",
    updatedAt: "1 hour ago",
  },
  {
    id: 5,
    name: "Smart Fitness Watch Gen 2",
    sku: "PRD-ELC-5589",
    category: "Electronics",
    price: 199.99,
    stock: 0,
    status: "DISCONTINUED",
    updatedAt: "5 days ago",
  },
];

const meta = {
  title: "Components/Panel/DataTable",
  component: PrxDataTable.Root,
  tags: ["autodocs"],
  // 1. Remove Storybook's default padding around the canvas
  parameters: {
    layout: 'fullscreen',
  },
  // 2. Wrap the table in a full-viewport container with padding/flex behavior if needed
  decorators: [
    (Story:any) => (
      <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', padding: '16px', boxSizing: 'border-box' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    data: products,
    children: (
      <PrxDataTable.Table>
        <PrxDataTable.Head>
          <PrxDataTable.HeadRow>
            <PrxDataTable.Column width={300}>Product</PrxDataTable.Column>
            <PrxDataTable.Column>Category</PrxDataTable.Column>
            <PrxDataTable.Column align="right">Price</PrxDataTable.Column>
            <PrxDataTable.Column align="right">Stock</PrxDataTable.Column>
            <PrxDataTable.Column>Status</PrxDataTable.Column>
            <PrxDataTable.Column>Last Updated</PrxDataTable.Column>
          </PrxDataTable.HeadRow>
        </PrxDataTable.Head>

        <PrxDataTable.Body>
          {({ item }: { item: Product }) => (
            <PrxDataTable.Row key={item.id}>
              <PrxDataTable.Cell>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>{item.name}</span>
                  <span style={{ fontSize: 12, opacity: 0.65 }}>{item.sku}</span>
                </div>
              </PrxDataTable.Cell>

              <PrxDataTable.Cell>{item.category}</PrxDataTable.Cell>

              <PrxDataTable.Cell align="right">
                ${item.price.toFixed(2)}
              </PrxDataTable.Cell>

              <PrxDataTable.Cell align="right">
                {item.stock} units
              </PrxDataTable.Cell>

              <PrxDataTable.Cell>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                    background:
                      item.status === "IN_STOCK"
                        ? "#DCFCE7"
                        : item.status === "LOW_STOCK"
                        ? "#FEF3C7"
                        : item.status === "OUT_OF_STOCK"
                        ? "#FEE2E2"
                        : "#E5E7EB",
                    color:
                      item.status === "IN_STOCK"
                        ? "#166534"
                        : item.status === "LOW_STOCK"
                        ? "#92400E"
                        : item.status === "OUT_OF_STOCK"
                        ? "#991B1B"
                        : "#374151",
                  }}
                >
                  {item.status.replace(/_/g, " ")}
                </span>
              </PrxDataTable.Cell>

              <PrxDataTable.Cell>
                <span style={{ fontSize: 13, opacity: 0.8 }}>{item.updatedAt}</span>
              </PrxDataTable.Cell>
            </PrxDataTable.Row>
          )}
        </PrxDataTable.Body>

        <PrxDataTable.Empty>
          <PrxDataTable.Row>
            <PrxDataTable.Cell colSpan={6}>
              <div style={{ padding: 48, textAlign: "center", color: "#777" }}>
                <h3>No products found</h3>
                <p>Products will appear here once they are loaded.</p>
              </div>
            </PrxDataTable.Cell>
          </PrxDataTable.Row>
        </PrxDataTable.Empty>
      </PrxDataTable.Table>
    ),
  },
} satisfies Meta<typeof PrxDataTable.Root>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
