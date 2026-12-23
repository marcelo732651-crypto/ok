import React, { useEffect, useRef, useState } from 'react';
import { Bot, RotateCcw, Users, Volume2, VolumeX, X } from 'lucide-react';
import {
  areBallsMoving,
  BALL_COLORS,
  BALL_R,
  computeAimGuide,
  computeBotShot,
  createInitialRack,
  createShotTracker,
  isCuePositionValid,
  isStripe,
  MAX_SHOT_SPEED,
  POCKETS,
  resolveTurnOutcome,
  stepPhysics,
  TABLE_H,
  TABLE_W,
  type BallGroup,
  type PoolBall,
  type ShotOutcomeTracker,
} from '../game/poolEngine';
import { poolAudio } from '../game/poolAudio';
import type { PlayerState, PoolMatchInfo, PoolShotData, UserProfile } from '../shared/types';

type PoolMode = 'bot' | 'local' | 'online';

interface PoolGameModalProps {
  tableIndex: 0 | 1;
  user: UserProfile;
  otherPlayers: PlayerState[];
  activeMatch: PoolMatchInfo | null;
  incomingShot: { seq: number; matchId: string; shooterId: string; shot: PoolShotData } | null;
  onInvitePlayer: (targetUserId: string, tableIndex: 0 | 1) => void;
  onSendShot: (matchId: string, shot: PoolShotData) => void;
  onSyncTurn: (matchId: string, nextTurnIdx: 0 | 1) => void;
  onLeaveMatch: (matchId: string) => void;
  onClose: () => void;
}

const RAIL_PAD = 42;
const CANVAS_W = TABLE_W + RAIL_PAD * 2;
const CANVAS_H = TABLE_H + RAIL_PAD * 2;

export const PoolGameModal: React.FC<PoolGameModalProps> = ({
  tableIndex,
  user,
  otherPlayers,
  activeMatch,
  incomingShot,
  onInvitePlayer,
  onSendShot,
  onSyncTurn,
  onLeaveMatch,
  onClose,
}) => {
  const [mode, setMode] = useState<PoolMode>(activeMatch ? 'online' : 'bot');
  const [soundOn, setSoundOn] = useState(true);
  const [powerDisplay, setPowerDisplay] = useState(0);
  const [spin, setSpin] = useState({ x: 0, y: 0 });
  const [showSpinPad, setShowSpinPad] = useState(false);
  const [inviteTargetId, setInviteTargetId] = useState(otherPlayers[0]?.id || '');
  const [inviteSentLabel, setInviteSentLabel] = useState('');

  const [hud, setHud] = useState<{
    turn: 0 | 1;
    groups: [BallGroup, BallGroup];
    remaining: [number[], number[]];
    ballInHand: boolean;
    winner: 0 | 1 | null;
    message: string;
    names: [string, string];
  }>({
    turn: 0,
    groups: [null, null],
    remaining: [
      [1, 2, 3, 4, 5, 6, 7],
      [9, 10, 11, 12, 13, 14, 15],
    ],
    ballInHand: false,
    winner: null,
    message: 'Arraste na mesa para mirar e puxe o taco para tacar!',
    names: [user.displayName, 'Bot Clube'],
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballsRef = useRef<PoolBall[]>(createInitialRack());
  const turnRef = useRef<0 | 1>(0);
  const groupsRef = useRef<[BallGroup, BallGroup]>([null, null]);
  const ballInHandRef = useRef(false);
  const winnerRef = useRef<0 | 1 | null>(null);
  const movingRef = useRef(false);
  const trackerRef = useRef<ShotOutcomeTracker>(createShotTracker());
  const pendingSpinRef = useRef({ x: 0, y: 0 });
  const aimAngleRef = useRef(0);
  const powerRef = useRef(0);
  const draggingAimRef = useRef(false);
  const draggingCueBallRef = useRef(false);
  const botTimeoutRef = useRef<number | null>(null);
  const lastShotSeqRef = useRef(0);

  const localPlayerIdx: 0 | 1 =
    activeMatch && activeMatch.players[1].id === user.id ? 1 : 0;

  const namesRef = useRef<[string, string]>([user.displayName, 'Bot Clube']);
  const modeRef = useRef<PoolMode>(mode);
  const activeMatchRef = useRef<PoolMatchInfo | null>(activeMatch);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    activeMatchRef.current = activeMatch;
    if (activeMatch) {
      setMode('online');
      resetGame('online', activeMatch);
    }
  }, [activeMatch?.matchId]);

  useEffect(() => {
    poolAudio.enabled = soundOn;
  }, [soundOn]);

  const computeRemaining = (balls: PoolBall[], groups: [BallGroup, BallGroup]): [number[], number[]] => {
    const solids = balls.filter((b) => !b.pocketed && b.id >= 1 && b.id <= 7).map((b) => b.id);
    const stripes = balls.filter((b) => !b.pocketed && b.id >= 9 && b.id <= 15).map((b) => b.id);
    const eight = balls.some((b) => !b.pocketed && b.id === 8);
    if (groups[0] === 'solid') return [solids.length ? solids : eight ? [8] : [], stripes.length ? stripes : eight ? [8] : []];
    if (groups[0] === 'stripe') return [stripes.length ? stripes : eight ? [8] : [], solids.length ? solids : eight ? [8] : []];
    return [solids, stripes];
  };

  const syncHud = (message: string) => {
    setHud({
      turn: turnRef.current,
      groups: [groupsRef.current[0], groupsRef.current[1]],
      remaining: computeRemaining(ballsRef.current, groupsRef.current),
      ballInHand: ballInHandRef.current,
      winner: winnerRef.current,
      message,
      names: [namesRef.current[0], namesRef.current[1]],
    });
  };

  const resetGame = (targetMode: PoolMode, match?: PoolMatchInfo | null) => {
    if (botTimeoutRef.current) {
      clearTimeout(botTimeoutRef.current);
      botTimeoutRef.current = null;
    }
    ballsRef.current = createInitialRack();
    turnRef.current = 0;
    groupsRef.current = [null, null];
    ballInHandRef.current = false;
    winnerRef.current = null;
    movingRef.current = false;
    trackerRef.current = createShotTracker();
    pendingSpinRef.current = { x: 0, y: 0 };
    aimAngleRef.current = 0;
    powerRef.current = 0;
    setPowerDisplay(0);
    setSpin({ x: 0, y: 0 });

    if (targetMode === 'online' && match) {
      namesRef.current = [match.players[0].name, match.players[1].name];
      syncHud(
        match.players[0].id === user.id
          ? 'Sua saída! Mire e puxe a barra de força.'
          : `${match.players[0].name} vai dar a saída.`
      );
    } else if (targetMode === 'local') {
      namesRef.current = [user.displayName, 'Jogador 2'];
      syncHud(`Saída de ${user.displayName}! Arraste na mesa para mirar.`);
    } else {
      namesRef.current = [user.displayName, 'Bot Clube'];
      syncHud('Sua saída! Arraste na mesa para mirar e puxe o taco.');
    }
  };

  const canLocalAct = () => {
    if (winnerRef.current !== null || movingRef.current) return false;
    if (modeRef.current === 'bot') return turnRef.current === 0;
    if (modeRef.current === 'online') {
      if (!activeMatchRef.current) return false;
      return turnRef.current === localPlayerIdx;
    }
    return true;
  };

  const executeShot = (shot: PoolShotData, broadcast: boolean) => {
    const cue = ballsRef.current.find((b) => b.id === 0);
    if (!cue) return;
    if (typeof shot.cueX === 'number' && typeof shot.cueY === 'number') {
      cue.x = shot.cueX;
      cue.y = shot.cueY;
      cue.pocketed = false;
      cue.sinking = 0;
    }
    const power = Math.max(0.1, Math.min(1, shot.power));
    const speed = power * MAX_SHOT_SPEED;
    aimAngleRef.current = shot.angle;
    cue.vx = Math.cos(shot.angle) * speed;
    cue.vy = Math.sin(shot.angle) * speed;
    pendingSpinRef.current = { x: shot.spinX, y: shot.spinY };
    trackerRef.current = createShotTracker();
    movingRef.current = true;
    ballInHandRef.current = false;
    powerRef.current = 0;
    setPowerDisplay(0);
    poolAudio.playBallHit(Math.min(1, power * 1.1));

    if (broadcast && modeRef.current === 'online' && activeMatchRef.current) {
      onSendShot(activeMatchRef.current.matchId, shot);
    }
  };

  // Receive opponent's shot in real-time Online 1v1 mode
  useEffect(() => {
    if (!incomingShot || !activeMatch) return;
    if (incomingShot.matchId !== activeMatch.matchId) return;
    if (incomingShot.seq === lastShotSeqRef.current) return;
    lastShotSeqRef.current = incomingShot.seq;
    if (incomingShot.shooterId === user.id) return;
    executeShot(incomingShot.shot, false);
  }, [incomingShot, activeMatch, user.id]);

  // Bot turn scheduler
  const maybeScheduleBot = () => {
    if (modeRef.current !== 'bot' || winnerRef.current !== null || turnRef.current !== 1) return;
    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    botTimeoutRef.current = window.setTimeout(() => {
      if (modeRef.current !== 'bot' || turnRef.current !== 1 || winnerRef.current !== null) return;
      const cue = ballsRef.current.find((b) => b.id === 0);
      if (ballInHandRef.current && cue) {
        // Pick a safe free spot for bot ball-in-hand
        const spots = [
          [TABLE_W * 0.25, TABLE_H * 0.5],
          [TABLE_W * 0.28, TABLE_H * 0.3],
          [TABLE_W * 0.28, TABLE_H * 0.7],
          [TABLE_W * 0.5, TABLE_H * 0.5],
        ];
        for (const [sx, sy] of spots) {
          if (isCuePositionValid(sx, sy, ballsRef.current)) {
            cue.x = sx;
            cue.y = sy;
            cue.pocketed = false;
            cue.sinking = 0;
            break;
          }
        }
        ballInHandRef.current = false;
      }
      const botShot = computeBotShot(ballsRef.current, groupsRef.current[1]);
      executeShot(
        {
          angle: botShot.angle,
          power: botShot.power,
          spinX: 0,
          spinY: 0,
          cueX: cue?.x,
          cueY: cue?.y,
        },
        false
      );
    }, 950);
  };

  // Main render + physics loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawTable = (ctx: CanvasRenderingContext2D) => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Outer mahogany wood frame
      const frameGrad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      frameGrad.addColorStop(0, '#5a301e');
      frameGrad.addColorStop(0.5, '#3b1e13');
      frameGrad.addColorStop(1, '#26120b');
      ctx.fillStyle = frameGrad;
      ctx.beginPath();
      ctx.roundRect(0, 0, CANVAS_W, CANVAS_H, 24);
      ctx.fill();

      // Inner wood bevel highlight
      ctx.strokeStyle = 'rgba(229, 169, 60, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(6, 6, CANVAS_W - 12, CANVAS_H - 12, 20);
      ctx.stroke();

      // Brass corner plates
      ctx.fillStyle = '#d9a441';
      for (const [cx, cy] of [
        [20, 20],
        [CANVAS_W - 20, 20],
        [20, CANVAS_H - 20],
        [CANVAS_W - 20, CANVAS_H - 20],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cushion dark border
      ctx.fillStyle = '#08472b';
      ctx.beginPath();
      ctx.roundRect(RAIL_PAD - 10, RAIL_PAD - 10, TABLE_W + 20, TABLE_H + 20, 12);
      ctx.fill();

      // Emerald tournament felt with warm overhead spotlight
      ctx.save();
      ctx.translate(RAIL_PAD, RAIL_PAD);
      const feltGrad = ctx.createRadialGradient(
        TABLE_W / 2,
        TABLE_H / 2,
        40,
        TABLE_W / 2,
        TABLE_H / 2,
        TABLE_W * 0.62
      );
      feltGrad.addColorStop(0, '#14945c');
      feltGrad.addColorStop(0.65, '#0e7447');
      feltGrad.addColorStop(1, '#094e30');
      ctx.fillStyle = feltGrad;
      ctx.fillRect(0, 0, TABLE_W, TABLE_H);

      // Subtle head string & foot spot markings
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(TABLE_W * 0.25, 0);
      ctx.lineTo(TABLE_W * 0.25, TABLE_H);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(TABLE_W * 0.25, TABLE_H / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(TABLE_W * 0.72, TABLE_H / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Diamond rail sights
      ctx.fillStyle = '#e5cf9c';
      for (const frac of [0.125, 0.25, 0.375, 0.625, 0.75, 0.875]) {
        const dx = TABLE_W * frac;
        for (const dy of [-22, TABLE_H + 22]) {
          ctx.beginPath();
          ctx.moveTo(dx, dy - 4);
          ctx.lineTo(dx + 4, dy);
          ctx.lineTo(dx, dy + 4);
          ctx.lineTo(dx - 4, dy);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 6 pockets with deep shadow
      for (const p of POCKETS) {
        const pg = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r + 3);
        pg.addColorStop(0, '#020203');
        pg.addColorStop(0.75, '#090a0d');
        pg.addColorStop(1, '#1d140e');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8 Ball Pool Aiming Guide & Ghost Ball
      const cue = ballsRef.current.find((b) => b.id === 0 && !b.pocketed);
      if (cue && !movingRef.current && winnerRef.current === null && canLocalAct()) {
        if (ballInHandRef.current) {
          ctx.strokeStyle = 'rgba(229, 169, 60, 0.9)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(cue.x, cue.y, BALL_R + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          const myGroup = groupsRef.current[turnRef.current];
          const guide = computeAimGuide(ballsRef.current, aimAngleRef.current, myGroup);
          if (guide) {
            ctx.strokeStyle = guide.isLegal
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(244, 63, 94, 0.88)';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(cue.x, cue.y);
            ctx.lineTo(guide.ghostX, guide.ghostY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Ghost circle
            ctx.strokeStyle = guide.isLegal
              ? 'rgba(255, 255, 255, 0.92)'
              : 'rgba(244, 63, 94, 0.95)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(guide.ghostX, guide.ghostY, BALL_R, 0, Math.PI * 2);
            ctx.stroke();

            if (guide.hitBall && guide.isLegal) {
              // Target ball predicted path arrow
              ctx.strokeStyle = '#f8d269';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(guide.hitBall.x, guide.hitBall.y);
              ctx.lineTo(
                guide.hitBall.x + guide.targetDirX * 85,
                guide.hitBall.y + guide.targetDirY * 85
              );
              ctx.stroke();

              // Cue ball tangent deflection hint
              if (Math.hypot(guide.cueDeflectX, guide.cueDeflectY) > 0.1) {
                ctx.strokeStyle = 'rgba(255,255,255,0.58)';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(guide.ghostX, guide.ghostY);
                ctx.lineTo(
                  guide.ghostX + guide.cueDeflectX * 52,
                  guide.ghostY + guide.cueDeflectY * 52
                );
                ctx.stroke();
              }
            } else if (!guide.isLegal) {
              // Forbidden red X
              ctx.strokeStyle = '#f43f5e';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(guide.ghostX - 6, guide.ghostY - 6);
              ctx.lineTo(guide.ghostX + 6, guide.ghostY + 6);
              ctx.moveTo(guide.ghostX + 6, guide.ghostY - 6);
              ctx.lineTo(guide.ghostX - 6, guide.ghostY + 6);
              ctx.stroke();
            }
          }
        }
      }

      // Draw billiard balls with glossy reflections, stripes & numbers
      for (const b of ballsRef.current) {
        if (b.pocketed && b.sinking >= 1) continue;
        const scale = b.pocketed ? Math.max(0.15, 1 - b.sinking * 0.85) : 1;
        const r = BALL_R * scale;

        // Soft ground shadow
        if (!b.pocketed) {
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath();
          ctx.ellipse(b.x + 2.5, b.y + 3.5, r * 0.96, r * 0.88, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.clip();

        if (isStripe(b.id)) {
          ctx.fillStyle = '#f7f7f2';
          ctx.fillRect(-r, -r, r * 2, r * 2);
          ctx.save();
          ctx.rotate(b.stripeAngle);
          ctx.fillStyle = BALL_COLORS[b.id];
          ctx.fillRect(-r * 1.1, -r * 0.56, r * 2.2, r * 1.12);
          ctx.restore();
        } else {
          ctx.fillStyle = BALL_COLORS[b.id];
          ctx.fillRect(-r, -r, r * 2, r * 2);
        }

        // Number circle badge
        if (b.id > 0) {
          ctx.fillStyle = '#fafaf5';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#111218';
          ctx.font = `bold ${Math.max(8, Math.round(r * 0.62))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(b.id), 0, 0.5);
        }

        // Glass specular sheen
        const spec = ctx.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.06, 0, 0, r);
        spec.addColorStop(0, 'rgba(255,255,255,0.62)');
        spec.addColorStop(0.28, 'rgba(255,255,255,0.12)');
        spec.addColorStop(0.75, 'rgba(0,0,0,0.08)');
        spec.addColorStop(1, 'rgba(0,0,0,0.44)');
        ctx.fillStyle = spec;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Rotating wooden cue stick pulling back with power
      if (cue && !movingRef.current && winnerRef.current === null && canLocalAct() && !ballInHandRef.current) {
        ctx.save();
        ctx.translate(cue.x, cue.y);
        ctx.rotate(aimAngleRef.current + Math.PI);
        const pullback = BALL_R + 14 + powerRef.current * 95;
        const cueLen = 250;

        // Cue shaft shadow
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(pullback, 2, cueLen, 6);

        // Tip (chalk blue)
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(pullback, -2.5, 6, 5);
        // Ferrule (ivory)
        ctx.fillStyle = '#f8f5ec';
        ctx.fillRect(pullback + 6, -2.7, 9, 5.4);
        // Tapered maple shaft
        ctx.fillStyle = '#e7c798';
        ctx.beginPath();
        ctx.moveTo(pullback + 15, -2.8);
        ctx.lineTo(pullback + cueLen * 0.56, -4.4);
        ctx.lineTo(pullback + cueLen * 0.56, 4.4);
        ctx.lineTo(pullback + 15, 2.8);
        ctx.closePath();
        ctx.fill();
        // Luxury dark butt with gold band
        ctx.fillStyle = '#e5a93c';
        ctx.fillRect(pullback + cueLen * 0.56, -4.5, 8, 9);
        ctx.fillStyle = '#2c1810';
        ctx.beginPath();
        ctx.moveTo(pullback + cueLen * 0.56 + 8, -4.5);
        ctx.lineTo(pullback + cueLen, -5.6);
        ctx.lineTo(pullback + cueLen, 5.6);
        ctx.lineTo(pullback + cueLen * 0.56 + 8, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (movingRef.current) {
        const soundEvents = stepPhysics(
          ballsRef.current,
          dt,
          trackerRef.current,
          pendingSpinRef.current
        );
        if (soundEvents.ballHits.length > 0) {
          poolAudio.playBallHit(Math.max(...soundEvents.ballHits));
        }
        if (soundEvents.railHits.length > 0) {
          poolAudio.playRailHit(Math.max(...soundEvents.railHits));
        }
        if (soundEvents.pocketDrops > 0) {
          poolAudio.playPocketDrop();
        }

        if (!areBallsMoving(ballsRef.current)) {
          movingRef.current = false;
          const res = resolveTurnOutcome(
            turnRef.current,
            groupsRef.current,
            ballsRef.current,
            trackerRef.current,
            namesRef.current
          );
          groupsRef.current = res.groups;
          turnRef.current = res.nextTurn;
          ballInHandRef.current = res.ballInHand;
          winnerRef.current = res.winner;

          // Respawn scratched cue ball ready for ball-in-hand
          const cue = ballsRef.current.find((b) => b.id === 0);
          if (cue && cue.pocketed) {
            cue.pocketed = false;
            cue.sinking = 0;
            cue.vx = 0;
            cue.vy = 0;
            cue.x = TABLE_W * 0.25;
            cue.y = TABLE_H / 2;
          }

          if (res.winner !== null) {
            poolAudio.playWin();
          }
          syncHud(res.message);

          if (modeRef.current === 'online' && activeMatchRef.current && res.winner === null) {
            onSyncTurn(activeMatchRef.current.matchId, res.nextTurn);
          } else {
            maybeScheduleBot();
          }
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) drawTable(ctx);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    };
  }, []);

  const toTableCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX - RAIL_PAD,
      y: (e.clientY - rect.top) * scaleY - RAIL_PAD,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canLocalAct()) return;
    const pt = toTableCoords(e);
    const cue = ballsRef.current.find((b) => b.id === 0 && !b.pocketed);
    if (!cue) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (ballInHandRef.current && Math.hypot(pt.x - cue.x, pt.y - cue.y) < BALL_R * 2.5) {
      draggingCueBallRef.current = true;
      return;
    }
    draggingAimRef.current = true;
    aimAngleRef.current = Math.atan2(pt.y - cue.y, pt.x - cue.x);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canLocalAct()) return;
    const pt = toTableCoords(e);
    const cue = ballsRef.current.find((b) => b.id === 0 && !b.pocketed);
    if (!cue) return;

    if (draggingCueBallRef.current) {
      const cx = Math.max(BALL_R + 2, Math.min(TABLE_W - BALL_R - 2, pt.x));
      const cy = Math.max(BALL_R + 2, Math.min(TABLE_H - BALL_R - 2, pt.y));
      if (isCuePositionValid(cx, cy, ballsRef.current)) {
        cue.x = cx;
        cue.y = cy;
      }
      return;
    }
    if (draggingAimRef.current) {
      aimAngleRef.current = Math.atan2(pt.y - cue.y, pt.x - cue.x);
    }
  };

  const handlePointerUp = () => {
    draggingAimRef.current = false;
    draggingCueBallRef.current = false;
  };

  // Power bar pull & release to fire!
  const handlePowerChange = (val: number) => {
    if (!canLocalAct() || ballInHandRef.current) return;
    powerRef.current = val;
    setPowerDisplay(val);
  };

  const releaseShot = () => {
    if (!canLocalAct() || ballInHandRef.current) return;
    const p = powerRef.current;
    if (p < 0.08) {
      powerRef.current = 0;
      setPowerDisplay(0);
      return;
    }
    const cue = ballsRef.current.find((b) => b.id === 0);
    executeShot(
      {
        angle: aimAngleRef.current,
        power: p,
        spinX: spin.x,
        spinY: spin.y,
        cueX: cue?.x,
        cueY: cue?.y,
      },
      true
    );
    setSpin({ x: 0, y: 0 });
  };

  const handleConfirmCuePlacement = () => {
    ballInHandRef.current = false;
    syncHud('Agora mire e puxe a barra de força para tacar!');
  };

  const renderGroupBadge = (idx: 0 | 1) => {
    const g = hud.groups[idx];
    const ids = hud.remaining[idx];
    if (!g) {
      return <span className="text-[10px] text-zinc-400">Mesa aberta</span>;
    }
    return (
      <div className="flex items-center gap-1 flex-wrap mt-1">
        <span className="text-[10px] font-semibold text-amber-300 mr-1">
          {g === 'solid' ? 'Lisas' : 'Listradas'}
        </span>
        {ids.map((id) => (
          <span
            key={id}
            style={{ backgroundColor: BALL_COLORS[id] }}
            className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center ${
              id === 8 ? 'text-white border border-white/40' : 'text-zinc-950'
            }`}
          >
            {id}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-black/82 overflow-y-auto">
      <div className="w-full max-w-[1060px] bg-[#0c0e16] border border-amber-400/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-base sm:text-lg font-semibold text-white whitespace-nowrap">
              8 Ball Pool · Mesa {tableIndex + 1}
            </span>
            <div className="flex items-center gap-1 p-0.5 bg-black/45 border border-white/10 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  if (activeMatch) onLeaveMatch(activeMatch.matchId);
                  setMode('bot');
                  resetGame('bot');
                }}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                  mode === 'bot' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Bot className="w-3 h-3" />
                Bot
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeMatch) onLeaveMatch(activeMatch.matchId);
                  setMode('local');
                  resetGame('local');
                }}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                  mode === 'local' ? 'bg-[#e5a93c] text-zinc-950 font-semibold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Users className="w-3 h-3" />
                2P Local
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {otherPlayers.length > 0 && mode !== 'online' && (
              <div className="hidden md:flex items-center gap-1.5">
                <select
                  value={inviteTargetId}
                  onChange={(e) => setInviteTargetId(e.target.value)}
                  className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                >
                  {otherPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const tid = inviteTargetId || otherPlayers[0]?.id;
                    if (tid) {
                      onInvitePlayer(tid, tableIndex);
                      setInviteSentLabel('Convite enviado!');
                      setTimeout(() => setInviteSentLabel(''), 2500);
                    }
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/30 cursor-pointer"
                >
                  {inviteSentLabel || 'Desafiar Online'}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Silenciar sinuca' : 'Ativar som da sinuca'}
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 cursor-pointer"
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => resetGame(mode, activeMatch)}
              title="Nova partida"
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeMatch) onLeaveMatch(activeMatch.matchId);
                onClose();
              }}
              aria-label="Fechar sinuca"
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-zinc-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Score / Player HUD */}
        <div className="px-4 sm:px-5 py-2.5 bg-black/35 border-b border-white/8 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-xl border ${
              hud.turn === 0 && hud.winner === null
                ? 'border-[#e5a93c] bg-[#e5a93c]/10'
                : 'border-white/8 bg-white/[0.02]'
            }`}
          >
            <div className="text-xs font-semibold text-white truncate">
              {hud.names[0]} {hud.turn === 0 && hud.winner === null ? '· Sua vez' : ''}
            </div>
            {renderGroupBadge(0)}
          </div>

          <div className="text-center max-w-[260px]">
            <div className="text-[11px] font-medium text-amber-200 leading-tight">{hud.message}</div>
            {hud.ballInHand && canLocalAct() && (
              <button
                type="button"
                onClick={handleConfirmCuePlacement}
                className="mt-1 px-2.5 py-0.5 text-[10px] font-semibold rounded bg-[#e5a93c] text-zinc-950 cursor-pointer"
              >
                Confirmar posição da branca
              </button>
            )}
          </div>

          <div
            className={`px-3 py-1.5 rounded-xl border text-right flex flex-col items-end ${
              hud.turn === 1 && hud.winner === null
                ? 'border-[#e5a93c] bg-[#e5a93c]/10'
                : 'border-white/8 bg-white/[0.02]'
            }`}
          >
            <div className="text-xs font-semibold text-white truncate">
              {hud.turn === 1 && hud.winner === null ? 'Jogando · ' : ''}
              {hud.names[1]}
            </div>
            {renderGroupBadge(1)}
          </div>
        </div>

        {/* Main Game Area: Power Slider + 8 Ball Canvas + Spin Pad */}
        <div className="p-3 sm:p-4 flex items-center justify-center gap-3 bg-[#090b12]">
          {/* Vertical Power Bar (Miniclip style) */}
          <div className="flex flex-col items-center gap-2 shrink-0 select-none">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Força
            </span>
            <div className="relative h-[220px] sm:h-[300px] w-10 rounded-xl bg-black/60 border border-white/15 flex flex-col items-center justify-between py-2 overflow-hidden">
              <div
                style={{ height: `${Math.round(powerDisplay * 100)}%` }}
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-emerald-500 via-amber-400 to-rose-500 opacity-75 pointer-events-none"
              />
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={powerDisplay}
                onChange={(e) => handlePowerChange(parseFloat(e.target.value))}
                onPointerUp={releaseShot}
                onMouseUp={releaseShot}
                onTouchEnd={releaseShot}
                aria-label="Força da tacada"
                className="relative z-10 w-[200px] sm:w-[270px] h-8 -rotate-90 origin-center translate-y-[84px] sm:translate-y-[118px] accent-[#e5a93c] cursor-grab active:cursor-grabbing opacity-90"
              />
            </div>
            <span className="text-[11px] font-mono-num text-amber-300 font-semibold">
              {Math.round(powerDisplay * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setShowSpinPad((v) => !v)}
              title="Ajustar efeito na bola branca"
              className="w-9 h-9 rounded-full bg-[#f7f7f2] border-2 border-amber-400/70 relative shadow cursor-pointer"
            >
              <span
                style={{
                  left: `${50 + spin.x * 32}%`,
                  top: `${50 - spin.y * 32}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-rose-600"
              />
            </button>
          </div>

          {/* Interactive 8 Ball Pool Canvas */}
          <div className="relative flex-1 max-w-[920px]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-auto rounded-2xl shadow-2xl touch-none cursor-crosshair select-none"
            />

            {/* Spin popup pad */}
            {showSpinPad && (
              <div className="absolute left-3 bottom-3 p-3 rounded-xl bg-[#0e111a] border border-amber-400/35 shadow-2xl flex flex-col items-center gap-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  Efeito na Branca
                </div>
                <div
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
                    const ny = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
                    setSpin({ x: nx, y: ny });
                  }}
                  className="w-20 h-20 rounded-full bg-[#f7f7f2] border-2 border-zinc-400 relative cursor-crosshair shadow-inner"
                >
                  <span
                    style={{
                      left: `${50 + spin.x * 36}%`,
                      top: `${50 - spin.y * 36}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-rose-600 border border-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSpin({ x: 0, y: 0 })}
                    className="text-[10px] text-zinc-300 hover:text-white cursor-pointer"
                  >
                    Centro
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSpinPad(false)}
                    className="text-[10px] text-amber-300 font-semibold cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}

            {/* Winner Overlay */}
            {hud.winner !== null && (
              <div className="absolute inset-0 bg-black/72 rounded-2xl flex flex-col items-center justify-center gap-3 p-4">
                <div className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                  Fim de Partida
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white text-center">
                  {hud.names[hud.winner]} venceu!
                </h3>
                <p className="text-xs text-zinc-300 text-center max-w-sm">{hud.message}</p>
                <button
                  type="button"
                  onClick={() => resetGame(mode, activeMatch)}
                  className="mt-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] cursor-pointer"
                >
                  Jogar novamente
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
