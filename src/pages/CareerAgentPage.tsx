import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BotMessageSquare,
  Check,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useNextPath } from '../context/NextPathContext';
import { formatIndianEducationSummary } from '../data/indianEducation';
import { apiClient } from '../services/apiClient';
import type { AIProviderType, ChatMessage } from '../types/domain';
import { GlassCard } from '../components/common/GlassCard';
import { ProviderBadge } from '../components/common/ProviderBadge';

const SUGGESTED_PROMPTS = [
  'What should I focus on this week?',
  'Am I ready for an internship?',
  'Analyze my skill gaps.',
  'Suggest a project for my career goal.',
  'Update my roadmap.',
  'I am in Class 10. What stream should I choose?',
  'I am in Intermediate 2nd Year. Which degree should I choose?',
];

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1.5" />;

        // Format inline **bold** and `code`
        const formatInline = (str: string) => {
          const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
          return parts.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={idx} className="font-semibold text-white">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={idx}
                  className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-cyan-200"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return <React.Fragment key={idx}>{part}</React.Fragment>;
          });
        };

        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <span>{formatInline(trimmed.replace(/^[-*]\s+/, ''))}</span>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="font-mono text-xs font-bold text-violet-300 mt-0.5">
                {numMatch?.[1]}
              </span>
              <span>{formatInline(numMatch?.[2] ?? trimmed)}</span>
            </div>
          );
        }

        return <p key={i}>{formatInline(trimmed)}</p>;
      })}
    </div>
  );
}

export const CareerAgentPage: React.FC = () => {
  const {
    workspace,
    selectedCareer,
    health,
    setChatHistory,
    confirmProposedAction,
    dismissProposedAction,
    notify,
  } = useNextPath();

  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const history = workspace?.chatHistory ?? [];

  const contextSummary = useMemo(() => {
    const ms = workspace?.roadmap?.milestones ?? [];
    const done = ms.filter((m) => m.status === 'completed').length;
    const pct = ms.length > 0 ? Math.round((done / ms.length) * 100) : 0;
    const savedProjs = (workspace?.projects ?? []).filter(
      (p) => p.savedToRoadmap || p.portfolioStatus !== 'suggested'
    ).length;
    return {
      career: selectedCareer?.title ?? 'Not selected yet',
      roadmapPct: pct,
      skillsCount: workspace?.profile.currentSkills.length ?? 0,
      savedProjs,
    };
  }, [selectedCareer?.title, workspace]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length, streamingContent]);

  const sendMessage = async (textOverride?: string) => {
    const messageText = (textOverride ?? input).trim();
    if (!messageText || !workspace || isStreaming) return;

    setError(null);
    if (!textOverride) setInput('');

    const userMsg: ChatMessage = {
      id: `chat-u-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    };

    const nextWorkspaceSnapshot = {
      ...workspace,
      chatHistory: [...workspace.chatHistory, userMsg],
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setIsStreaming(true);
    setStreamingContent('');

    try {
      const result = await apiClient.streamAgentChat(
        nextWorkspaceSnapshot,
        messageText,
        (chunk) => {
          setStreamingContent((prev) => prev + chunk);
        }
      );

      const assistantMsg: ChatMessage = {
        id: `chat-a-${Date.now()}`,
        role: 'assistant',
        content: result.content,
        timestamp: new Date().toISOString(),
        aiProvider: result.aiProvider as AIProviderType,
        proposedAction: result.proposedAction,
      };
      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError((err as Error).message || 'Failed to reach AI Career Agent.');
      notify('Agent request failed', (err as Error).message, 'error');
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] flex-col gap-4">
      {/* Header + Live Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white">NEXTPATH AI Career Agent</h1>
            <ProviderBadge provider={health?.aiMode ?? 'demo'} />
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Context:{' '}
            <span className="text-slate-200">
              {workspace ? formatIndianEducationSummary(workspace.profile) : 'India'}
            </span>{' '}
            · <span className="text-slate-200">{contextSummary.career}</span> · Roadmap{' '}
            <span className="font-mono text-cyan-300">{contextSummary.roadmapPct}%</span> ·{' '}
            {contextSummary.skillsCount} skills · {contextSummary.savedProjs} portfolio builds
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setChatHistory(() => [])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400 hover:border-rose-500/40 hover:text-rose-200 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Conversation
          </button>
        )}
      </div>

      {/* Chat Transcript Container */}
      <GlassCard padding="none" className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {history.length === 0 && !isStreaming && (
            <div className="mx-auto max-w-xl py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
                <BotMessageSquare className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-white">
                Your Personal Career Strategist is Ready
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Ask anything about your skill gaps, internship readiness, weekly planning, project
                choices, or roadmap adjustments. Every answer uses your live NEXTPATH workspace.
              </p>
            </div>
          )}

          {history.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3.5 sm:max-w-[78%] ${
                    isUser
                      ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-lg shadow-indigo-950/40'
                      : 'border border-slate-800 bg-slate-950/75 text-slate-200'
                  }`}
                >
                  {!isUser && (
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        NEXTPATH Strategist
                      </span>
                      <ProviderBadge provider={msg.aiProvider} compact />
                    </div>
                  )}

                  {isUser ? (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  ) : (
                    renderFormattedText(msg.content)
                  )}

                  {/* Confirmable Proposed Action Card */}
                  {msg.proposedAction && (
                    <div className="mt-3 rounded-xl border border-violet-400/30 bg-violet-500/10 p-3">
                      <div className="text-xs font-semibold text-violet-200">
                        Proposed Workspace Action
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300">{msg.proposedAction.summary}</p>
                      {msg.proposedAction.status === 'pending' ? (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => confirmProposedAction(msg.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {msg.proposedAction.label}
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissProposedAction(msg.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            Dismiss
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 text-[11px] font-medium text-emerald-300">
                          {msg.proposedAction.status === 'confirmed'
                            ? '✓ Applied to your workspace'
                            : 'Dismissed'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Streaming Indicator / Live Draft */}
          {isStreaming && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl border border-cyan-500/30 bg-slate-950/80 px-4 py-3.5 text-slate-200 sm:max-w-[78%]">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-cyan-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Thinking with your profile & roadmap...
                </div>
                {streamingContent ? (
                  renderFormattedText(streamingContent)
                ) : (
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.3s]" />
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts & Input Bar */}
        <div className="border-t border-slate-800/80 bg-slate-950/80 p-3 sm:p-4">
          <div className="mb-2.5 flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isStreaming}
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1 text-xs text-slate-300 transition hover:border-violet-400/50 hover:text-white disabled:opacity-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder="Ask about your roadmap, weekly priorities, skill gaps, or internship readiness..."
              className="flex-1 rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </GlassCard>
    </div>
  );
};
