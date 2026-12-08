import { API_BASE } from '../config';
import { updateMastery, BKTParameters } from '../engine/adaptiveEngine';

export interface TelemetryAttempt {
  questionId: string;
  conceptId: string;
  isCorrect: boolean;
  selectedKey?: string;
  answeredAt: string; // ISO timestamp
}

export interface UserStorageState {
  studentId: string;
  studentName: string;
  gradeLevel: 8 | 12;
  stream: 'NATURAL' | 'SOCIAL';
  preferredLanguage: 'EN' | 'AM' | 'ORO';
  isProUser: boolean;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  masteryMap: Record<string, number>; // conceptId -> P(known) 0..1
  completedQuestionsCount: number;
  totalCorrectCount: number;
  pendingSync: TelemetryAttempt[]; // offline queue -> POST /api/sync/telemetry
}

const STORAGE_KEY = '@ethiopass_student_state_v2';
const LEGACY_KEY = '@ethiopass_student_state_v1';

const DEFAULT_STATE: UserStorageState = {
  studentId: 'LOCAL_DEV',
  studentName: 'Abebe Bekele',
  gradeLevel: 12,
  stream: 'NATURAL',
  preferredLanguage: 'EN',
  isProUser: false,
  streakDays: 0,
  lastActiveDate: new Date().toISOString().split('T')[0],
  masteryMap: {},
  completedQuestionsCount: 0,
  totalCorrectCount: 0,
  pendingSync: [],
};

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export class LocalStorageManager {
  static loadState(): UserStorageState {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved =
          window.localStorage.getItem(STORAGE_KEY) ||
          window.localStorage.getItem(LEGACY_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          const merged = { ...DEFAULT_STATE, ...parsed };
          // Nested objects need explicit merge so partial saves don't wipe data
          merged.masteryMap = { ...DEFAULT_STATE.masteryMap, ...(parsed.masteryMap || {}) };
          merged.pendingSync = Array.isArray(parsed.pendingSync) ? parsed.pendingSync : [];
          return merged;
        }
      }
    } catch (e) {
      console.warn('Could not read from localStorage:', e);
    }
    return { ...DEFAULT_STATE };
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

  /**
   * Records a single answered question:
   *  - updates BKT mastery for the question's concept
   *  - updates streak / counters
   *  - queues telemetry for offline-first backend sync
   */
  static recordAttempt(
    questionId: string,
    conceptId: string,
    isCorrect: boolean,
    selectedKey?: string
  ): UserStorageState {
    const state = this.loadState();
    const prev = state.masteryMap[conceptId] ?? BKTParameters.P_INIT;
    state.masteryMap[conceptId] = updateMastery(prev, isCorrect);

    state.completedQuestionsCount += 1;
    if (isCorrect) state.totalCorrectCount += 1;

    // Streak bookkeeping
    const today = todayStr();
    if (state.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      state.streakDays = state.lastActiveDate === yesterday ? state.streakDays + 1 : 1;
      state.lastActiveDate = today;
    }

    state.pendingSync.push({
      questionId,
      conceptId,
      isCorrect,
      selectedKey,
      answeredAt: new Date().toISOString(),
    });
    // Cap queue to avoid unbounded growth
    if (state.pendingSync.length > 500) state.pendingSync = state.pendingSync.slice(-500);

    this.saveState(state);
    return state;
  }

  /** Record many attempts at once (e.g. mock exam submission). */
  static recordAttempts(
    attempts: Array<{ questionId: string; conceptId: string; isCorrect: boolean; selectedKey?: string }>
  ): UserStorageState {
    let state = this.loadState();
    for (const a of attempts) {
      state = this.recordAttempt(a.questionId, a.conceptId, a.isCorrect, a.selectedKey);
    }
    return state;
  }

  static activatePro(studentId?: string): UserStorageState {
    const state = this.loadState();
    state.isProUser = true;
    if (studentId) state.studentId = studentId;
    this.saveState(state);
    return state;
  }

  /**
   * Pushes queued telemetry to the backend. Safe to call anytime —
   * failures are swallowed so offline usage is unaffected.
   */
  static async flushTelemetry(): Promise<void> {
    const state = this.loadState();
    if (state.pendingSync.length === 0) return;

    const batch = state.pendingSync;
    try {
      const res = await fetch(`${API_BASE}/api/sync/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: state.studentId, telemetryBatch: batch }),
      });
      if (res.ok) {
        // Only drop the batch we sent (new attempts may have arrived meanwhile)
        const latest = this.loadState();
        latest.pendingSync = latest.pendingSync.slice(batch.length);
        this.saveState(latest);
      }
    } catch {
      // Offline — keep the queue for next launch
    }
  }

  /** Pull server-side mastery map (useful after payment / on another device). */
  static async syncFromServer(): Promise<UserStorageState | null> {
    const state = this.loadState();
    try {
      const res = await fetch(`${API_BASE}/api/student/${state.studentId}/mastery`);
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.masteryMap) {
        state.masteryMap = { ...state.masteryMap, ...data.masteryMap };
        this.saveState(state);
        return state;
      }
    } catch {
      // offline — ignore
    }
    return null;
  }
}
