import { useEffect, useState } from 'react';
import { Menu, Calculator, MessageSquare } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { CalculatorsView } from './components/CalculatorsView';
import type { ChatMessage, ChatSession, WorkspaceView } from './types';

const STORAGE_KEY = 'finq_chat_sessions_v1';

function createSession(title = 'New Finance Chat'): ChatSession {
  const now = Date.now();
  return {
    id: `chat-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function loadSavedSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createSession()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to clean initial session if storage is unavailable
  }
  return [createSession()];
}

function deriveSessionTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'New Finance Chat';
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSavedSessions());
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const initial = loadSavedSessions();
    return initial[0].id;
  });
  const [activeView, setActiveView] = useState<WorkspaceView>('chat');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [groqConfigured, setGroqConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore quota errors
    }
  }, [sessions]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.groqConfigured === 'boolean') {
          setGroqConfigured(data.groqConfigured);
        }
      })
      .catch(() => {
        if (active) setGroqConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];

  const handleNewChat = () => {
    // Reuse current empty session if already on a blank chat
    if (activeSession && activeSession.messages.length === 0) {
      setActiveView('chat');
      return;
    }
    const fresh = createSession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setActiveView('chat');
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const fresh = createSession();
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (sessionId === activeSessionId) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearConversation = () => {
    if (!activeSession || isSending) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, title: 'New Finance Chat', messages: [], updatedAt: Date.now() }
          : s
      )
    );
  };

  const dispatchChatRequest = async (
    targetSessionId: string,
    userPrompt: string,
    historyForRequest: { role: 'user' | 'assistant'; content: string }[]
  ) => {
    setIsSending(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userPrompt,
          history: historyForRequest,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMsg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          content:
            typeof data.error === 'string'
              ? data.error
              : 'Unable to fetch a response from the FinQ server right now.',
          createdAt: Date.now(),
          error: true,
        };
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, messages: [...s.messages, errorMsg], updatedAt: Date.now() }
              : s
          )
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: String(data.reply ?? ''),
        createdAt: Date.now(),
        refused: Boolean(data.refused),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: [...s.messages, assistantMsg], updatedAt: Date.now() }
            : s
        )
      );
    } catch {
      const netErrMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        content: 'Network error while contacting the FinQ server. Please retry.',
        createdAt: Date.now(),
        error: true,
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? { ...s, messages: [...s.messages, netErrMsg], updatedAt: Date.now() }
            : s
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMessage = (text: string) => {
    if (!activeSession || isSending) return;
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: text,
      createdAt: Date.now(),
    };

    const historyForRequest = activeSession.messages
      .filter((m) => !m.error)
      .map((m) => ({ role: m.role, content: m.content }));

    const nextTitle =
      activeSession.messages.length === 0
        ? deriveSessionTitle(text)
        : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: nextTitle,
              messages: [...s.messages, userMessage],
              updatedAt: Date.now(),
            }
          : s
      )
    );

    void dispatchChatRequest(activeSession.id, text, historyForRequest);
  };

  const handleRegenerateMessage = (assistantMessageId: string) => {
    if (!activeSession || isSending) return;
    const msgIndex = activeSession.messages.findIndex((m) => m.id === assistantMessageId);
    if (msgIndex <= 0) return;

    // Find preceding user message
    let userIndex = msgIndex - 1;
    while (userIndex >= 0 && activeSession.messages[userIndex].role !== 'user') {
      userIndex -= 1;
    }
    if (userIndex < 0) return;

    const targetPrompt = activeSession.messages[userIndex].content;
    const truncated = activeSession.messages.slice(0, userIndex + 1);
    const historyForRequest = truncated
      .slice(0, -1)
      .filter((m) => !m.error)
      .map((m) => ({ role: m.role, content: m.content }));

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, messages: truncated, updatedAt: Date.now() }
          : s
      )
    );

    void dispatchChatRequest(activeSession.id, targetPrompt, historyForRequest);
  };

  const handleAskFromCalculator = (prompt: string) => {
    setActiveView('chat');
    if (activeSession.messages.length > 0) {
      const fresh = createSession(deriveSessionTitle(prompt));
      const userMessage: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        content: prompt,
        createdAt: Date.now(),
      };
      fresh.messages = [userMessage];
      setSessions((prev) => [fresh, ...prev]);
      setActiveSessionId(fresh.id);
      void dispatchChatRequest(fresh.id, prompt, []);
    } else {
      handleSendMessage(prompt);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        sessions={sessions}
        activeSessionId={activeSession.id}
        onSelectSession={setActiveSessionId}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean single-row Top Bar */}
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="font-display truncate text-base font-bold text-[#0A1628] sm:hidden">
                FinQ
              </p>
              <p className="font-display hidden truncate text-base font-bold text-[#0A1628] sm:block">
                {activeView === 'chat' ? activeSession.title : 'Finance Calculators'}
              </p>
              <p className="hidden text-xs text-slate-500 sm:block">
                FinQ · Your Smart AI Finance Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('chat')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'chat'
                  ? 'bg-white text-[#0A1628] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('calculators')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'calculators'
                  ? 'bg-white text-[#0A1628] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Calculators</span>
            </button>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          {activeView === 'chat' ? (
            <ChatView
              session={activeSession}
              isSending={isSending}
              groqConfigured={groqConfigured}
              onSendMessage={handleSendMessage}
              onRegenerateMessage={handleRegenerateMessage}
              onClearConversation={handleClearConversation}
              onOpenCalculators={() => setActiveView('calculators')}
            />
          ) : (
            <CalculatorsView onAskFinQ={handleAskFromCalculator} />
          )}
        </main>
      </div>
    </div>
  );
}
