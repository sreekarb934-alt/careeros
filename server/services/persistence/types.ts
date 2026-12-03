import type { StudentWorkspace } from '../../types/domain.js';

export interface StorageProvider {
  readonly mode: 'firestore' | 'local';
  getSession(sessionId: string): Promise<StudentWorkspace | null>;
  saveSession(workspace: StudentWorkspace): Promise<StudentWorkspace>;
  deleteSession(sessionId: string): Promise<void>;
}
