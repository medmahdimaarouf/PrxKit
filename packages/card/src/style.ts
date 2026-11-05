import { CSSProperties } from "react";

export const CardStyle: Record<string, CSSProperties> = {
    container: {
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        overflow: "hidden",
        background: "#fff",
    },

    header: {
        padding: "12px 16px",
        borderBottom: "1px solid #e5e7eb",
        fontWeight: 600,
    },

    body: {
        padding: "16px",
    },
};
/*
export const CardStyle = {
    card: {
        base: "bg-white rounded-lg shadow-md p-4",
        variants: {
            default: "bg-white text-black",
            primary: "bg-blue-500 text-white",
            secondary: "bg-gray-500 text-white",
            success: "bg-green-500 text-white",
            warning: "bg-yellow-500 text-black",
            danger: "bg-red-500 text-white",
        },
        defaultVariant: "default",
    },
};
*/