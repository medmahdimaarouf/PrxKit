export type AlertVerticalPosition = "top" | "bottom";
export type AlertHorizontalPosition = "left" | "right" | "center";
export type AlertSize = "min" | "max" | "full";
export type AlertServity = "info" | "success" | "warning" | "danger";

export interface AlertMessage {
  icon?: string;
  title?: string;
  content: string;
  servity: AlertServity;
  verticalPosition?: AlertVerticalPosition;
  horizontalPosition?: AlertHorizontalPosition;
  size?: AlertSize;
  duration?: number;
  closable?: boolean;
}

export interface ResolvedAlert extends Required<Omit<AlertMessage, "icon" | "duration">> {
  id: string;
  icon: string;
  duration?: number;
  createdAt: number;
}

// ---------------------------------------------------------------------------
// Auto defaults
// ---------------------------------------------------------------------------

export const SEVERITY_ICON: Record<AlertServity, string> = {
  info: "info",
  success: "check",
  warning: "warning",
  danger: "cross",
};


export type AlertListener = (alerts: ResolvedAlert[]) => void;
