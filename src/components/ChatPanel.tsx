import React, { useEffect, useRef, useState } from 'react';
import { Send, Users, X } from 'lucide-react';
import type { ChatMessage, PlayerState } from '../shared/types';

interface ChatPanelProps {
  messages: ChatMessage[];
  players: PlayerState[];
  localUserId: string;
  onSend: (text: string) => void;
  onSelectPlayerForDuo: (userId: string) => void;
  onClose: () => void;
}

const QUICK_MESSAGES = ['Salve galera!', 'Bora dançar!', 'Som brabo DJ!', 'Quem topa dupla?'];

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  players,
  localUserId,
  onSend,
  onSelectPlayerForDuo,
  onClose,
}) => {
  const [text, setText] = useState('');
  const [tab, setTab] = useState<'chat' | 'online'>('chat');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, tab]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
    onSend(cleaned);
    setText('');
  };

  return (
    <aside className="fixed left-3 top-[68px] bottom-[170px] z-20 w-[min(330px,88vw)] bg-[#0c0e16]/95 border border-white/14 rounded-2xl flex flex-col shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-black/25">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
              tab === 'chat' ? 'bg-[#e5a93c] text-zinc-950' : 'text-zinc-300 hover:text-white'
            }`}
          >
            Chat da Sala
          </button>
          <button
            type="button"
            onClick={() => setTab('online')}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'online' ? 'bg-[#e5a93c] text-zinc-950' : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Users className="w-3 h-3" />
            Online ({players.length})
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar chat"
          className="p-1 text-zinc-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {tab === 'chat' ? (
        <>
          <div className="flex-1 overflow-y-auto club-scroll px-3 py-2.5 space-y-2 text-xs">
            {messages.length === 0 && (
              <p className="text-zinc-400 text-center py-8 leading-relaxed">
                Sala pronta para conversa.
                <br />
                Suas mensagens aparecem em balões 3D sobre seu avatar!
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className="leading-relaxed break-words">
                {m.kind === 'system' || m.kind === 'duo' || m.kind === 'emoji' ? (
                  <p
                    className={`px-2 py-1 rounded-md text-[11px] ${
                      m.kind === 'duo'
                        ? 'bg-amber-500/10 text-amber-200 border border-amber-400/20'
                        : m.kind === 'emoji'
                          ? 'bg-white/6 text-zinc-200 border border-white/10'
                          : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {m.kind === 'emoji' ? (
                      <>
                        <span className={m.isAdmin ? 'font-semibold text-amber-300' : m.isVip ? 'font-semibold text-amber-200' : 'font-semibold text-white'}>
                          {m.displayName}
                        </span>{' '}
                        {m.text}
                      </>
                    ) : (
                      m.text
                    )}
                  </p>
                ) : (
                  <div className="flex items-start gap-2">
                    <div
                      className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold mt-0.5 ${
                        m.isAdmin
                          ? 'bg-[#e5a93c] text-zinc-950'
                          : m.isVip
                            ? 'bg-amber-500/25 text-amber-200 border border-amber-400/35'
                            : 'bg-white/12 text-zinc-200'
                      }`}
                    >
                      {m.displayName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-semibold text-[11px] ${
                            m.isAdmin
                              ? 'text-amber-300'
                              : m.isVip
                                ? 'text-amber-200'
                                : 'text-zinc-100'
                          }`}
                        >
                          {m.displayName}
                          {m.isAdmin ? ' · ADM' : m.isVip ? ' · VIP' : ''}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono-num">
                          {formatTime(m.timestamp)}
                        </span>
                      </div>
                      <p className="text-zinc-200">{m.text}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="px-2.5 pt-2 flex items-center gap-1 overflow-x-auto club-scroll">
            {QUICK_MESSAGES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => onSend(phrase)}
                className="px-2 py-1 text-[10px] font-medium text-zinc-300 bg-white/6 hover:bg-white/14 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                {phrase}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="p-2.5 flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escreva no chat da balada..."
              maxLength={220}
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-black/55 border border-white/14 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="p-2 rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto club-scroll p-2.5 space-y-1.5">
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-white/6 border border-white/6 text-xs"
            >
              <div className="min-w-0 truncate">
                <span className="font-medium text-white">{p.displayName}</span>
                <span className="ml-1.5 text-[11px] text-amber-300">
                  {p.isAdmin ? 'ADM' : p.isVip ? 'VIP' : ''}
                </span>
              </div>
              {p.id !== localUserId && (
                <button
                  type="button"
                  onClick={() => onSelectPlayerForDuo(p.id)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954] rounded cursor-pointer shrink-0"
                >
                  Dupla
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};
