export interface PrxDataTableContextValue<T> {
  data: readonly T[];
  loading?: boolean;
}

export interface PrxDataTableRootProps<T> {
  data: readonly T[];
  loading?: boolean;
  children: React.ReactNode;
}

export interface PrxDataTableBodyProps<T> {
  children: (props: {
    item: T;
    index: number;
  }) => React.ReactNode;
}

export interface PrxDataTableCellProps {
  children?: React.ReactNode;
  colSpan?: number;
  align?: "left" | "center" | "right";
}

export interface PrxDataTableColumnProps {
  children: React.ReactNode;
  width?: string | number;
  align?: "left" | "center" | "right";
}
