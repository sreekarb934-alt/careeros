import { Router } from 'express';
import { config } from '../config/env.js';
import { createDemoWorkspace, createEmptyWorkspace } from '../data/demoStudent.js';
import { normalizeStudentProfile } from '../data/indianEducation.js';
import { rankOpportunitiesForStudent } from '../data/opportunities.js';
import { aiService } from '../services/ai/index.js';
import { storageProvider } from '../services/persistence/index.js';
import type { CareerRecommendation, StudentProfile, StudentWorkspace } from '../types/domain.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiMode: aiService.providerType,
    geminiConfigured: Boolean(config.geminiApiKey),
    persistenceMode: storageProvider.mode,
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId || sessionId.length > 100) {
      res.status(400).json({ error: 'Invalid sessionId' });
      return;
    }
    const existing = await storageProvider.getSession(sessionId);
    if (existing) {
      res.json({
        ...existing,
        profile: normalizeStudentProfile(existing.profile),
      });
      return;
    }
    const fresh = createEmptyWorkspace(sessionId);
    await storageProvider.saveSession(fresh);
    res.json(fresh);
  } catch (err) {
    console.error('[API] GET /session error:', err);
    res.status(500).json({ error: 'Failed to load student session' });
  }
});

apiRouter.put('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const body = req.body as Partial<StudentWorkspace>;
    if (!sessionId || !body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid workspace payload' });
      return;
    }
    const empty = createEmptyWorkspace(sessionId);
    const workspace: StudentWorkspace = {
      ...empty,
      ...body,
      profile: normalizeStudentProfile(body.profile ?? empty.profile),
      sessionId,
      lastSavedAt: new Date().toISOString(),
    };
    const saved = await storageProvider.saveSession(workspace);
    res.json(saved);
  } catch (err) {
    console.error('[API] PUT /session error:', err);
    res.status(500).json({ error: 'Failed to save student session' });
  }
});

apiRouter.delete('/session/:sessionId', async (req, res) => {
  try {
    await storageProvider.deleteSession(req.params.sessionId);
    res.json({ ok: true });
  } catch (err) {
    console.error('[API] DELETE /session error:', err);
    res.status(500).json({ error: 'Failed to delete student session' });
  }
});

apiRouter.post('/demo/load', async (req, res) => {
  try {
    const sessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
        ? req.body.sessionId.trim()
        : `demo-${Date.now()}`;
    const demo = createDemoWorkspace(sessionId);
    const saved = await storageProvider.saveSession(demo);
    res.json(saved);
  } catch (err) {
    console.error('[API] POST /demo/load error:', err);
    res.status(500).json({ error: 'Failed to load demo student' });
  }
});

apiRouter.post('/ai/careers', async (req, res) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    if (!profile || typeof profile.name !== 'string') {
      res.status(400).json({ error: 'Valid student profile is required' });
      return;
    }
    const result = await aiService.generateCareers(profile);
    res.json(result);
  } catch (err) {
    console.error('[API] POST /ai/careers error:', err);
    res.status(500).json({ error: 'Failed to generate career recommendations' });
  }
});

apiRouter.post('/ai/roadmap', async (req, res) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    const career = req.body?.career as CareerRecommendation | undefined;
    if (!profile || !career || !career.title) {
      res.status(400).json({ error: 'Profile and selected career are required' });
      return;
    }
    const roadmap = await aiService.generateRoadmap(profile, career);
    res.json(roadmap);
  } catch (err) {
    console.error('[API] POST /ai/roadmap error:', err);
    res.status(500).json({ error: 'Failed to generate career roadmap' });
  }
});

apiRouter.post('/ai/learning-plan', async (req, res) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    const career = req.body?.career as CareerRecommendation | undefined;
    if (!profile || !career || !career.title) {
      res.status(400).json({ error: 'Profile and selected career are required' });
      return;
    }
    const plan = await aiService.generateLearningPlan(profile, career);
    res.json(plan);
  } catch (err) {
    console.error('[API] POST /ai/learning-plan error:', err);
    res.status(500).json({ error: 'Failed to generate learning plan' });
  }
});

apiRouter.post('/ai/projects', async (req, res) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    const career = req.body?.career as CareerRecommendation | undefined;
    const missingSkills = Array.isArray(req.body?.missingSkills)
      ? req.body.missingSkills.map(String)
      : career?.missingSkills ?? [];
    if (!profile || !career || !career.title) {
      res.status(400).json({ error: 'Profile and selected career are required' });
      return;
    }
    const result = await aiService.generateProjects(profile, career, missingSkills);
    res.json(result);
  } catch (err) {
    console.error('[API] POST /ai/projects error:', err);
    res.status(500).json({ error: 'Failed to generate project recommendations' });
  }
});

apiRouter.post('/opportunities', (req, res) => {
  try {
    const profile = (req.body?.profile as StudentProfile | null) ?? null;
    const selectedCareerTitle =
      typeof req.body?.selectedCareerTitle === 'string' ? req.body.selectedCareerTitle : null;
    const ranked = rankOpportunitiesForStudent(profile, selectedCareerTitle);
    res.json({
      opportunities: ranked,
      dataNotice:
        'Sample opportunities for demonstration. Live external feeds are not connected; verify official organizer deadlines before applying.',
    });
  } catch (err) {
    console.error('[API] POST /opportunities error:', err);
    res.status(500).json({ error: 'Failed to rank opportunities' });
  }
});

apiRouter.post('/ai/chat', async (req, res) => {
  const workspace = req.body?.workspace as StudentWorkspace | undefined;
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!workspace || !message) {
    res.status(400).json({ error: 'Workspace context and message are required' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const result = await aiService.streamChat(workspace, message, (chunk) => {
      sendEvent('chunk', { text: chunk });
    });
    sendEvent('done', result);
    res.end();
  } catch (err) {
    console.error('[API] POST /ai/chat error:', err);
    sendEvent('error', { message: 'Unable to complete AI Career Agent response.' });
    res.end();
  }
});

apiRouter.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});
