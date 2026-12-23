import React, { useMemo, useState } from 'react';
import { Lock, ShoppingBag, Smile, X } from 'lucide-react';
import { CATALOG_ITEMS } from '../shared/catalog';
import type { PlayerState, UserProfile } from '../shared/types';

interface EmojiPickerProps {
  user: UserProfile;
  otherPlayers: PlayerState[];
  initialTargetId?: string | null;
  onSend: (emojiId: string, targetUserId: string | null) => void;
  onOpenEmojiShop: () => void;
  onClose: () => void;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({
  user,
  otherPlayers,
  initialTargetId = null,
  onSend,
  onOpenEmojiShop,
  onClose,
}) => {
  const [targetId, setTargetId] = useState<string>(initialTargetId || '');
  const [filter, setFilter] = useState<'owned' | 'all'>('owned');

  const ownedSet = useMemo(() => new Set(user.ownedIds), [user.ownedIds]);
  const allEmojis = useMemo(
    () => CATALOG_ITEMS.filter((i) => i.category === 'emoji'),
    []
  );
  const displayed = useMemo(() => {
    if (filter === 'all') return allEmojis;
    return allEmojis.filter((e) => user.isAdmin || e.tier === 'free' || ownedSet.has(e.id));
  }, [allEmojis, filter, ownedSet, user.isAdmin]);

  return (
    <div className="fixed left-1/2 -translate-x-1/2 bottom-[132px] z-30 w-[min(420px,94vw)] bg-[#0e1019]/96 border border-amber-400/35 rounded-2xl shadow-2xl overflow-hidden">
      <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Smile className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-sm font-semibold text-white truncate">Enviar Emoji</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenEmojiShop}
            className="px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/15 text-[11px] font-medium text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" />
            Loja
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar emojis"
            className="p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Target selector */}
      <div className="px-4 py-2 border-b border-white/8 bg-[#0a0c14] flex items-center gap-2">
        <label className="text-[11px] text-zinc-400 shrink-0">Enviar para:</label>
        <select
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          className="flex-1 min-w-0 bg-black/55 border border-white/12 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#e5a93c]"
        >
          <option value="">Todos na pista (reação)</option>
          {otherPlayers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.displayName} {p.isAdmin ? '(ADM)' : p.isVip ? '(VIP)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Owned / All filter */}
      <div className="px-4 pt-2 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFilter('owned')}
            className={`px-2 py-0.5 rounded-md cursor-pointer ${
              filter === 'owned' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Meus emojis
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded-md cursor-pointer ${
              filter === 'all' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todos ({allEmojis.length})
          </button>
        </div>
        <span className="text-zinc-500">Clique no emoji para enviar</span>
      </div>

      {/* Emoji grid */}
      <div className="p-3 grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-[210px] overflow-y-auto club-scroll">
        {displayed.map((em) => {
          const owned = user.isAdmin || em.tier === 'free' || ownedSet.has(em.id);
          return (
            <button
              key={em.id}
              type="button"
              title={
                owned
                  ? em.name
                  : `${em.name} (${em.tier === 'vip' ? 'VIP' : `${em.coinPrice} C$`}) — clique para abrir na loja`
              }
              onClick={() => {
                if (owned) {
                  onSend(em.id, targetId || null);
                  onClose();
                } else {
                  onOpenEmojiShop();
                }
              }}
              className={`relative h-12 rounded-xl border flex flex-col items-center justify-center transition-transform cursor-pointer ${
                owned
                  ? 'bg-white/6 hover:bg-white/14 border-white/10 hover:border-amber-400/50 hover:scale-105'
                  : 'bg-black/40 border-white/6 opacity-60 hover:opacity-90'
              }`}
            >
              <span className="text-2xl leading-none">{em.styleKey}</span>
              {!owned && (
                <Lock className={`w-2.5 h-2.5 absolute top-1 right-1 ${em.tier === 'vip' ? 'text-amber-300' : 'text-sky-300'}`} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
