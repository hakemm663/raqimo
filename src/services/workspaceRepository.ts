import { createInitialWorkspaceData, WorkspaceSnapshot } from "./demoDataService";

const STORAGE_KEY = "raqimo_workspace_demo_v2";
const LEGACY_STORAGE_KEY = "raqimo_workspace_demo_v1";

export const workspaceRepository = {
  load(): WorkspaceSnapshot {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkspaceSnapshot;
        if (
          parsed &&
          parsed.version === 2 &&
          Array.isArray(parsed.tasks) &&
          Array.isArray(parsed.leads) &&
          Array.isArray(parsed.conversations) &&
          Array.isArray(parsed.employees) &&
          Array.isArray(parsed.orders)
        ) {
          return parsed;
        }
      }

      // Seamless upgrade from v1 if present so user CRM/Tasks changes are preserved
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      const initial = createInitialWorkspaceData();
      if (legacyRaw) {
        try {
          const legacy = JSON.parse(legacyRaw) as Partial<WorkspaceSnapshot>;
          const merged: WorkspaceSnapshot = {
            ...initial,
            companies: Array.isArray(legacy.companies) ? legacy.companies : initial.companies,
            contacts: Array.isArray(legacy.contacts) ? legacy.contacts : initial.contacts,
            leads: Array.isArray(legacy.leads) ? legacy.leads : initial.leads,
            deals: Array.isArray(legacy.deals) ? legacy.deals : initial.deals,
            activities: Array.isArray(legacy.activities) ? legacy.activities : initial.activities,
            projects: Array.isArray(legacy.projects) ? legacy.projects : initial.projects,
            milestones: Array.isArray(legacy.milestones) ? legacy.milestones : initial.milestones,
            tasks: Array.isArray(legacy.tasks) ? legacy.tasks : initial.tasks,
            comments: Array.isArray(legacy.comments) ? legacy.comments : initial.comments,
            invoices: Array.isArray(legacy.invoices) ? legacy.invoices : initial.invoices,
            expenses: Array.isArray(legacy.expenses) ? legacy.expenses : initial.expenses,
            savedLeadFilters: Array.isArray(legacy.savedLeadFilters)
              ? legacy.savedLeadFilters
              : initial.savedLeadFilters,
          };
          this.save(merged);
          return merged;
        } catch {
          // ignore malformed legacy
        }
      }

      this.save(initial);
      return initial;
    } catch {
      return createInitialWorkspaceData();
    }
  },

  save(snapshot: WorkspaceSnapshot): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage quota or unavailable
    }
  },

  reset(): WorkspaceSnapshot {
    const initial = createInitialWorkspaceData();
    this.save(initial);
    return initial;
  },
};
