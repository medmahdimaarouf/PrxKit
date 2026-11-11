// ---------------------------------------------------------------------------
// Service + hook
// ---------------------------------------------------------------------------

import { ToasterStore } from "../toaster.store";
import type { AlertMessage } from "../types/toaster.types";

export class ToasterService {
  show(alert: AlertMessage): string {
    return ToasterStore.add(alert);
  }

  dismiss(id: string): void {
    ToasterStore.dismiss(id);
  }

  clear(): void {
    ToasterStore.clear();
  }
}

// The service is stateless (all state lives in `store`), so a single shared
// instance is all any caller ever needs.
const sharedAlertsService = new ToasterService();

export function useToaster(): ToasterService {
  return sharedAlertsService;
}
