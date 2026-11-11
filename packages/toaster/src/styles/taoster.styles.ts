import type { AlertServity, AlertSize } from "../types/toaster.types";

export const SEVERITY_COLORS: Record<AlertServity, { accent: string; bg: string; fg: string }> = {
  info: { accent: "#3B82F6", bg: "#EFF6FF", fg: "#1E3A8A" },
  success: { accent: "#16A34A", bg: "#F0FDF4", fg: "#14532D" },
  warning: { accent: "#D97706", bg: "#FFFBEB", fg: "#78350F" },
  danger: { accent: "#DC2626", bg: "#FEF2F2", fg: "#7F1D1D" },
};

export const SIZE_WIDTH: Record<AlertSize, string> = {
  min: "320px",
  max: "440px",
  full: "calc(100vw - 32px)",
};

export const containerStyle: React.CSSProperties = {
  position: "fixed",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  padding: "16px",
  pointerEvents: "none",
  zIndex: 2147483000,
};


// ---------------------------------------------------------------------------
// Styling tokens
// ---------------------------------------------------------------------------





// ---------------------------------------------------------------------------
// Container — subscribes to the store and renders one positioned zone per
// (vertical, horizontal) combination that currently has alerts in it.
// ---------------------------------------------------------------------------

export const KEYFRAMES = `
@keyframes prx-alert-in {
  from { opacity: 0; transform: translateY(-6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes prx-alert-out {
  from { opacity: 1; transform: scale(1); }
  to { opacity: 0; transform: scale(0.98); }
}
@media (prefers-reduced-motion: reduce) {
  [role="alert"] { animation: none !important; }
}
`;
