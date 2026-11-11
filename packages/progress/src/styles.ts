import { PrxProgressStyleTokens } from "./tokens";


export const PrxProgressStyles: Record<string, React.CSSProperties> = {
    container: {
        display: "flex",
        width: "100%",
        minWidth:'100px',
        background: PrxProgressStyleTokens.background,
        borderRadius: PrxProgressStyleTokens.borderRadius,
        height: PrxProgressStyleTokens.height,
        overflow: PrxProgressStyleTokens.overflow,
    },
    bar: {
        background: "#2563eb",
        transition: "width 0.3s ease-in-out",
    },
};