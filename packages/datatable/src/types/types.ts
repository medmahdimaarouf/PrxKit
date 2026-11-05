import { ReactNode } from "react";

export interface PrxDataTableContextValue<T> {
  data: readonly T[];
  loading?: boolean;
}

export interface PrxDataTableRootProps<T> {
  data: readonly T[];
  loading?: boolean;
  children: ReactNode;
}

export interface PrxDataTableBodyProps<T> {
  children: (props: {
    item: T;
    index: number;
  }) => ReactNode;
}

export interface PrxDataTableCellProps {
  children?: ReactNode;
  colSpan?: number;
  align?: "left" | "center" | "right";
}

export interface PrxDataTableColumnProps {
  children: ReactNode;
  width?: string | number;
  align?: "left" | "center" | "right";
}