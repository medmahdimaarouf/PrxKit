import { ReactNode } from "react";
import { styles } from "../styles";

export function Row({ children, ...props }: { children: ReactNode }) {
  return (
    <tr style={styles.row} {...props}>
      {children}
    </tr>
  );
}
