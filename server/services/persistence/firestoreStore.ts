import crypto from 'node:crypto';
import type { StudentWorkspace } from '../../types/domain.js';
import type { StorageProvider } from './types.js';
import { LocalJsonStorageProvider } from './localStore.js';

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

/**
 * Lightweight Firestore REST storage provider using Node's native crypto & fetch.
 * Automatically falls back to local JSON persistence if Firestore is unavailable.
 */
export class FirestoreStorageProvider implements StorageProvider {
  public readonly mode = 'firestore' as const;
  private readonly projectId: string;
  private readonly collection: string;
  private readonly serviceAccount: ServiceAccount | null;
  private readonly fallback = new LocalJsonStorageProvider();
  private cachedToken: { token: string; expiresAt: number } | null = null;

  constructor(options: {
    projectId: string;
    collection: string;
    serviceAccountJson: string | null;
  }) {
    this.projectId = options.projectId;
    this.collection = options.collection;
    this.serviceAccount = options.serviceAccountJson
      ? (JSON.parse(options.serviceAccountJson) as ServiceAccount)
      : null;
  }

  private async getAccessToken(): Promise<string> {
    if (this.cachedToken && Date.now() < this.cachedToken.expiresAt - 60_000) {
      return this.cachedToken.token;
    }

    if (this.serviceAccount) {
      const now = Math.floor(Date.now() / 1000);
      const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
      const claim = Buffer.from(
        JSON.stringify({
          iss: this.serviceAccount.client_email,
          scope: 'https://www.googleapis.com/auth/datastore',
          aud: 'https://oauth2.googleapis.com/token',
          exp: now + 3600,
          iat: now,
        })
      ).toString('base64url');
      const signer = crypto.createSign('RSA-SHA256');
      signer.update(`${header}.${claim}`);
      const signature = signer.sign(this.serviceAccount.private_key, 'base64url');
      const jwt = `${header}.${claim}.${signature}`;

      const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt,
        }),
      });
      if (!res.ok) throw new Error(`OAuth token exchange failed: ${res.status}`);
      const data = (await res.json()) as { access_token: string; expires_in: number };
      this.cachedToken = {
        token: data.access_token,
        expiresAt: Date.now() + data.expires_in * 1000,
      };
      return data.access_token;
    }

    // Cloud Run / GCE Metadata server for Application Default Credentials
    const metaRes = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      { headers: { 'Metadata-Flavor': 'Google' } }
    );
    if (!metaRes.ok) throw new Error(`Metadata token unavailable: ${metaRes.status}`);
    const metaData = (await metaRes.json()) as { access_token: string; expires_in: number };
    this.cachedToken = {
      token: metaData.access_token,
      expiresAt: Date.now() + metaData.expires_in * 1000,
    };
    return metaData.access_token;
  }

  private docUrl(sessionId: string): string {
    const safeId = encodeURIComponent(sessionId);
    return `https://firestore.googleapis.com/v1/projects/${this.projectId}/databases/(default)/documents/${this.collection}/${safeId}`;
  }

  public async getSession(sessionId: string): Promise<StudentWorkspace | null> {
    try {
      const token = await this.getAccessToken();
      const res = await fetch(this.docUrl(sessionId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Firestore GET failed: ${res.status}`);
      const doc = (await res.json()) as { fields?: { payload?: { stringValue?: string } } };
      const raw = doc.fields?.payload?.stringValue;
      return raw ? (JSON.parse(raw) as StudentWorkspace) : null;
    } catch (err) {
      console.warn('[FirestoreStorageProvider] Falling back to local store on getSession:', err);
      return this.fallback.getSession(sessionId);
    }
  }

  public async saveSession(workspace: StudentWorkspace): Promise<StudentWorkspace> {
    const updated: StudentWorkspace = {
      ...workspace,
      lastSavedAt: new Date().toISOString(),
    };
    try {
      const token = await this.getAccessToken();
      const res = await fetch(`${this.docUrl(updated.sessionId)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: {
            payload: { stringValue: JSON.stringify(updated) },
            updatedAt: { stringValue: updated.lastSavedAt },
          },
        }),
      });
      if (!res.ok) throw new Error(`Firestore PATCH failed: ${res.status}`);
      return updated;
    } catch (err) {
      console.warn('[FirestoreStorageProvider] Falling back to local store on saveSession:', err);
      return this.fallback.saveSession(updated);
    }
  }

  public async deleteSession(sessionId: string): Promise<void> {
    try {
      const token = await this.getAccessToken();
      await fetch(this.docUrl(sessionId), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.warn('[FirestoreStorageProvider] Falling back to local store on deleteSession:', err);
      await this.fallback.deleteSession(sessionId);
    }
  }
}
