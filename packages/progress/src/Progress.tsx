import { PrxProgressStyles } from "./styles";

interface PrxProgressProps {
  value: number; // Progress value between 0 and 1
}

export function PrxProgress(props: PrxProgressProps) {
  return (
    <div style={PrxProgressStyles["container"]}>
      <div style={{ width: Math.min(Math.max(props.value, 0), 100) + "%", ...PrxProgressStyles["bar"] }}></div>
    </div>
  );
}
