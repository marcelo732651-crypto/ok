import React from 'react';
import { Users } from 'lucide-react';
import type { DuoInvite } from '../shared/types';

interface DuoInviteToastProps {
  invite: DuoInvite;
  onRespond: (accept: boolean) => void;
}

export const DuoInviteToast: React.FC<DuoInviteToastProps> = ({ invite, onRespond }) => {
  return (
    <div className="fixed top-20 right-4 z-40 w-[min(320px,90vw)] bg-[#10131e] border border-amber-400/40 rounded-xl p-4 shadow-2xl">
      <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-1">
        <Users className="w-4 h-4" />
        Convite de animação em dupla
      </div>
      <p className="text-sm text-white leading-snug">
        <strong>{invite.fromName}</strong> convidou você para{' '}
        <span className="text-amber-200">{invite.animationName}</span>.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => onRespond(false)}
          className="flex-1 py-1.5 text-xs font-medium text-zinc-300 bg-white/8 hover:bg-white/14 rounded-lg cursor-pointer"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => onRespond(true)}
          className="flex-1 py-1.5 text-xs font-semibold text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954] rounded-lg cursor-pointer"
        >
          Aceitar
        </button>
      </div>
    </div>
  );
};
