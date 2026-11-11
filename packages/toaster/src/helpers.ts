// Danger alerts persist until dismissed by default; everything else

import { containerStyle } from "./styles/taoster.styles";
import { SEVERITY_ICON, type AlertHorizontalPosition, type AlertMessage, type AlertVerticalPosition, type ResolvedAlert } from "./types/toaster.types";

// auto-dismisses after 5s unless a duration is explicitly provided.
export function resolveDuration(alert: AlertMessage): number | undefined {
  if (alert.duration !== undefined) return alert.duration;
  return alert.servity === "danger" ? undefined : 5000;
}

export function resolveToast(alert: AlertMessage, id: string): ResolvedAlert {
  return {
    id,
    icon: alert.icon ?? SEVERITY_ICON[alert.servity],
    title: alert.title ?? "",
    content: alert.content,
    servity: alert.servity,
    verticalPosition: alert.verticalPosition ?? "top",
    horizontalPosition: alert.horizontalPosition ?? "right",
    size: alert.size ?? "min",
    duration: resolveDuration(alert),
    closable: alert.closable ?? true,
    createdAt: Date.now(),
  };
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `alert_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}


export function zonePosition(vertical: AlertVerticalPosition, horizontal: AlertHorizontalPosition): React.CSSProperties {
  const style: React.CSSProperties = { ...containerStyle };
  style[vertical] = 0;
  if (horizontal === "center") {
    style.left = "50%";
    style.transform = "translateX(-50%)";
    style.alignItems = "center";
  } else {
    style[horizontal] = 0;
    style.alignItems = horizontal === "left" ? "flex-start" : "flex-end";
  }
  // Newest toast should appear nearest the edge it grows from.
  style.flexDirection = vertical === "bottom" ? "column-reverse" : "column";
  return style;
}
