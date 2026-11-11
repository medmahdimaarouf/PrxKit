import { generateId, resolveToast } from "./helpers";
import type { AlertListener, AlertMessage, ResolvedAlert } from "./types/toaster.types";

class AlertsStore {
  private alerts: ResolvedAlert[] = [];
  private listeners = new Set<AlertListener>();
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  subscribe(listener: AlertListener): () => void {
    this.listeners.add(listener);
    listener(this.alerts);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    this.listeners.forEach((listener) => listener(this.alerts));
  }

  add(alert: AlertMessage): string {
    const id = generateId();
    const resolved = resolveToast(alert, id);
    this.alerts = [...this.alerts, resolved];
    this.emit();

    if (resolved.duration !== undefined) {
      const timer = setTimeout(() => this.dismiss(id), resolved.duration);
      this.timers.set(id, timer);
    }

    return id;
  }

  dismiss(id: string) {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    if (!this.alerts.some((a) => a.id === id)) return;
    this.alerts = this.alerts.filter((a) => a.id !== id);
    this.emit();
  }

  clear() {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.alerts = [];
    this.emit();
  }
}

export const ToasterStore = new AlertsStore();
