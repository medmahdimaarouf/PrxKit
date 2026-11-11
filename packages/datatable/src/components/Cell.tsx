
import { styles } from "../styles";
import type { PrxDataTableCellProps } from "../types";

export function Cell({ children, colSpan, align }: PrxDataTableCellProps) {
  return (
    <td
      colSpan={colSpan}
      style={{
        ...styles.cell,
        textAlign: align,
      }}
    >
      {children}
    </td>
  );
}
