import type { StudentWorkspace } from '../types/domain';

const SESSION_ID_KEY = 'nextpath_session_id_v1';
const WORKSPACE_CACHE_PREFIX = 'nextpath_workspace_v1_';

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const created = `np-${crypto.randomUUID()}`;
    localStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return 'np-local-default';
  }
}

export function loadCachedWorkspace(sessionId: string): StudentWorkspace | null {
  try {
    const raw = localStorage.getItem(`${WORKSPACE_CACHE_PREFIX}${sessionId}`);
    return raw ? (JSON.parse(raw) as StudentWorkspace) : null;
  } catch {
    return null;
  }
}

export function saveCachedWorkspace(workspace: StudentWorkspace): void {
  try {
    localStorage.setItem(`${WORKSPACE_CACHE_PREFIX}${workspace.sessionId}`, JSON.stringify(workspace));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function clearCachedWorkspace(sessionId: string): void {
  try {
    localStorage.removeItem(`${WORKSPACE_CACHE_PREFIX}${sessionId}`);
  } catch {
    // Ignore
  }
}
