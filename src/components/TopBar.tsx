import React from 'react';
import { CircleDot, Disc3, LogOut, MessageSquare, Shield, ShoppingBag, UserCircle, Volume2, VolumeX } from 'lucide-react';
import type { UserProfile } from '../shared/types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  user: UserProfile;
  onlineCount: number;
  ambientOn: boolean;
  onToggleAmbient: () => void;
  onOpenShop: () => void;
  onOpenAvatar: () => void;
  onOpenDJ: () => void;
  onOpenPool: () => void;
  onToggleChat: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  user,
  onlineCount,
  ambientOn,
  onToggleAmbient,
  onOpenShop,
  onOpenAvatar,
  onOpenDJ,
  onOpenPool,
  onToggleChat,
  onOpenAdmin,
  onLogout,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 h-14 px-4 sm:px-6 flex items-center justify-between gap-4 bg-[#0b0d14]/90 border-b border-white/10">
      <div className="flex items-center gap-4 min-w-0 shrink-0">
        <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
          Clube Noite
        </span>
        <span className="hidden sm:inline text-xs text-zinc-400 whitespace-nowrap shrink-0">
          {user.displayName}
          {user.isAdmin ? ' · ADM' : user.isVip ? ' · VIP' : ''}
          {' · '}
          <span className="font-mono-num text-amber-300">
            {user.isAdmin ? '∞ C$' : `${user.coins.toLocaleString('pt-BR')} C$`}
          </span>
          {' · '}
          <span className="font-mono-num">{onlineCount} online</span>
        </span>
      </div>

      <nav className="flex items-center gap-1 sm:gap-2 shrink-0 overflow-x-auto">
        <button
          type="button"
          onClick={onOpenDJ}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Disc3 className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Cabines DJ</span>
          <span className="md:hidden">DJ</span>
        </button>
        <button
          type="button"
          onClick={onOpenPool}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-emerald-200 hover:text-white hover:bg-emerald-500/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CircleDot className="w-3.5 h-3.5 text-emerald-400" />
          <span>Sinuca</span>
        </button>
        <button
          type="button"
          onClick={onOpenAvatar}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserCircle className="w-3.5 h-3.5 text-amber-400" />
          Avatar
        </button>
        <button
          type="button"
          onClick={onOpenShop}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Loja
        </button>
        <button
          type="button"
          onClick={onToggleChat}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white hover:bg-white/8 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Chat
        </button>
        {user.isAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Painel ADM</span>
            <span className="md:hidden">ADM</span>
          </button>
        )}
        <PWAInstallButton compact />
        <button
          type="button"
          onClick={onToggleAmbient}
          title={ambientOn ? 'Silenciar batida ambiente' : 'Ativar batida ambiente'}
          aria-label={ambientOn ? 'Silenciar batida ambiente' : 'Ativar batida ambiente'}
          className="p-2 text-zinc-300 hover:text-white hover:bg-white/8 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          {ambientOn ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onLogout}
          title="Sair"
          aria-label="Sair"
          className="p-2 text-zinc-400 hover:text-rose-300 hover:bg-white/8 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </nav>
    </header>
  );
};
