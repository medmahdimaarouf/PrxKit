import { PrxDataTableProvider } from "../context";

import type { PrxDataTableRootProps } from "../types";

export function Root<T>({ data, loading, children }: PrxDataTableRootProps<T>) {
  return (
    <PrxDataTableProvider<T> data={data} loading={loading}>
      {children}
    </PrxDataTableProvider>
  );
}
