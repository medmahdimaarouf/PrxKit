import { styles } from "../styles";

export function Row({ children, ...props }: { children: React.ReactNode }) {
  return (
    <tr style={styles.row} {...props}>
      {children}
    </tr>
  );
}
