import React from 'react';
import {
  Calculator,
  MessageSquare,
  Plus,
  Trash2,
  X,
  TrendingUp,
} from 'lucide-react';
import type { ChatSession, WorkspaceView } from '../types';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  onDeleteSession: (sessionId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  mobileOpen,
  onCloseMobile,
}) => {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="FinQ navigation and chat history"
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] shrink-0 flex-col bg-[#0A1628] text-slate-100 transition-transform duration-200 md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              FinQ
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Primary New Chat button + Workspace Nav */}
        <div className="space-y-4 border-b border-white/10 p-4">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onSelectView('chat');
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Chat</span>
          </button>

          <nav aria-label="Workspace modes" className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectView('chat');
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeView === 'chat'
                  ? 'bg-white/12 text-white'
                  : 'text-slate-300 hover:bg-white/6 hover:text-white'
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>AI Finance Chat</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectView('calculators');
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeView === 'calculators'
                  ? 'bg-white/12 text-white'
                  : 'text-slate-300 hover:bg-white/6 hover:text-white'
              }`}
            >
              <Calculator className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>Finance Calculators</span>
            </button>
          </nav>
        </div>

        {/* Chat History */}
        <div className="flex min-h-0 flex-1 flex-col px-3 py-4">
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 className="text-xs font-semibold tracking-wide text-slate-400">
              Chat History
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {sessions.length}
            </span>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId && activeView === 'chat';
              return (
                <div
                  key={session.id}
                  className={`group flex items-center gap-1 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#152847] text-white'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSession(session.id);
                      onSelectView('chat');
                      onCloseMobile();
                    }}
                    className="min-w-0 flex-1 px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    <p className="truncate text-sm font-medium">{session.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {session.messages.length} msgs · {formatRelativeDate(session.updatedAt)}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label={`Delete conversation ${session.title}`}
                    title="Delete conversation"
                    className="mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-80 transition-colors hover:bg-rose-500/20 hover:text-rose-300 focus-visible:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer note */}
        <div className="border-t border-white/10 px-5 py-3.5 text-xs text-slate-400">
          <p className="font-medium text-slate-200">Finance-Only Assistant</p>
          <p className="mt-0.5 leading-relaxed">
            Educational guidance only. Not certified financial advice.
          </p>
        </div>
      </aside>
    </>
  );
};
