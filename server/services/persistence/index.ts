import { config } from '../../config/env.js';
import { FirestoreStorageProvider } from './firestoreStore.js';
import { LocalJsonStorageProvider } from './localStore.js';
import type { StorageProvider } from './types.js';

export function createStorageProvider(): StorageProvider {
  if (config.useFirestore && config.firestoreProjectId) {
    try {
      return new FirestoreStorageProvider({
        projectId: config.firestoreProjectId,
        collection: config.firestoreCollection,
        serviceAccountJson: config.firebaseServiceAccountJson,
      });
    } catch (err) {
      console.warn('[Persistence] Failed to initialize Firestore, using local JSON persistence:', err);
    }
  }
  return new LocalJsonStorageProvider();
}

export const storageProvider = createStorageProvider();
