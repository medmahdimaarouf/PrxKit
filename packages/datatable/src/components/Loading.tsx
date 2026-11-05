import { usePrxDataTable } from "../context";

export function Loading({ children }: { children: React.ReactNode }) {
  const { loading } = usePrxDataTable();

  if (!loading) return null;

  return children;
}
