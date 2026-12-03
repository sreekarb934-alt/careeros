import { config } from '../../config/env.js';
import { DemoAIProvider } from './demoProvider.js';
import { GeminiAIProvider } from './geminiProvider.js';
import type { CareerAIService } from './types.js';

export function createAIService(): CareerAIService {
  if (config.geminiApiKey) {
    return new GeminiAIProvider(config.geminiApiKey, config.geminiModel);
  }
  return new DemoAIProvider();
}

export const aiService = createAIService();
