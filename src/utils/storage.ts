import { createInitialSeedData } from '../data/seedData';
import { AppStateData, DemoRole } from '../types';

const STORAGE_KEY = 'bca_connect_demo_state_v1';
const ROLE_KEY = 'bca_connect_demo_role_v1';
const ENTERED_KEY = 'bca_connect_demo_entered_v1';

export function loadAppState(): AppStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      saveAppState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as AppStateData;
    if (!parsed || !Array.isArray(parsed.applications) || !parsed.settings) {
      const seed = createInitialSeedData();
      saveAppState(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createInitialSeedData();
  }
}

export function saveAppState(state: AppStateData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function resetAppState(): AppStateData {
  const seed = createInitialSeedData();
  saveAppState(seed);
  return seed;
}

export function loadDemoRole(): DemoRole {
  try {
    const role = localStorage.getItem(ROLE_KEY) as DemoRole | null;
    if (role === 'Administrator' || role === 'Admissions Staff' || role === 'Communication Staff') {
      return role;
    }
  } catch {
    // fallback
  }
  return 'Administrator';
}

export function saveDemoRole(role: DemoRole): void {
  try {
    localStorage.setItem(ROLE_KEY, role);
  } catch {
    // ignore
  }
}

export function loadHasEnteredDemo(): boolean {
  try {
    return localStorage.getItem(ENTERED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveHasEnteredDemo(entered: boolean): void {
  try {
    localStorage.setItem(ENTERED_KEY, entered ? 'true' : 'false');
  } catch {
    // ignore
  }
}
