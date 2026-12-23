import type {
  PersistedDeliberationState,
  QuestionResponse,
  TreeRingSnapshot,
} from '@/types/deliberation';

export interface DeliberationRepository {
  loadState(): PersistedDeliberationState;
  saveDraftResponses(drafts: Record<string, QuestionResponse>): void;
  appendSnapshot(snapshot: TreeRingSnapshot): readonly TreeRingSnapshot[];
  replaceWithDemoLedger(
    drafts: Record<string, QuestionResponse>,
    demoSnapshots: readonly TreeRingSnapshot[]
  ): PersistedDeliberationState;
  clearLocalSession(): PersistedDeliberationState;
}

export const STORAGE_KEY = 'tdpp:v1:deliberation-state';

function createEmptyState(): PersistedDeliberationState {
  return {
    schemaVersion: 1,
    drafts: {},
    snapshots: Object.freeze([]),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Local-first persistence repository backed by localStorage.
 * Enforces append-only immutability on committed TreeRingSnapshots:
 * prior rings are never mutated or overwritten in place.
 */
export class LocalStorageDeliberationRepository implements DeliberationRepository {
  private readonly key: string;

  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  private getStorage(): Storage | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  private writeState(state: PersistedDeliberationState): void {
    const storage = this.getStorage();
    if (!storage) return;
    try {
      storage.setItem(this.key, JSON.stringify(state));
    } catch {
      // Ignore quota/privacy-mode errors gracefully
    }
  }

  loadState(): PersistedDeliberationState {
    const storage = this.getStorage();
    if (!storage) return createEmptyState();

    try {
      const raw = storage.getItem(this.key);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw) as Partial<PersistedDeliberationState>;
      if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
        return createEmptyState();
      }
      const drafts =
        parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {};
      const snapshots = Array.isArray(parsed.snapshots)
        ? Object.freeze(parsed.snapshots.map((s) => Object.freeze({ ...s })))
        : Object.freeze([]);
      return {
        schemaVersion: 1,
        drafts,
        snapshots,
        updatedAt:
          typeof parsed.updatedAt === 'string'
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    } catch {
      return createEmptyState();
    }
  }

  saveDraftResponses(drafts: Record<string, QuestionResponse>): void {
    const current = this.loadState();
    this.writeState({
      schemaVersion: 1,
      drafts,
      snapshots: current.snapshots,
      updatedAt: new Date().toISOString(),
    });
  }

  appendSnapshot(snapshot: TreeRingSnapshot): readonly TreeRingSnapshot[] {
    const current = this.loadState();
    // Append-only: never overwrite or splice an existing TreeRingSnapshot
    const nextSnapshots = Object.freeze([
      ...current.snapshots,
      Object.freeze({ ...snapshot }),
    ]);
    this.writeState({
      schemaVersion: 1,
      drafts: current.drafts,
      snapshots: nextSnapshots,
      updatedAt: new Date().toISOString(),
    });
    return nextSnapshots;
  }

  replaceWithDemoLedger(
    drafts: Record<string, QuestionResponse>,
    demoSnapshots: readonly TreeRingSnapshot[]
  ): PersistedDeliberationState {
    const nextState: PersistedDeliberationState = {
      schemaVersion: 1,
      drafts,
      snapshots: Object.freeze(demoSnapshots.map((s) => Object.freeze({ ...s }))),
      updatedAt: new Date().toISOString(),
    };
    this.writeState(nextState);
    return nextState;
  }

  clearLocalSession(): PersistedDeliberationState {
    const empty = createEmptyState();
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.removeItem(this.key);
      } catch {
        // Ignore storage errors
      }
    }
    return empty;
  }
}
