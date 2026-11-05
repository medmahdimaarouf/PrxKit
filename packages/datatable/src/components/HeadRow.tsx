import { ReactNode } from "react";

export function HeadRow({ children }: { children: ReactNode }) {
  return <tr>{children}</tr>;
}
