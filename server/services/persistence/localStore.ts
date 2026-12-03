import fs from 'node:fs/promises';
import path from 'node:path';
import type { StudentWorkspace } from '../../types/domain.js';
import type { StorageProvider } from './types.js';

export class LocalJsonStorageProvider implements StorageProvider {
  public readonly mode = 'local' as const;
  private readonly filePath: string;
  private cache: Map<string, StudentWorkspace> = new Map();
  private loaded = false;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir = path.resolve(process.cwd(), 'data')) {
    this.filePath = path.join(dataDir, 'sessions.json');
  }

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    try {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, StudentWorkspace>;
      for (const [key, value] of Object.entries(parsed)) {
        this.cache.set(key, value);
      }
    } catch {
      // File doesn't exist yet or is empty; initialize clean store.
      this.cache = new Map();
    }
    this.loaded = true;
  }

  private async flush(): Promise<void> {
    const obj: Record<string, StudentWorkspace> = {};
    for (const [k, v] of this.cache.entries()) {
      obj[k] = v;
    }
    const serialized = JSON.stringify(obj, null, 2);
    const tmpPath = `${this.filePath}.tmp`;
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(tmpPath, serialized, 'utf-8');
    await fs.rename(tmpPath, this.filePath);
  }

  public async getSession(sessionId: string): Promise<StudentWorkspace | null> {
    await this.ensureLoaded();
    return this.cache.get(sessionId) ?? null;
  }

  public async saveSession(workspace: StudentWorkspace): Promise<StudentWorkspace> {
    await this.ensureLoaded();
    const updated: StudentWorkspace = {
      ...workspace,
      lastSavedAt: new Date().toISOString(),
    };
    this.cache.set(updated.sessionId, updated);
    this.writeQueue = this.writeQueue.then(() => this.flush()).catch((err) => {
      console.error('[LocalJsonStorageProvider] Flush error:', err);
    });
    await this.writeQueue;
    return updated;
  }

  public async deleteSession(sessionId: string): Promise<void> {
    await this.ensureLoaded();
    this.cache.delete(sessionId);
    this.writeQueue = this.writeQueue.then(() => this.flush()).catch((err) => {
      console.error('[LocalJsonStorageProvider] Delete flush error:', err);
    });
    await this.writeQueue;
  }
}
