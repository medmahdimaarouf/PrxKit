import { PrxTabViewStyleTokens } from "./tokens";

export const TabViewStyle: Record<string, React.CSSProperties> = {
    container: {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        boxSizing: PrxTabViewStyleTokens.boxSizing,
        border: `1px solid rgb(226, 232, 240)`,
    },

    header: {
        display: "flex",
        gap: 4,
        height: '38px',
        borderBottom: "1px solid rgb(226, 232, 240)",
    },

    tab: {
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "6px 8px",
        border: "none",
        borderBottom: "2px solid transparent",
        background: "transparent",
        cursor: "pointer",
        fontSize: 14,
        fontWeight: 500,
        transition: "0.2s",
        WebkitUserSelect: 'none',
        msUserSelect: 'none',
        userSelect: 'none',
    },

    activeTab: {
        borderBottom: "2px solid #1677ff",
        color: "#1677ff",
        background: "#e6f7ff",
        borderRadius: '4px 4px 0px 0px',
    },

    body: {
        padding: 16,
        background: PrxTabViewStyleTokens.background,
    },
};
