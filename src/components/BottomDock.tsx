import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lock, Square, Users } from 'lucide-react';
import { CATALOG_ITEMS } from '../shared/catalog';
import type { CameraPreset } from '../game/clubScene';
import type { ActiveAnimationState, PlayerState, UserProfile } from '../shared/types';

interface BottomDockProps {
  user: UserProfile;
  currentAnim: ActiveAnimationState;
  cameraPreset: CameraPreset;
  otherPlayers: PlayerState[];
  selectedTargetId: string | null;
  onSelectTarget: (id: string | null) => void;
  onTriggerAnimation: (id: string, kind: 'idle' | 'danca' | 'simples') => void;
  onInviteDuo: (targetUserId: string, animationId: string) => void;
  onStopDuo: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onOpenShopCategory: (tab: 'danca' | 'simples' | 'dupla') => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  user,
  currentAnim,
  cameraPreset,
  otherPlayers,
  selectedTargetId,
  onSelectTarget,
  onTriggerAnimation,
  onInviteDuo,
  onStopDuo,
  onCameraPreset,
  onOpenShopCategory,
  collapsed,
  onToggleCollapsed,
}) => {
  const [tab, setTab] = useState<'danca' | 'simples' | 'dupla'>('danca');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'coins' | 'vip'>('all');
  const ownedSet = new Set(user.ownedIds);
  const categoryItems = CATALOG_ITEMS.filter((i) => i.category === tab);
  const items = categoryItems.filter((i) => tierFilter === 'all' || i.tier === tierFilter);
  const counts = {
    danca: CATALOG_ITEMS.filter((i) => i.category === 'danca').length,
    simples: CATALOG_ITEMS.filter((i) => i.category === 'simples').length,
    dupla: CATALOG_ITEMS.filter((i) => i.category === 'dupla').length,
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(940px,95vw)] flex flex-col items-center pointer-events-none">
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-zinc-200 bg-[#0d0f18]/92 border border-white/12 rounded-t-lg hover:text-white transition-colors cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            Mostrar controles
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            Ocultar controles (H)
          </>
        )}
      </button>

      {!collapsed && (
        <div className="pointer-events-auto w-full bg-[#0d0f18]/94 border border-white/12 rounded-xl p-3 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/8">
            <div className="flex items-center gap-1">
              {(['danca', 'simples', 'dupla'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    tab === t
                      ? 'bg-[#e5a93c] text-zinc-950'
                      : 'text-zinc-300 hover:text-white hover:bg-white/8'
                  }`}
                >
                  {t === 'danca'
                    ? `Danças (${counts.danca})`
                    : t === 'simples'
                      ? `Simples (${counts.simples})`
                      : `Em Duplas (${counts.dupla})`}
                </button>
              ))}
              {currentAnim.kind !== 'idle' && (
                <button
                  type="button"
                  onClick={() =>
                    currentAnim.kind === 'dupla'
                      ? onStopDuo()
                      : onTriggerAnimation('idle', 'idle')
                  }
                  className="ml-1 flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-300 bg-rose-500/12 hover:bg-rose-500/20 rounded-md whitespace-nowrap cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  Parar
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  ['geral', 'Geral'],
                  ['pista', 'Pista'],
                  ['palco', 'Palco'],
                  ['avatar', 'Meu Avatar'],
                ] as [CameraPreset, string][]
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onCameraPreset(preset)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    cameraPreset === preset
                      ? 'bg-white/15 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 mb-2">
            {(
              [
                ['all', 'Todas'],
                ['free', 'Grátis'],
                ['coins', 'Moedas'],
                ['vip', 'VIP'],
              ] as ['all' | 'free' | 'coins' | 'vip', string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTierFilter(id)}
                className={`px-2 py-0.5 text-[10px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  tierFilter === id
                    ? id === 'coins'
                      ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                      : id === 'vip'
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                        : id === 'free'
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                          : 'bg-white/15 text-white border border-white/20'
                    : 'text-zinc-400 hover:text-white border border-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'dupla' && (
            <div className="mb-2 flex items-center gap-2 text-xs text-zinc-300">
              <Users className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="shrink-0">Parceiro(a):</span>
              {otherPlayers.length === 0 ? (
                <span className="text-zinc-500">
                  Aguardando outro jogador entrar na sala para convidar (você pode ver prévias na Loja).
                </span>
              ) : (
                <select
                  value={selectedTargetId || ''}
                  onChange={(e) => onSelectTarget(e.target.value || null)}
                  className="bg-black/50 border border-white/15 rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-[#e5a93c]"
                >
                  <option value="">Selecione um jogador</option>
                  {otherPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} {p.isAdmin ? '(ADM)' : p.isVip ? '(VIP)' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto club-scroll pb-1">
            {items.map((item) => {
              const unlocked = user.isAdmin || item.tier === 'free' || ownedSet.has(item.id);
              const isActive = currentAnim.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!unlocked) {
                      onOpenShopCategory(tab);
                      return;
                    }
                    if (tab === 'dupla') {
                      if (!selectedTargetId) {
                        onOpenShopCategory('dupla');
                        return;
                      }
                      onInviteDuo(selectedTargetId, item.id);
                    } else {
                      onTriggerAnimation(item.id, tab);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#e5a93c] text-zinc-950 border-[#e5a93c]'
                      : unlocked
                        ? 'bg-white/6 text-zinc-100 border-white/10 hover:bg-white/12'
                        : 'bg-black/30 text-zinc-400 border-white/6 hover:border-amber-400/40'
                  }`}
                >
                  {!unlocked && (
                    <Lock
                      className={`w-3 h-3 ${item.tier === 'coins' ? 'text-sky-300' : 'text-amber-400'}`}
                    />
                  )}
                  <span>{item.name}</span>
                  <span
                    className={`text-[10px] ${
                      isActive
                        ? 'text-zinc-900'
                        : item.tier === 'vip'
                          ? 'text-amber-300'
                          : item.tier === 'coins'
                            ? 'text-sky-300'
                            : 'text-emerald-300'
                    }`}
                  >
                    {item.tier === 'vip' ? 'VIP' : item.tier === 'coins' ? `${item.coinPrice} C$` : 'Grátis'}
                  </span>
                </button>
              );
            })}
            {items.length === 0 && (
              <span className="text-[11px] text-zinc-500 px-2 py-1.5">
                Nenhuma animação neste filtro.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
