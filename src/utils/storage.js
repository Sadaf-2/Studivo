// LocalStorage helpers with safe fallbacks

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function removeState(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const STORAGE_KEYS = {
  USER: 'studyflow_user',
  USERS: 'studyflow_users',
  TASKS: 'studyflow_tasks',
  SUBJECTS: 'studyflow_subjects',
  NOTES: 'studyflow_notes',
  EVENTS: 'studyflow_events',
  PLANS: 'studyflow_plans',
  ACTIVITIES: 'studyflow_activities',
  THEME: 'studyflow_theme',
  PREFERENCES: 'studyflow_prefs',
};
