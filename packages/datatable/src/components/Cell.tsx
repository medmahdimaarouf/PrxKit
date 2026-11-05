import { PrxDataTableCellProps } from "../types";

import { styles } from "../styles";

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
