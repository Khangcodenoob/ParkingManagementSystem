const STORAGE_KEY = "parking_dismissed_operational_alerts_v1";

export function getDismissedOperationalAlertIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function dismissOperationalAlert(id) {
  const s = getDismissedOperationalAlertIds();
  s.add(String(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...s]));
}

export function clearDismissedOperationalAlerts() {
  localStorage.removeItem(STORAGE_KEY);
}
