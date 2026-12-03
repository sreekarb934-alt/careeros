import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  geminiApiKey: string | null;
  geminiModel: string;
  useFirestore: boolean;
  firestoreProjectId: string | null;
  firestoreCollection: string;
  firebaseServiceAccountJson: string | null;
}

export const config: ServerConfig = {
  port: Number(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || null,
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
  useFirestore: process.env.USE_FIRESTORE === 'true',
  firestoreProjectId: process.env.FIRESTORE_PROJECT_ID?.trim() || null,
  firestoreCollection: process.env.FIRESTORE_COLLECTION?.trim() || 'nextpath_sessions',
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() || null,
};
