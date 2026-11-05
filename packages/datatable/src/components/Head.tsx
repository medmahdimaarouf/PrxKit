import { ReactNode } from "react";

export function Head({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}
