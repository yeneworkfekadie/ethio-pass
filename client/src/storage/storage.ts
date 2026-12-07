export interface UserStorageState {
  studentName: string;
  gradeLevel: 8 | 12;
  stream: 'NATURAL' | 'SOCIAL';
  preferredLanguage: 'EN' | 'AM' | 'ORO';
  isProUser: boolean;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  masteryMap: Record<string, number>; // conceptId -> score (0.0 to 1.0)
  completedQuestionsCount: number;
  totalCorrectCount: number;
}

const STORAGE_KEY = '@ethiopass_student_state_v1';

const DEFAULT_STATE: UserStorageState = {
  studentName: 'Abebe Bekele',
  gradeLevel: 12,
  stream: 'NATURAL',
  preferredLanguage: 'EN',
  isProUser: false,
  streakDays: 7,
  lastActiveDate: new Date().toISOString().split('T')[0],
  masteryMap: {
    'G12-MATH-DERIVATIVES': 0.85,
    'G12-MATH-INTEGRALS': 0.45,
    'G11-MATH-TRIG-IDENTITIES': 0.35,
    'G10-MATH-BASIC-TRIG': 0.25,
    'G12-PHYS-PROJECTILE': 0.55,
    'G12-PHYS-TORQUE': 0.70,
    'G11-PHYS-VECTORS': 0.40,
  },
  completedQuestionsCount: 42,
  totalCorrectCount: 31,
};

export class LocalStorageManager {
  static loadState(): UserStorageState {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          return { ...DEFAULT_STATE, ...JSON.parse(saved) };
        }
      }
    } catch (e) {
      console.warn('Could not read from localStorage:', e);
    }
    return DEFAULT_STATE;
  }

  static saveState(state: UserStorageState): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      console.warn('Could not write to localStorage:', e);
    }
  }

  static updateMastery(conceptId: string, newScore: number): UserStorageState {
    const state = this.loadState();
    state.masteryMap[conceptId] = Math.round(newScore * 100) / 100;
    state.completedQuestionsCount += 1;
    this.saveState(state);
    return state;
  }

  static activatePro(): UserStorageState {
    const state = this.loadState();
    state.isProUser = true;
    this.saveState(state);
    return state;
  }
}
