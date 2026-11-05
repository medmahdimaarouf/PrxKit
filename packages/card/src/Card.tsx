import { ReactElement, ReactNode } from "react";
import { CardStyle } from "./style";

interface CardProps {
  header?: ReactNode;
  children: ReactNode;
}

export function PrxCard({
  header,
  children,
}: CardProps): ReactElement {
  return (
    <div style={CardStyle.container}>
      {header && (
        <div style={CardStyle.header}>
          {header}
        </div>
      )}

      <div style={CardStyle.body}>
        {children}
      </div>
    </div>
  );
}