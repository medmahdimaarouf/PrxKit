import { CSSProperties } from "react";

export const styles: Record<string, CSSProperties> = {

    table: {
        width: "100%",
        borderCollapse: "collapse",
        background: '#f8fafc'
    },

    headCell: {
        padding: "4px 8px",
        textAlign: "left",
        borderBottom: "1px solid #ddd",
    },

    cell: {
        padding: "4px 8px",
        borderBottom: "1px solid #eee",
    },

    row: {
        transition: "background .15s",
    },

    container: {
        width: "100%",
        overflowX: "auto",
    }
};