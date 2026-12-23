import React, { useEffect, useState } from 'react';
import { Clock, Disc3, Play, Search, Square, X } from 'lucide-react';
import type { DJBoothState, DJQuotaState, TrackResult } from '../shared/types';

interface DJModalProps {
  token: string;
  booths: DJBoothState[];
  activeBoothIndex: 0 | 1 | 2;
  initialBoothIndex: 0 | 1 | 2;
  localUserId: string;
  isAdmin: boolean;
  isVip: boolean;
  djQuota: DJQuotaState;
  onSelectTrack: (boothIndex: 0 | 1 | 2, track: TrackResult) => void;
  onFocusBooth: (boothIndex: 0 | 1 | 2) => void;
  onStopBooth: (boothIndex: 0 | 1 | 2) => void;
  onClose: () => void;
}

export const DJModal: React.FC<DJModalProps> = ({
  token,
  booths,
  activeBoothIndex,
  initialBoothIndex,
  localUserId,
  isAdmin,
  isVip,
  djQuota,
  onSelectTrack,
  onFocusBooth,
  onStopBooth,
  onClose,
}) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const cooldownSecs =
    isAdmin || djQuota.cooldownUntil <= now
      ? 0
      : Math.max(1, Math.ceil((djQuota.cooldownUntil - now) / 1000));
  const isCoolingDown = cooldownSecs > 0;
  const effectiveMax = isVip ? 2 : 1;
  const effectiveRemaining = isCoolingDown
    ? 0
    : djQuota.cooldownUntil > 0 && djQuota.cooldownUntil <= now
      ? effectiveMax
      : Math.min(effectiveMax, Math.max(0, djQuota.remaining));
  const cooldownLabel = `${Math.floor(cooldownSecs / 60)}:${String(cooldownSecs % 60).padStart(2, '0')}`;
  const [selectedBooth, setSelectedBooth] = useState<0 | 1 | 2>(initialBoothIndex);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TrackResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setError('Digite o nome do cantor ou música.');
      return;
    }
    setError('');
    setSearching(true);
    try {
      const resp = await fetch(`/api/music/search?q=${encodeURIComponent(q)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Erro ao buscar músicas.');
        setResults([]);
        return;
      }
      const list = Array.isArray(data.tracks) ? (data.tracks as TrackResult[]) : [];
      setResults(list);
      if (list.length === 0) {
        setError('Nenhuma música encontrada. Tente outro cantor.');
      }
    } catch {
      setError('Falha de rede ao buscar músicas.');
    } finally {
      setSearching(false);
    }
  };

  const currentBooth = booths[selectedBooth];
  const canStopCurrent =
    Boolean(currentBooth?.track) &&
    (isAdmin || currentBooth?.djUserId === localUserId || !currentBooth?.djUserId);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/65">
      <div className="w-full max-w-[780px] max-h-[86vh] bg-[#0e1018] border border-white/12 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Cabines de DJ & Telão de Clipes
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Escolha uma das 3 cabines, pesquise o cantor e toque a música inteira com o clipe no telão.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cabines DJ"
            className="p-2 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 DJ Booths selector */}
        <div className="grid grid-cols-3 gap-2.5 px-6 pt-4 pb-3 border-b border-white/8">
          {booths.map((b, idx) => {
            const bIdx = idx as 0 | 1 | 2;
            const isSelected = selectedBooth === bIdx;
            const isOnWall = activeBoothIndex === bIdx;
            return (
              <button
                key={b.boothIndex}
                type="button"
                onClick={() => setSelectedBooth(bIdx)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/12 border-[#e5a93c]'
                    : 'bg-black/35 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-white mb-1">
                  <span className="flex items-center gap-1.5">
                    <Disc3 className={`w-3.5 h-3.5 ${isOnWall ? 'text-amber-400' : 'text-zinc-400'}`} />
                    Cabine {idx + 1}
                  </span>
                  {isOnWall && <span className="text-[10px] text-amber-300">No telão</span>}
                </div>
                <p className="text-[11px] text-zinc-300 truncate">
                  {b.track ? b.track.title : 'Livre'}
                </p>
                <p className="text-[10px] text-zinc-500 truncate">
                  {b.track ? `${b.track.artist} · DJ ${b.djName || 'Clube'}` : 'Clique para assumir'}
                </p>
              </button>
            );
          })}
        </div>

        {/* Quota / Cooldown Banner */}
        <div
          className={`mx-6 mt-3 px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            isAdmin
              ? 'bg-amber-500/12 border-amber-400/35 text-amber-200'
              : isCoolingDown
                ? 'bg-rose-500/12 border-rose-400/35 text-rose-200'
                : 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            {isAdmin
              ? 'Modo ADM: músicas ilimitadas sem tempo de espera.'
              : isCoolingDown
                ? `Aguarde ${cooldownLabel} para acessar as cabines de DJ novamente.`
                : isVip
                  ? `VIP: ${effectiveRemaining} de ${effectiveMax} música(s) disponível(is) antes da espera de 1 min.`
                  : `Normal: ${effectiveRemaining} de 1 música disponível antes da espera de 1 min (VIP pode tocar 2 seguidas).`}
          </span>
          {isCoolingDown && (
            <span className="font-mono-num text-sm font-semibold text-rose-100 shrink-0">
              {cooldownLabel}
            </span>
          )}
        </div>

        {/* Active booth controls + Search */}
        <div className="px-6 py-4 space-y-4 overflow-y-auto club-scroll flex-1">
          {currentBooth?.track && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                {currentBooth.track.thumbnail ? (
                  <img
                    src={currentBooth.track.thumbnail}
                    alt={currentBooth.track.title}
                    referrerPolicy="no-referrer"
                    className="w-14 h-10 object-cover rounded-md shrink-0 bg-black"
                  />
                ) : (
                  <div className="w-14 h-10 rounded-md bg-zinc-800 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {currentBooth.track.title}
                  </div>
                  <div className="text-xs text-zinc-400 truncate">
                    {currentBooth.track.artist} · {currentBooth.track.durationLabel} · DJ {currentBooth.djName}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeBoothIndex !== selectedBooth && (
                  <button
                    type="button"
                    onClick={() => onFocusBooth(selectedBooth)}
                    className="px-3 py-1.5 text-xs font-medium bg-[#e5a93c] text-zinc-950 rounded-lg hover:bg-[#f0b954] cursor-pointer"
                  >
                    Jogar no telão
                  </button>
                )}
                {canStopCurrent && (
                  <button
                    type="button"
                    onClick={() => onStopBooth(selectedBooth)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 rounded-lg cursor-pointer"
                  >
                    <Square className="w-3 h-3" />
                    Parar
                  </button>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Digite o nome do cantor ou música (ex: Anitta, Alok, Bruno Mars)..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-black/50 border border-white/12 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#e5a93c]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {searching ? 'Buscando...' : 'Buscar'}
            </button>
          </form>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <div className="space-y-2">
            {results.map((track) => (
              <div
                key={track.videoId}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-black/35 border border-white/8 hover:border-amber-400/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {track.thumbnail ? (
                    <img
                      src={track.thumbnail}
                      alt={track.title}
                      referrerPolicy="no-referrer"
                      className="w-20 h-12 object-cover rounded-md shrink-0 bg-zinc-900"
                    />
                  ) : (
                    <div className="w-20 h-12 rounded-md bg-zinc-900 flex items-center justify-center shrink-0">
                      <Disc3 className="w-5 h-5 text-zinc-600" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{track.title}</div>
                    <div className="text-xs text-zinc-400 truncate">
                      {track.artist} · <span className="font-mono-num">{track.durationLabel}</span>
                      {track.source === 'youtube' ? ' · Clipe completo' : ' · Prévia áudio'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isCoolingDown}
                  onClick={() => {
                    if (isCoolingDown) return;
                    onSelectTrack(selectedBooth, track);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-45 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  {isCoolingDown ? cooldownLabel : 'Tocar'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
