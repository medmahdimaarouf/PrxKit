import { ReactNode } from "react";

export function Footer({ children }: { children: ReactNode }) {
  return <tfoot>{children}</tfoot>;
}
