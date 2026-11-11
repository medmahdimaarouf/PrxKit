import type { HTMLAttributes, ReactNode } from "react";
import { PrxPanelContainerStyles } from "./styles";

interface PrxPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function PrxPanel({ children, style, ...props }: PrxPanelProps) {
  return (
    <div
      {...props}
      style={{
        ...PrxPanelContainerStyles,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
