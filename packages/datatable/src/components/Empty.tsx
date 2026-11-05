import { ReactNode } from "react";

import { usePrxDataTable } from "../context";

export function Empty({ children }: { children: ReactNode }) {
  const { data } = usePrxDataTable();

  if ((data || []).length) return null;

  return <tbody>{children}</tbody>;
}
