export type AdminActivity = {
  id: string;
  action: string;
  detail: string;
  createdAt: string;
};

const STORAGE_KEY = "citra-negara-admin-activity";
const MAX_ACTIVITIES = 200;

export function readAdminActivities(): AdminActivity[] {
  if (typeof window === "undefined") return [];

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const activities: unknown = JSON.parse(stored);
    if (!Array.isArray(activities)) {
      throw new Error("Format log aktivitas tidak valid");
    }

    return activities as AdminActivity[];
  } catch (error) {
    console.error("Read Admin Activities Error:", error);
    return [];
  }
}

export function recordAdminActivity(action: string, detail: string): void {
  if (typeof window === "undefined") return;

  try {
    const activities = readAdminActivities();
    activities.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      action,
      detail,
      createdAt: new Date().toISOString(),
    });
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(activities.slice(0, MAX_ACTIVITIES))
    );
  } catch (error) {
    console.error("Record Admin Activity Error:", error);
  }
}

export function clearAdminActivities(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
