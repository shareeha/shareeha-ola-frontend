export const COMPANY_UPDATED_EVENT = "company:updated";
export const COMPANY_UPDATED_KEY = "company:updated-at";

export function notifyCompanyUpdated() {
  window.dispatchEvent(new Event(COMPANY_UPDATED_EVENT));
  try {
    // Notify other open tabs without writing company data to browser storage.
    localStorage.setItem(COMPANY_UPDATED_KEY, `${Date.now()}-${Math.random()}`);
  } catch { /* Focus/navigation refresh still works when storage is disabled. */ }
}
