import { ReactNode } from "react";
import { styles } from "../styles";

export function Table({ children, ...props }: { children: ReactNode }) {
  return (
    <div style={styles.container}>
      <table style={styles.table} {...props}>
        {children}
      </table>
    </div>
  );
}
