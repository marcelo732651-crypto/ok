import React, { useMemo, useState } from 'react';
import { Maximize2, Minimize2, Square, Volume2, VolumeX } from 'lucide-react';
import type { DJBoothState } from '../shared/types';

interface VideoWallOverlayProps {
  booth: DJBoothState | null;
  wallRectRef: React.RefObject<HTMLDivElement | null>;
  canStop: boolean;
  onStop: () => void;
}

export const VideoWallOverlay: React.FC<VideoWallOverlayProps> = React.memo(
  ({ booth, wallRectRef, canStop, onStop }) => {
    const [expanded, setExpanded] = useState(false);
    const [muted, setMuted] = useState(false);

    const track = booth?.track ?? null;
    const videoId = track?.videoId ?? '';
    const startedAt = booth?.startedAt ?? 0;
    const source = track?.source ?? 'youtube';
    const durationSec = track?.durationSec ?? 210;

    // Lock startAt once per track/session so unrelated re-renders (animations, chat, shop) NEVER reload the iframe!
    const embedSrc = useMemo(() => {
      if (!videoId || source !== 'youtube' || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return '';
      }
      const elapsedSec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      const startAt = elapsedSec < durationSec - 10 ? elapsedSec : 0;
      return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&start=${startAt}&mute=${muted ? 1 : 0}&rel=0&modestbranding=1&controls=1`;
    }, [videoId, startedAt, source, durationSec, muted]);

    if (!booth || !track) return null;
    const isYouTube = Boolean(embedSrc);

    return (
      <div
        ref={expanded ? undefined : wallRectRef}
        style={
          expanded
            ? {
                position: 'fixed',
                inset: '68px 24px 120px 24px',
                opacity: 1,
                pointerEvents: 'auto',
                zIndex: 35,
              }
            : undefined
        }
        className={
          expanded
            ? 'rounded-lg overflow-hidden bg-black border border-amber-400/50 shadow-2xl flex flex-col'
            : 'fixed left-0 top-0 w-[320px] h-[180px] opacity-0 pointer-events-none z-10 rounded-lg overflow-hidden bg-black border border-amber-400/50 shadow-2xl flex flex-col'
        }
      >
        <div className="h-7 px-2.5 bg-[#0c0e16]/95 border-b border-white/10 flex items-center justify-between gap-2 text-[11px] pointer-events-auto">
          <span className="truncate text-zinc-100">
            <strong className="text-amber-300 mr-1.5">Cabine {booth.boothIndex + 1}</strong>
            {track.title} · {track.artist}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {isYouTube && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                title={muted ? 'Ativar áudio do clipe' : 'Mutar clipe'}
                className="p-1 text-zinc-300 hover:text-white cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              title={expanded ? 'Voltar para o telão 3D' : 'Expandir clipe'}
              className="p-1 text-zinc-300 hover:text-white cursor-pointer"
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            {canStop && (
              <button
                type="button"
                onClick={onStop}
                title="Parar música"
                className="p-1 text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                <Square className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="relative flex-1 bg-black pointer-events-auto">
          {isYouTube ? (
            <iframe
              key={`${videoId}-${startedAt}-${muted ? 'm' : 'u'}`}
              src={embedSrc}
              title={`${track.title} - ${track.artist}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#11131d] text-center gap-3">
              {track.thumbnail && (
                <img
                  src={track.thumbnail}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 object-cover rounded-lg border border-white/15"
                />
              )}
              <div>
                <div className="text-sm font-semibold text-white">{track.title}</div>
                <div className="text-xs text-zinc-400">{track.artist}</div>
              </div>
              {track.previewUrl && (
                <audio
                  src={track.previewUrl}
                  controls
                  autoPlay
                  muted={muted}
                  className="w-full max-w-xs"
                />
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);

VideoWallOverlay.displayName = 'VideoWallOverlay';
