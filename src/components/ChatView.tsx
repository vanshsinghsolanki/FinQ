import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  Eraser,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  Calculator,
} from 'lucide-react';
import type { ChatMessage, ChatSession } from '../types';
import { MarkdownMessage } from './MarkdownMessage';

export const SUGGESTED_FINANCE_QUESTIONS: string[] = [
  'How does compound interest work?',
  'Calculate EMI for a ₹5 lakh loan.',
  'What is the difference between SIP and lump sum?',
  'How can I create a monthly budget?',
  'Explain credit scores.',
  'What is an emergency fund?',
];

interface ChatViewProps {
  session: ChatSession;
  isSending: boolean;
  groqConfigured: boolean | null;
  onSendMessage: (text: string) => void;
  onRegenerateMessage: (assistantMessageId: string) => void;
  onClearConversation: () => void;
  onOpenCalculators: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  session,
  isSending,
  groqConfigured,
  onSendMessage,
  onRegenerateMessage,
  onClearConversation,
  onOpenCalculators,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.messages.length, isSending]);

  const handleCopy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      setTimeout(() => {
        setCopiedId((current) => (current === message.id ? null : current));
      }, 2000);
    } catch {
      // Fallback if clipboard permission is unavailable
      setCopiedId(null);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setValidationError('Please enter a finance-related question before sending.');
      return;
    }
    if (trimmed.length > 2000) {
      setValidationError('Message must be 2,000 characters or fewer.');
      return;
    }
    if (isSending) return;

    setValidationError(null);
    setInput('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
      {/* Sub-toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 sm:px-8">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>Finance-only mode · Qwen3 via Groq</span>
          {groqConfigured === false && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-amber-700">
                GROQ_API_KEY not set on server
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCalculators}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <Calculator className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Open Calculators</span>
          </button>

          {session.messages.length > 0 && (
            <button
              type="button"
              onClick={onClearConversation}
              disabled={isSending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Conversation</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Message Area */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {session.messages.length === 0 ? (
            <div className="py-6 sm:py-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wide text-emerald-700">
                  FinQ Financial Intelligence
                </p>
                <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A1628] sm:text-4xl [text-wrap:balance]">
                  Your Smart AI Finance Assistant.
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  Ask clear questions about budgeting, savings, loans, EMIs, credit scores,
                  mutual funds, SIPs, insurance, taxation, or financial mathematics. Off-topic
                  non-finance queries are politely declined.
                </p>
              </div>

              {groqConfigured === false && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm text-amber-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Server Groq API key required for live AI replies</p>
                    <p className="mt-0.5 text-amber-800">
                      Add <code className="font-mono text-xs">GROQ_API_KEY</code> to your server
                      environment or AI Studio Secrets to activate live Qwen3 responses. Finance
                      calculators and server-side off-topic filtering work immediately.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="font-display text-sm font-semibold text-[#0A1628]">
                  Suggested Finance Questions
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SUGGESTED_FINANCE_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => onSendMessage(question)}
                      disabled={isSending}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left text-sm font-medium text-slate-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50/40 hover:text-[#0A1628] focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50"
                    >
                      <span>{question}</span>
                      <ArrowUp
                        className="h-4 w-4 shrink-0 rotate-45 text-slate-400 transition-colors group-hover:text-emerald-600"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5" aria-live="polite">
              {session.messages.map((message) => {
                const isUser = message.role === 'user';
                if (isUser) {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl bg-[#0A1628] px-5 py-3.5 text-[15px] leading-relaxed text-white sm:max-w-[75%]">
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={message.id} className="flex justify-start">
                    <div
                      className={`w-full max-w-[92%] rounded-2xl border bg-white p-5 sm:max-w-[85%] ${
                        message.error
                          ? 'border-rose-200 bg-rose-50/40'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-display font-semibold text-[#0A1628]">FinQ</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {message.error
                              ? 'Service notice'
                              : message.refused
                                ? 'Finance-only guardrail'
                                : 'Qwen3 Finance Response'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(message)}
                            aria-label="Copy response"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
                          >
                            {copiedId === message.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onRegenerateMessage(message.id)}
                            disabled={isSending}
                            aria-label="Regenerate response"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{message.error ? 'Retry' : 'Regenerate'}</span>
                          </button>
                        </div>
                      </div>

                      {message.error ? (
                        <div className="flex items-start gap-2.5 text-sm text-rose-800">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                          <p>{message.content}</p>
                        </div>
                      ) : (
                        <MarkdownMessage content={message.content} />
                      )}
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex justify-start">
                  <div className="w-full max-w-[85%] rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-display font-semibold text-[#0A1628]">FinQ</span>
                      <span aria-hidden="true">·</span>
                      <span>Analyzing financial query...</span>
                    </div>
                    <div className="space-y-2.5 animate-pulse">
                      <div className="h-3.5 w-3/4 rounded bg-slate-200" />
                      <div className="h-3.5 w-full rounded bg-slate-200" />
                      <div className="h-3.5 w-2/3 rounded bg-slate-200" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-8">
        <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
          {validationError && (
            <p role="alert" className="mb-2 text-xs font-medium text-rose-700">
              {validationError}
            </p>
          )}
          <div className="flex items-end gap-3 rounded-xl border border-slate-300 bg-white p-2.5 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/15">
            <label htmlFor="finq-chat-input" className="sr-only">
              Ask a finance-related question
            </label>
            <textarea
              id="finq-chat-input"
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask FinQ about budgeting, EMIs, SIPs, credit scores, interest, or taxes..."
              maxLength={2000}
              className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSending}
              aria-label="Send finance question"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <span>Send</span>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Never share passwords, PINs, OTPs, or banking credentials.</span>
            <span className="font-mono tabular-nums">{input.length}/2000</span>
          </div>
        </form>
      </div>
    </div>
  );
};
