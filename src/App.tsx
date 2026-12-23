import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { TopBar } from './components/TopBar';
import { BottomDock } from './components/BottomDock';
import { ChatPanel } from './components/ChatPanel';
import { DJModal } from './components/DJModal';
import { ShopModal } from './components/ShopModal';
import { AvatarStudioModal } from './components/AvatarStudioModal';
import { AdminModal } from './components/AdminModal';
import { DuoInviteToast } from './components/DuoInviteToast';
import { VideoWallOverlay } from './components/VideoWallOverlay';
import { EmojiPicker } from './components/EmojiPicker';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PoolGameModal } from './components/PoolGameModal';
import {
  ClubSceneController,
  type CameraPreset,
  type LabelProjection,
  type ScreenWallRect,
} from './game/clubScene';
import { clubAudio } from './game/sound';
import type {
  ActiveAnimationState,
  AvatarAppearance,
  ChatMessage,
  ClientToServerEvent,
  DJBoothState,
  DJQuotaState,
  DuoInvite,
  ItemCategory,
  PlayerState,
  PoolInvite,
  PoolMatchInfo,
  PoolShotData,
  RecentPurchase,
  ServerToClientEvent,
  TrackResult,
  UserProfile,
} from './shared/types';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ClubSceneController | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const labelNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const wallRectRef = useRef<HTMLDivElement | null>(null);
  const lastWallRectRef = useRef<{ visible: boolean; left: number; top: number; width: number; height: number } | null>(null);

  // Session held strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  // Multiplayer club state
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [recentPurchases, setRecentPurchases] = useState<RecentPurchase[]>([]);
  const [booths, setBooths] = useState<DJBoothState[]>([
    { boothIndex: 0, name: 'Cabine 1 · Esquerda', track: null, startedAt: 0, djUserId: null, djName: null, isPlaying: false },
    { boothIndex: 1, name: 'Cabine 2 · Central', track: null, startedAt: 0, djUserId: null, djName: null, isPlaying: false },
    { boothIndex: 2, name: 'Cabine 3 · Direita', track: null, startedAt: 0, djUserId: null, djName: null, isPlaying: false },
  ]);
  const [activeBoothIndex, setActiveBoothIndex] = useState<0 | 1 | 2>(1);
  const [djQuota, setDjQuota] = useState<DJQuotaState>({
    maxTracks: 1,
    remaining: 1,
    cooldownUntil: 0,
    isAdmin: false,
  });
  const [bubbles, setBubbles] = useState<Record<string, { text: string; at: number }>>({});
  const [floatingEmojis, setFloatingEmojis] = useState<
    Record<string, { id: string; emoji: string; label?: string; at: number }>
  >({});

  // UI state
  const [chatOpen, setChatOpen] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('geral');
  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialTab, setShopInitialTab] = useState<ItemCategory | 'pacotes'>('camisa');
  const [djModalOpen, setDjModalOpen] = useState(false);
  const [djInitialBooth, setDjInitialBooth] = useState<0 | 1 | 2>(1);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState<AvatarAppearance | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [poolOpen, setPoolOpen] = useState(false);
  const [poolTableIndex, setPoolTableIndex] = useState<0 | 1>(0);
  const [poolInvite, setPoolInvite] = useState<PoolInvite | null>(null);
  const [activePoolMatch, setActivePoolMatch] = useState<PoolMatchInfo | null>(null);
  const [incomingPoolShot, setIncomingPoolShot] = useState<{
    seq: number;
    matchId: string;
    shooterId: string;
    shot: PoolShotData;
  } | null>(null);
  const poolShotSeqRef = useRef(0);
  const [ambientOn, setAmbientOn] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [duoInvite, setDuoInvite] = useState<DuoInvite | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const userRef = useRef<UserProfile | null>(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3800);
  }, []);

  const sendWs = useCallback((evt: ClientToServerEvent) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(evt));
    }
  }, []);

  // Mount Three.js club once (stable lifecycle)
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const ctrl = new ClubSceneController(mount, {
      onFloorClick: (tx, tz) => {
        if (!userRef.current) return;
        sendWs({ type: 'move', targetX: tx, targetZ: tz, x: tx, z: tz, rotY: Math.PI });
      },
      onBoothClick: (idx) => {
        if (!userRef.current) return;
        setDjInitialBooth(idx);
        setDjModalOpen(true);
      },
      onPlayerClick: (uid) => {
        if (!userRef.current) return;
        setSelectedTargetId(uid);
        setDockCollapsed(false);
        showToast('Jogador selecionado para convite de dupla!');
      },
      onSelfAvatarClick: () => {
        if (!userRef.current) return;
        setEmojiPickerOpen((o) => !o);
      },
      onSeatClick: (seat) => {
        if (!userRef.current) return;
        sendWs({
          type: 'move',
          x: seat.x,
          z: seat.z,
          targetX: seat.x,
          targetZ: seat.z,
          rotY: seat.rotY,
        });
        sendWs({ type: 'animate', animationId: seat.animationId, kind: 'simples' });
        showToast(`${seat.label}! Clique no chão ou use WASD para levantar.`);
      },
      onPoolTableClick: (tableIndex) => {
        if (!userRef.current) return;
        setPoolTableIndex(tableIndex);
        setPoolOpen(true);
      },
      onAutoStand: () => {
        if (!userRef.current) return;
        sendWs({ type: 'animate', animationId: 'idle', kind: 'idle' });
      },
      onLocalMoveTick: (x, z, targetX, targetZ, rotY) => {
        if (!userRef.current) return;
        sendWs({ type: 'move', x, z, targetX, targetZ, rotY });
      },
      onFrameProjections: (labels: LabelProjection[], wallRect: ScreenWallRect) => {
        for (const l of labels) {
          const el = labelNodesRef.current.get(l.id);
          if (!el) continue;
          if (!l.visible) {
            el.style.opacity = '0';
          } else {
            el.style.opacity = '1';
            el.style.transform = `translate3d(${Math.round(l.x)}px, ${Math.round(l.y)}px, 0) translate(-50%, -100%)`;
          }
        }
        const wallEl = wallRectRef.current;
        if (wallEl) {
          const roundedLeft = Math.round(wallRect.left);
          const roundedTop = Math.round(wallRect.top);
          const roundedWidth = Math.round(wallRect.width);
          const roundedHeight = Math.round(wallRect.height);
          const prev = lastWallRectRef.current;
          if (
            !prev ||
            prev.visible !== wallRect.visible ||
            Math.abs(prev.left - roundedLeft) >= 2 ||
            Math.abs(prev.top - roundedTop) >= 2 ||
            Math.abs(prev.width - roundedWidth) >= 2 ||
            Math.abs(prev.height - roundedHeight) >= 2
          ) {
            lastWallRectRef.current = {
              visible: wallRect.visible,
              left: roundedLeft,
              top: roundedTop,
              width: roundedWidth,
              height: roundedHeight,
            };
            if (!wallRect.visible) {
              wallEl.style.opacity = '0';
              wallEl.style.pointerEvents = 'none';
            } else {
              wallEl.style.opacity = '1';
              wallEl.style.pointerEvents = 'auto';
              wallEl.style.left = `${roundedLeft}px`;
              wallEl.style.top = `${roundedTop}px`;
              wallEl.style.width = `${roundedWidth}px`;
              wallEl.style.height = `${roundedHeight}px`;
            }
          }
        }
      },
    });
    sceneRef.current = ctrl;
    return () => {
      ctrl.dispose();
      sceneRef.current = null;
      clubAudio.stop();
    };
  }, [sendWs, showToast]);

  // Keyboard shortcut H to toggle bottom dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Expire floating speech bubbles (7s) and emoji reactions (4s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setBubbles((prev) => {
        let changed = false;
        const next: Record<string, { text: string; at: number }> = {};
        for (const [uid, b] of Object.entries(prev)) {
          if (now - b.at < 7000) {
            next[uid] = b;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
      setFloatingEmojis((prev) => {
        let changed = false;
        const next: Record<string, { id: string; emoji: string; label?: string; at: number }> = {};
        for (const [uid, em] of Object.entries(prev)) {
          if (now - em.at < 4000) {
            next[uid] = em;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Connect WebSocket when authenticated
  useEffect(() => {
    if (!token || !user) return;
    let cancelled = false;
    let reconnectTimer: number | null = null;

    sceneRef.current?.setLocalUserId(user.id);

    const connect = () => {
      if (cancelled) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (e) => {
        let msg: ServerToClientEvent;
        try {
          msg = JSON.parse(e.data) as ServerToClientEvent;
        } catch {
          return;
        }
        switch (msg.type) {
          case 'club:init':
            setPlayers(msg.payload.players);
            setMessages(msg.payload.messages);
            setBooths(msg.payload.booths);
            setActiveBoothIndex(msg.payload.activeBoothIndex);
            setRecentPurchases(msg.payload.recentPurchases || []);
            if (msg.payload.djQuota) setDjQuota(msg.payload.djQuota);
            sceneRef.current?.syncPlayers(msg.payload.players);
            sceneRef.current?.setBooths(msg.payload.booths, msg.payload.activeBoothIndex);
            break;
          case 'player:joined':
            setPlayers((prev) =>
              prev.some((p) => p.id === msg.payload.id)
                ? prev.map((p) => (p.id === msg.payload.id ? msg.payload : p))
                : [...prev, msg.payload]
            );
            sceneRef.current?.upsertPlayer(msg.payload);
            break;
          case 'player:left':
            setPlayers((prev) => prev.filter((p) => p.id !== msg.payload.id));
            sceneRef.current?.removePlayer(msg.payload.id);
            break;
          case 'player:moved':
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === msg.payload.id ? { ...p, ...msg.payload } : p
              )
            );
            sceneRef.current?.updatePlayerMove(
              msg.payload.id,
              msg.payload.targetX,
              msg.payload.targetZ,
              msg.payload.x,
              msg.payload.z,
              msg.payload.rotY
            );
            break;
          case 'player:avatar':
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === msg.payload.id
                  ? { ...p, avatar: msg.payload.avatar, isVip: msg.payload.isVip }
                  : p
              )
            );
            sceneRef.current?.updatePlayerAvatar(
              msg.payload.id,
              msg.payload.avatar,
              msg.payload.isVip
            );
            break;
          case 'player:animation':
            setPlayers((prev) =>
              prev.map((p) =>
                p.id === msg.payload.id ? { ...p, animation: msg.payload.animation } : p
              )
            );
            sceneRef.current?.updatePlayerAnimation(msg.payload.id, msg.payload.animation);
            break;
          case 'chat:message':
            setMessages((prev) =>
              prev.some((m) => m.id === msg.payload.id)
                ? prev
                : [...prev.slice(-79), msg.payload]
            );
            if (msg.payload.kind === 'chat') {
              setBubbles((prev) => ({
                ...prev,
                [msg.payload.userId]: { text: msg.payload.text, at: Date.now() },
              }));
            }
            break;
          case 'chat:cleared':
            setMessages([]);
            setBubbles({});
            break;
          case 'dj:updated':
            setBooths(msg.payload.booths);
            setActiveBoothIndex(msg.payload.activeBoothIndex);
            sceneRef.current?.setBooths(msg.payload.booths, msg.payload.activeBoothIndex);
            break;
          case 'dj:quota':
            setDjQuota(msg.payload);
            break;
          case 'emoji:sent': {
            const ev = msg.payload;
            setFloatingEmojis((prev) => {
              const next = {
                ...prev,
                [ev.fromUserId]: {
                  id: `${ev.id}_from`,
                  emoji: ev.emoji,
                  label: ev.targetName ? `→ ${ev.targetName}` : undefined,
                  at: ev.at,
                },
              };
              if (ev.targetUserId) {
                next[ev.targetUserId] = {
                  id: `${ev.id}_to`,
                  emoji: ev.emoji,
                  label: `de ${ev.fromName}`,
                  at: ev.at,
                };
              }
              return next;
            });
            break;
          }
          case 'duo:invite':
            setDuoInvite(msg.payload);
            break;
          case 'duo:started': {
            const { aId, bId, animationId, startedAt, ax, az, bx, bz, rotA, rotB } = msg.payload;
            const animA: ActiveAnimationState = { id: animationId, kind: 'dupla', startedAt, partnerId: bId, partnerRole: 'a' };
            const animB: ActiveAnimationState = { id: animationId, kind: 'dupla', startedAt, partnerId: aId, partnerRole: 'b' };
            sceneRef.current?.updatePlayerMove(aId, ax, az, ax, az, rotA);
            sceneRef.current?.updatePlayerMove(bId, bx, bz, bx, bz, rotB);
            sceneRef.current?.updatePlayerAnimation(aId, animA);
            sceneRef.current?.updatePlayerAnimation(bId, animB);
            setPlayers((prev) =>
              prev.map((p) => {
                if (p.id === aId) return { ...p, x: ax, z: az, targetX: ax, targetZ: az, rotY: rotA, animation: animA };
                if (p.id === bId) return { ...p, x: bx, z: bz, targetX: bx, targetZ: bz, rotY: rotB, animation: animB };
                return p;
              })
            );
            break;
          }
          case 'duo:stopped': {
            const { aId, bId } = msg.payload;
            const idle: ActiveAnimationState = { id: 'idle', kind: 'idle', startedAt: Date.now() };
            sceneRef.current?.updatePlayerAnimation(aId, idle);
            sceneRef.current?.updatePlayerAnimation(bId, idle);
            setPlayers((prev) =>
              prev.map((p) => (p.id === aId || p.id === bId ? { ...p, animation: idle } : p))
            );
            break;
          }
          case 'pool:invite':
            setPoolInvite(msg.payload);
            break;
          case 'pool:started':
            setPoolInvite(null);
            setPoolTableIndex(msg.payload.tableIndex);
            setActivePoolMatch(msg.payload);
            setPoolOpen(true);
            break;
          case 'pool:shot_broadcast':
            poolShotSeqRef.current += 1;
            setIncomingPoolShot({
              seq: poolShotSeqRef.current,
              matchId: msg.payload.matchId,
              shooterId: msg.payload.shooterId,
              shot: msg.payload.shot,
            });
            break;
          case 'pool:ended':
            setActivePoolMatch((prev) => (prev?.matchId === msg.payload.matchId ? null : prev));
            showToast(msg.payload.reason);
            break;
          case 'profile:sync':
            setUser(msg.payload);
            break;
          case 'shop:recent':
            setRecentPurchases((prev) =>
              prev.some((r) => r.id === msg.payload.id)
                ? prev
                : [...prev.slice(-14), msg.payload]
            );
            break;
          case 'error':
            showToast(msg.payload.message);
            break;
        }
      };

      ws.onclose = () => {
        if (!cancelled) {
          reconnectTimer = window.setTimeout(connect, 2200);
        }
      };
    };

    connect();
    return () => {
      cancelled = true;
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [token, user?.id, showToast]);

  // Ambient audio auto-off when YouTube video starts
  const activeBooth = booths[activeBoothIndex] || null;
  useEffect(() => {
    if (activeBooth?.track && ambientOn) {
      clubAudio.stop();
      setAmbientOn(false);
    }
  }, [activeBooth?.track, ambientOn]);

  const handleToggleAmbient = () => {
    if (ambientOn) {
      clubAudio.stop();
      setAmbientOn(false);
    } else {
      clubAudio.start();
      setAmbientOn(true);
    }
  };

  const handleLogout = async () => {
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    wsRef.current?.close();
    clubAudio.stop();
    setAmbientOn(false);
    setToken(null);
    setUser(null);
    setPlayers([]);
    setMessages([]);
    sceneRef.current?.syncPlayers([]);
    sceneRef.current?.setLocalUserId(null);
  };

  const localPlayer = useMemo(
    () => players.find((p) => p.id === user?.id),
    [players, user?.id]
  );
  const otherPlayers = useMemo(
    () => players.filter((p) => p.id !== user?.id),
    [players, user?.id]
  );

  const handleOpenAvatar = () => {
    if (!user) return;
    setAvatarDraft(user.avatar);
    setAvatarOpen(true);
    setShopOpen(false);
    setCameraPreset('avatar');
    sceneRef.current?.setCameraPreset('avatar');
  };

  const handleAvatarDraftChange = (next: AvatarAppearance) => {
    setAvatarDraft(next);
    if (user) {
      sceneRef.current?.updatePlayerAvatar(user.id, next, user.isVip);
    }
  };

  const handleCloseAvatar = () => {
    setAvatarOpen(false);
    if (user) {
      sceneRef.current?.updatePlayerAvatar(user.id, user.avatar, user.isVip);
    }
  };

  const handleSelectTrack = (boothIndex: 0 | 1 | 2, track: TrackResult) => {
    sendWs({ type: 'dj:select', boothIndex, track });
    setCameraPreset('palco');
    sceneRef.current?.setCameraPreset('palco');
  };

  const handleStopActiveBooth = useCallback(() => {
    sendWs({ type: 'dj:stop', boothIndex: activeBoothIndex });
  }, [sendWs, activeBoothIndex]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b0c12]">
      {/* Isolated Full-Viewport 3D WebGL Canvas */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* 3D-Projected Player Nametags & Speech Bubbles */}
      {user && (
        <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
          {players.map((p) => {
            const bubble = bubbles[p.id];
            const emojiReact = floatingEmojis[p.id];
            return (
              <div
                key={p.id}
                ref={(el) => {
                  if (el) labelNodesRef.current.set(p.id, el);
                  else labelNodesRef.current.delete(p.id);
                }}
                style={{ opacity: 0, position: 'fixed', left: 0, top: 0 }}
                className="flex flex-col items-center will-change-transform"
              >
                {emojiReact && (
                  <div
                    key={emojiReact.id}
                    className="mb-1 flex flex-col items-center animate-emoji-float pointer-events-none"
                  >
                    <span className="text-4xl leading-none drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]">
                      {emojiReact.emoji}
                    </span>
                    {emojiReact.label && (
                      <span className="mt-0.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] text-amber-200 whitespace-nowrap border border-amber-400/25">
                        {emojiReact.label}
                      </span>
                    )}
                  </div>
                )}
                {bubble && (
                  <div className="mb-1.5 max-w-[200px] px-2.5 py-1 rounded-lg bg-[#0d0f18]/92 border border-amber-400/35 text-[11px] text-white text-center leading-tight shadow-lg break-words">
                    {bubble.text}
                  </div>
                )}
                <div className="px-2 py-0.5 rounded bg-[#090a10]/80 border border-white/10 text-[11px] font-medium whitespace-nowrap">
                  <span
                    className={
                      p.isAdmin
                        ? 'text-amber-300'
                        : p.isVip
                          ? 'text-amber-200'
                          : 'text-zinc-100'
                    }
                  >
                    {p.displayName}
                  </span>
                  {(p.isAdmin || p.isVip) && (
                    <span className="ml-1 text-[10px] text-amber-400">
                      {p.isAdmin ? 'ADM' : 'VIP'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Real YouTube Video Clip Screen anchored on the 3D LED wall behind the 3 DJ Booths */}
      {user && (
        <VideoWallOverlay
          booth={activeBooth}
          wallRectRef={wallRectRef}
          canStop={
            Boolean(activeBooth?.track) &&
            (user.isAdmin || activeBooth?.djUserId === user.id || !activeBooth?.djUserId)
          }
          onStop={handleStopActiveBooth}
        />
      )}

      {/* Login / Register / One-Time Admin Claim */}
      {!user && (
        <AuthScreen
          onSuccess={(newToken, profile) => {
            setToken(newToken);
            setUser(profile);
          }}
        />
      )}

      {/* Authenticated Club HUD */}
      {user && token && (
        <>
          <TopBar
            user={user}
            onlineCount={players.length}
            ambientOn={ambientOn}
            onToggleAmbient={handleToggleAmbient}
            onOpenShop={() => {
              setShopInitialTab('camisa');
              setShopOpen(true);
              setAvatarOpen(false);
            }}
            onOpenAvatar={handleOpenAvatar}
            onOpenDJ={() => {
              setDjInitialBooth(activeBoothIndex);
              setDjModalOpen(true);
            }}
            onOpenPool={() => {
              setPoolTableIndex(0);
              setPoolOpen(true);
            }}
            onToggleChat={() => setChatOpen((o) => !o)}
            onOpenAdmin={() => setAdminOpen(true)}
            onLogout={handleLogout}
          />

          {chatOpen && !avatarOpen && (
            <ChatPanel
              messages={messages}
              players={players}
              localUserId={user.id}
              onSend={(text) => sendWs({ type: 'chat', text })}
              onSelectPlayerForDuo={(uid) => {
                setSelectedTargetId(uid);
                setDockCollapsed(false);
                showToast('Escolha uma animação em dupla na barra abaixo.');
              }}
              onClose={() => setChatOpen(false)}
            />
          )}

          <BottomDock
            user={user}
            currentAnim={
              localPlayer?.animation || { id: 'idle', kind: 'idle', startedAt: 0 }
            }
            cameraPreset={cameraPreset}
            otherPlayers={otherPlayers}
            selectedTargetId={selectedTargetId}
            onSelectTarget={setSelectedTargetId}
            onTriggerAnimation={(id, kind) => sendWs({ type: 'animate', animationId: id, kind })}
            onInviteDuo={(targetUserId, animationId) =>
              sendWs({ type: 'duo:invite', targetUserId, animationId })
            }
            onStopDuo={() => sendWs({ type: 'duo:stop' })}
            onCameraPreset={(p) => {
              setCameraPreset(p);
              sceneRef.current?.setCameraPreset(p);
            }}
            onOpenShopCategory={(cat) => {
              setShopInitialTab(cat);
              setShopOpen(true);
            }}
            collapsed={dockCollapsed}
            onToggleCollapsed={() => setDockCollapsed((c) => !c)}
          />

          {duoInvite && (
            <DuoInviteToast
              invite={duoInvite}
              onRespond={(accept) => {
                sendWs({ type: 'duo:respond', inviteId: duoInvite.id, accept });
                setDuoInvite(null);
              }}
            />
          )}

          {emojiPickerOpen && (
            <EmojiPicker
              user={user}
              otherPlayers={otherPlayers}
              initialTargetId={selectedTargetId}
              onSend={(emojiId, targetUserId) =>
                sendWs({ type: 'emoji:send', emojiId, targetUserId })
              }
              onOpenEmojiShop={() => {
                setEmojiPickerOpen(false);
                setShopInitialTab('emoji');
                setShopOpen(true);
              }}
              onClose={() => setEmojiPickerOpen(false)}
            />
          )}

          {djModalOpen && (
            <DJModal
              token={token}
              booths={booths}
              activeBoothIndex={activeBoothIndex}
              initialBoothIndex={djInitialBooth}
              localUserId={user.id}
              isAdmin={user.isAdmin}
              isVip={user.isVip}
              djQuota={djQuota}
              onSelectTrack={handleSelectTrack}
              onFocusBooth={(idx) => sendWs({ type: 'dj:focus', boothIndex: idx })}
              onStopBooth={(idx) => sendWs({ type: 'dj:stop', boothIndex: idx })}
              onClose={() => setDjModalOpen(false)}
            />
          )}

          {shopOpen && (
            <ShopModal
              token={token}
              user={user}
              initialTab={shopInitialTab}
              recentPurchases={recentPurchases}
              onUserUpdate={setUser}
              onClose={() => setShopOpen(false)}
            />
          )}

          {avatarOpen && avatarDraft && (
            <AvatarStudioModal
              token={token}
              user={user}
              draft={avatarDraft}
              onDraftChange={handleAvatarDraftChange}
              onSaved={(u) => {
                setUser(u);
                sceneRef.current?.updatePlayerAvatar(u.id, u.avatar, u.isVip);
              }}
              onOpenShop={(cat) => {
                setAvatarOpen(false);
                setShopInitialTab(cat);
                setShopOpen(true);
              }}
              onClose={handleCloseAvatar}
            />
          )}

          {adminOpen && user.isAdmin && (
            <AdminModal token={token} onClose={() => setAdminOpen(false)} />
          )}

          {poolInvite && (
            <div className="fixed top-20 right-4 z-50 w-[300px] bg-[#0f131f] border border-emerald-400/45 rounded-xl p-4 shadow-2xl space-y-2.5">
              <div className="text-xs font-semibold text-emerald-300">
                Desafio de Sinuca · Mesa {poolInvite.tableIndex + 1}
              </div>
              <p className="text-xs text-zinc-200">
                <span className="font-semibold text-white">{poolInvite.fromName}</span> te convidou
                para uma partida de 8 Ball Pool!
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sendWs({ type: 'pool:respond', inviteId: poolInvite.id, accept: false });
                    setPoolInvite(null);
                  }}
                  className="flex-1 py-1.5 text-xs font-medium rounded-lg bg-white/10 hover:bg-white/18 text-zinc-200 cursor-pointer"
                >
                  Recusar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sendWs({ type: 'pool:respond', inviteId: poolInvite.id, accept: true });
                    setPoolInvite(null);
                  }}
                  className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
                >
                  Aceitar
                </button>
              </div>
            </div>
          )}

          {poolOpen && (
            <PoolGameModal
              tableIndex={poolTableIndex}
              user={user}
              otherPlayers={otherPlayers}
              activeMatch={activePoolMatch}
              incomingShot={incomingPoolShot}
              onInvitePlayer={(targetUserId, tIdx) =>
                sendWs({ type: 'pool:invite', targetUserId, tableIndex: tIdx })
              }
              onSendShot={(matchId, shot) => sendWs({ type: 'pool:shot', matchId, shot })}
              onSyncTurn={(matchId, nextTurnIdx) =>
                sendWs({ type: 'pool:turn_sync', matchId, nextTurnIdx })
              }
              onLeaveMatch={(matchId) => {
                sendWs({ type: 'pool:leave', matchId });
                setActivePoolMatch(null);
              }}
              onClose={() => setPoolOpen(false)}
            />
          )}

          {toast && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 text-xs font-medium text-white bg-[#10131e]/95 border border-amber-400/35 rounded-lg shadow-xl">
              {toast}
            </div>
          )}
        </>
      )}
      <OfflineIndicator />
    </div>
  );
}
