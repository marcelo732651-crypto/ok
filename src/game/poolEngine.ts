// Pure 2D 8 Ball Pool Physics & Official Rule Engine

export const TABLE_W = 880;
export const TABLE_H = 440;
export const BALL_R = 13.2;
export const POCKET_R = 23.5;
export const MAX_SHOT_SPEED = 1120; // px/s

export type BallGroup = 'solid' | 'stripe' | null;

export interface PoolBall {
  id: number; // 0 = cue, 1..7 = solids, 8 = black eight, 9..15 = stripes
  x: number;
  y: number;
  vx: number;
  vy: number;
  pocketed: boolean;
  sinking: number; // 0..1 animation scale while dropping into pocket
  sinkX: number;
  sinkY: number;
  stripeAngle: number;
}

export interface Pocket {
  x: number;
  y: number;
  r: number;
}

export const POCKETS: Pocket[] = [
  { x: 6, y: 6, r: POCKET_R },
  { x: TABLE_W / 2, y: -4, r: POCKET_R * 0.94 },
  { x: TABLE_W - 6, y: 6, r: POCKET_R },
  { x: 6, y: TABLE_H - 6, r: POCKET_R },
  { x: TABLE_W / 2, y: TABLE_H + 4, r: POCKET_R * 0.94 },
  { x: TABLE_W - 6, y: TABLE_H - 6, r: POCKET_R },
];

export const BALL_COLORS: Record<number, string> = {
  0: '#f7f7f2',
  1: '#f4c524', // yellow
  2: '#1f5fd6', // blue
  3: '#dc2b2b', // red
  4: '#6e2db8', // purple
  5: '#f26a1b', // orange
  6: '#178349', // green
  7: '#7a1f24', // maroon
  8: '#15151a', // black
  9: '#f4c524',
  10: '#1f5fd6',
  11: '#dc2b2b',
  12: '#6e2db8',
  13: '#f26a1b',
  14: '#178349',
  15: '#7a1f24',
};

export function isSolid(id: number): boolean {
  return id >= 1 && id <= 7;
}

export function isStripe(id: number): boolean {
  return id >= 9 && id <= 15;
}

export function ballGroup(id: number): BallGroup {
  if (isSolid(id)) return 'solid';
  if (isStripe(id)) return 'stripe';
  return null;
}

export function createInitialRack(): PoolBall[] {
  const balls: PoolBall[] = [];
  // Cue ball at head spot
  balls.push({
    id: 0,
    x: TABLE_W * 0.25,
    y: TABLE_H / 2,
    vx: 0,
    vy: 0,
    pocketed: false,
    sinking: 0,
    sinkX: 0,
    sinkY: 0,
    stripeAngle: 0,
  });

  // Official rack order: 8-ball dead center, corners opposite groups
  const order = [
    1,
    9, 2,
    10, 8, 3,
    4, 14, 11, 12,
    13, 5, 15, 6, 7,
  ];
  const apexX = TABLE_W * 0.72;
  const apexY = TABLE_H / 2;
  const spacing = BALL_R * 2.02;
  const rowDx = spacing * Math.cos(Math.PI / 6);

  let idx = 0;
  for (let row = 0; row < 5; row++) {
    const startY = apexY - (row * spacing) / 2;
    for (let col = 0; col <= row; col++) {
      const id = order[idx++];
      balls.push({
        id,
        x: apexX + row * rowDx,
        y: startY + col * spacing,
        vx: 0,
        vy: 0,
        pocketed: false,
        sinking: 0,
        sinkX: 0,
        sinkY: 0,
        stripeAngle: ((id * 1.17) % Math.PI) - Math.PI / 2,
      });
    }
  }
  return balls;
}

export interface ShotOutcomeTracker {
  firstHitId: number | null;
  pocketedIds: number[];
  cueScratch: boolean;
  hitRailCount: number;
}

export interface StepSoundEvents {
  ballHits: number[]; // relative intensities 0..1
  railHits: number[];
  pocketDrops: number;
}

export function createShotTracker(): ShotOutcomeTracker {
  return {
    firstHitId: null,
    pocketedIds: [],
    cueScratch: false,
    hitRailCount: 0,
  };
}

export function areBallsMoving(balls: PoolBall[]): boolean {
  for (const b of balls) {
    if (b.sinking > 0 && b.sinking < 1) return true;
    if (!b.pocketed && (Math.abs(b.vx) > 2.2 || Math.abs(b.vy) > 2.2)) return true;
  }
  return false;
}

export function stepPhysics(
  balls: PoolBall[],
  dt: number,
  tracker: ShotOutcomeTracker,
  pendingSpin: { x: number; y: number }
): StepSoundEvents {
  const events: StepSoundEvents = { ballHits: [], railHits: [], pocketDrops: 0 };
  const subSteps = 8;
  const subDt = Math.min(dt, 0.04) / subSteps;
  const frictionPerSec = 0.72; // realistic emerald felt drag

  for (let s = 0; s < subSteps; s++) {
    // 1. Move active balls & apply felt rolling friction
    for (const b of balls) {
      if (b.pocketed) {
        if (b.sinking > 0 && b.sinking < 1) {
          b.sinking = Math.min(1, b.sinking + subDt * 4.2);
          b.x += (b.sinkX - b.x) * Math.min(1, subDt * 12);
          b.y += (b.sinkY - b.y) * Math.min(1, subDt * 12);
        }
        continue;
      }

      b.x += b.vx * subDt;
      b.y += b.vy * subDt;

      const speed = Math.hypot(b.vx, b.vy);
      if (speed > 0) {
        const drop = (frictionPerSec * speed * 0.42 + 125) * subDt;
        const nextSpeed = Math.max(0, speed - drop);
        const scale = nextSpeed / speed;
        b.vx *= scale;
        b.vy *= scale;
        if (nextSpeed < 2.2) {
          b.vx = 0;
          b.vy = 0;
        }
      }

      // 2. Pocket capture check BEFORE rail bounce so corner pockets feel smooth & fair
      for (const p of POCKETS) {
        const pd = Math.hypot(b.x - p.x, b.y - p.y);
        if (pd < p.r) {
          b.pocketed = true;
          b.sinking = 0.02;
          b.sinkX = p.x;
          b.sinkY = p.y;
          b.vx = 0;
          b.vy = 0;
          events.pocketDrops += 1;
          if (b.id === 0) {
            tracker.cueScratch = true;
          } else {
            tracker.pocketedIds.push(b.id);
          }
          break;
        }
      }
      if (b.pocketed) continue;

      // 3. Rail cushion rebounds (leaving pocket openings clear)
      const nearMidPocketX = Math.abs(b.x - TABLE_W / 2) < POCKET_R * 0.85;
      const nearCornerTopBottom = b.x < POCKET_R * 1.15 || b.x > TABLE_W - POCKET_R * 1.15;
      const nearCornerLeftRight = b.y < POCKET_R * 1.15 || b.y > TABLE_H - POCKET_R * 1.15;

      if (!nearCornerLeftRight) {
        if (b.x - BALL_R < 0) {
          b.x = BALL_R;
          b.vx = Math.abs(b.vx) * 0.83;
          tracker.hitRailCount += 1;
          if (Math.abs(b.vx) > 25) events.railHits.push(Math.min(1, Math.abs(b.vx) / 700));
        } else if (b.x + BALL_R > TABLE_W) {
          b.x = TABLE_W - BALL_R;
          b.vx = -Math.abs(b.vx) * 0.83;
          tracker.hitRailCount += 1;
          if (Math.abs(b.vx) > 25) events.railHits.push(Math.min(1, Math.abs(b.vx) / 700));
        }
      }
      if (!nearMidPocketX && !nearCornerTopBottom) {
        if (b.y - BALL_R < 0) {
          b.y = BALL_R;
          b.vy = Math.abs(b.vy) * 0.83;
          tracker.hitRailCount += 1;
          if (Math.abs(b.vy) > 25) events.railHits.push(Math.min(1, Math.abs(b.vy) / 700));
        } else if (b.y + BALL_R > TABLE_H) {
          b.y = TABLE_H - BALL_R;
          b.vy = -Math.abs(b.vy) * 0.83;
          tracker.hitRailCount += 1;
          if (Math.abs(b.vy) > 25) events.railHits.push(Math.min(1, Math.abs(b.vy) / 700));
        }
      }
      // Hard outer safety clamp so no ball can ever escape the table
      b.x = Math.max(BALL_R, Math.min(TABLE_W - BALL_R, b.x));
      b.y = Math.max(BALL_R, Math.min(TABLE_H - BALL_R, b.y));
    }

    // 4. Elastic ball-to-ball collisions
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (a.pocketed) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (b.pocketed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = BALL_R * 2;
        if (dist > 0.0001 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          a.x -= nx * (overlap * 0.5);
          a.y -= ny * (overlap * 0.5);
          b.x += nx * (overlap * 0.5);
          b.y += ny * (overlap * 0.5);

          const rvx = a.vx - b.vx;
          const rvy = a.vy - b.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal > 0) {
            const restitution = 0.94;
            const impulse = (-(1 + restitution) * velAlongNormal) / 2;
            // Apply symmetric impulse
            a.vx += impulse * nx;
            a.vy += impulse * ny;
            b.vx -= impulse * nx;
            b.vy -= impulse * ny;

            // Track first ball struck by the cue ball
            if (tracker.firstHitId === null) {
              if (a.id === 0) tracker.firstHitId = b.id;
              else if (b.id === 0) tracker.firstHitId = a.id;
            }

            // Apply follow / draw / side english to cue ball on first impact
            if ((a.id === 0 || b.id === 0) && (pendingSpin.x !== 0 || pendingSpin.y !== 0)) {
              const cue = a.id === 0 ? a : b;
              const dirX = a.id === 0 ? nx : -nx;
              const dirY = a.id === 0 ? ny : -ny;
              const perpX = -dirY;
              const perpY = dirX;
              const spinBoost = Math.min(340, velAlongNormal * 0.55);
              cue.vx += dirX * pendingSpin.y * spinBoost + perpX * pendingSpin.x * spinBoost * 0.65;
              cue.vy += dirY * pendingSpin.y * spinBoost + perpY * pendingSpin.x * spinBoost * 0.65;
              pendingSpin.x = 0;
              pendingSpin.y = 0;
            }

            if (velAlongNormal > 18) {
              events.ballHits.push(Math.min(1, velAlongNormal / 850));
            }
          }
        }
      }
    }
  }
  return events;
}

export interface AimGuideResult {
  ghostX: number;
  ghostY: number;
  hitBall: PoolBall | null;
  targetDirX: number;
  targetDirY: number;
  cueDeflectX: number;
  cueDeflectY: number;
  isLegal: boolean;
}

export function isTargetBallLegal(
  ballId: number,
  myGroup: BallGroup,
  balls: PoolBall[]
): boolean {
  if (ballId === 0) return false;
  if (myGroup === null) {
    // Open table: any solid or stripe (not 8-ball first)
    return ballId !== 8;
  }
  const remaining = balls.filter((b) => !b.pocketed && ballGroup(b.id) === myGroup).length;
  if (remaining === 0) return ballId === 8;
  return ballGroup(ballId) === myGroup;
}

export function computeAimGuide(
  balls: PoolBall[],
  angle: number,
  myGroup: BallGroup
): AimGuideResult | null {
  const cue = balls.find((b) => b.id === 0 && !b.pocketed);
  if (!cue) return null;

  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  let bestT = 1000;
  let hitBall: PoolBall | null = null;
  const hitRadius = BALL_R * 2;

  // Ray-circle intersection against every active object ball
  for (const b of balls) {
    if (b.id === 0 || b.pocketed) continue;
    const fx = cue.x - b.x;
    const fy = cue.y - b.y;
    const bCoef = 2 * (fx * dx + fy * dy);
    const cCoef = fx * fx + fy * fy - hitRadius * hitRadius;
    const disc = bCoef * bCoef - 4 * cCoef;
    if (disc < 0) continue;
    const t = (-bCoef - Math.sqrt(disc)) / 2;
    if (t > 0 && t < bestT) {
      bestT = t;
      hitBall = b;
    }
  }

  // Also clamp to cushion rails if no ball is hit
  let wallT = 1000;
  if (dx > 0.0001) wallT = Math.min(wallT, (TABLE_W - BALL_R - cue.x) / dx);
  if (dx < -0.0001) wallT = Math.min(wallT, (BALL_R - cue.x) / dx);
  if (dy > 0.0001) wallT = Math.min(wallT, (TABLE_H - BALL_R - cue.y) / dy);
  if (dy < -0.0001) wallT = Math.min(wallT, (BALL_R - cue.y) / dy);

  if (!hitBall || wallT < bestT) {
    const t = Math.max(0, wallT);
    return {
      ghostX: cue.x + dx * t,
      ghostY: cue.y + dy * t,
      hitBall: null,
      targetDirX: 0,
      targetDirY: 0,
      cueDeflectX: 0,
      cueDeflectY: 0,
      isLegal: true,
    };
  }

  const ghostX = cue.x + dx * bestT;
  const ghostY = cue.y + dy * bestT;
  const nx = (hitBall.x - ghostX) / hitRadius;
  const ny = (hitBall.y - ghostY) / hitRadius;

  // Tangent deflection direction for cue ball
  const dot = dx * nx + dy * ny;
  let cueDeflectX = dx - dot * nx;
  let cueDeflectY = dy - dot * ny;
  const defLen = Math.hypot(cueDeflectX, cueDeflectY);
  if (defLen > 0.01) {
    cueDeflectX /= defLen;
    cueDeflectY /= defLen;
  } else {
    cueDeflectX = 0;
    cueDeflectY = 0;
  }

  return {
    ghostX,
    ghostY,
    hitBall,
    targetDirX: nx,
    targetDirY: ny,
    cueDeflectX,
    cueDeflectY,
    isLegal: isTargetBallLegal(hitBall.id, myGroup, balls),
  };
}

export interface TurnResolution {
  nextTurn: 0 | 1;
  groups: [BallGroup, BallGroup];
  ballInHand: boolean;
  winner: 0 | 1 | null;
  message: string;
  foul: boolean;
}

export function resolveTurnOutcome(
  currentTurn: 0 | 1,
  groups: [BallGroup, BallGroup],
  balls: PoolBall[],
  tracker: ShotOutcomeTracker,
  playerNames: [string, string]
): TurnResolution {
  const otherTurn: 0 | 1 = currentTurn === 0 ? 1 : 0;
  const nextGroups: [BallGroup, BallGroup] = [groups[0], groups[1]];
  const myGroup = nextGroups[currentTurn];
  const pocketedEight = tracker.pocketedIds.includes(8);
  const myRemainingBefore = myGroup
    ? balls.filter((b) => !b.pocketed && ballGroup(b.id) === myGroup).length +
      tracker.pocketedIds.filter((id) => ballGroup(id) === myGroup).length
    : 7;

  // 1. 8-ball pocketed!
  if (pocketedEight) {
    const canWin = myGroup !== null && myRemainingBefore === 0 && !tracker.cueScratch;
    if (canWin) {
      return {
        nextTurn: currentTurn,
        groups: nextGroups,
        ballInHand: false,
        winner: currentTurn,
        message: `${playerNames[currentTurn]} encaçapou a bola 8 e venceu!`,
        foul: false,
      };
    }
    return {
      nextTurn: otherTurn,
      groups: nextGroups,
      ballInHand: false,
      winner: otherTurn,
      message: tracker.cueScratch
        ? `Falta na bola 8! ${playerNames[otherTurn]} venceu!`
        : `${playerNames[currentTurn]} derrubou a 8 antes da hora! ${playerNames[otherTurn]} venceu!`,
      foul: true,
    };
  }

  // 2. Check fouls (scratch, no ball hit, wrong first ball)
  let foul = false;
  let foulMsg = '';
  if (tracker.cueScratch) {
    foul = true;
    foulMsg = `Falta! Bola branca na caçapa — ${playerNames[otherTurn]} tem bola na mão.`;
  } else if (tracker.firstHitId === null) {
    foul = true;
    foulMsg = `Falta! Nenhuma bola atingida — ${playerNames[otherTurn]} tem bola na mão.`;
  } else if (myGroup !== null) {
    const hitEightLegally = myRemainingBefore === 0 && tracker.firstHitId === 8;
    const hitOwnGroup = ballGroup(tracker.firstHitId) === myGroup;
    if (!hitOwnGroup && !hitEightLegally) {
      foul = true;
      foulMsg = `Falta! Bateu primeiro na bola errada — ${playerNames[otherTurn]} tem bola na mão.`;
    }
  }

  // 3. Assign groups on open table when a ball is legally pocketed
  let pocketedOwn = false;
  const nonEight = tracker.pocketedIds.filter((id) => id !== 8);
  if (!foul && nonEight.length > 0) {
    if (nextGroups[0] === null && nextGroups[1] === null) {
      const firstGroup = ballGroup(nonEight[0]);
      if (firstGroup) {
        nextGroups[currentTurn] = firstGroup;
        nextGroups[otherTurn] = firstGroup === 'solid' ? 'stripe' : 'solid';
        pocketedOwn = true;
      }
    } else if (nextGroups[currentTurn] !== null) {
      pocketedOwn = nonEight.some((id) => ballGroup(id) === nextGroups[currentTurn]);
    }
  }

  if (foul) {
    return {
      nextTurn: otherTurn,
      groups: nextGroups,
      ballInHand: true,
      winner: null,
      message: foulMsg,
      foul: true,
    };
  }

  if (pocketedOwn) {
    return {
      nextTurn: currentTurn,
      groups: nextGroups,
      ballInHand: false,
      winner: null,
      message: `${playerNames[currentTurn]} encaçapou! Continua jogando.`,
      foul: false,
    };
  }

  return {
    nextTurn: otherTurn,
    groups: nextGroups,
    ballInHand: false,
    winner: null,
    message: `Vez de ${playerNames[otherTurn]}.`,
    foul: false,
  };
}

export function isCuePositionValid(x: number, y: number, balls: PoolBall[]): boolean {
  if (x < BALL_R + 2 || x > TABLE_W - BALL_R - 2 || y < BALL_R + 2 || y > TABLE_H - BALL_R - 2) {
    return false;
  }
  for (const b of balls) {
    if (b.id === 0 || b.pocketed) continue;
    if (Math.hypot(b.x - x, b.y - y) < BALL_R * 2.05) return false;
  }
  return true;
}

export function computeBotShot(
  balls: PoolBall[],
  botGroup: BallGroup
): { angle: number; power: number } {
  const cue = balls.find((b) => b.id === 0 && !b.pocketed);
  if (!cue) return { angle: 0, power: 0.7 };

  const legalTargets = balls.filter(
    (b) => !b.pocketed && isTargetBallLegal(b.id, botGroup, balls)
  );
  if (legalTargets.length === 0) return { angle: 0, power: 0.65 };

  let bestScore = -9999;
  let bestAngle = 0;
  let bestPower = 0.65;

  for (const target of legalTargets) {
    for (const pocket of POCKETS) {
      const tpx = pocket.x - target.x;
      const tpy = pocket.y - target.y;
      const tpDist = Math.hypot(tpx, tpy);
      if (tpDist < 1) continue;
      const dirX = tpx / tpDist;
      const dirY = tpy / tpDist;

      // Ghost ball position directly behind target toward pocket
      const gx = target.x - dirX * (BALL_R * 2);
      const gy = target.y - dirY * (BALL_R * 2);
      const cgx = gx - cue.x;
      const cgy = gy - cue.y;
      const cgDist = Math.hypot(cgx, cgy);
      if (cgDist < 1) continue;

      const angle = Math.atan2(cgy, cgx);
      const dot = (cgx / cgDist) * dirX + (cgy / cgDist) * dirY;
      if (dot < 0.25) continue; // extreme impossible cut angle

      // Verify line of sight
      const guide = computeAimGuide(balls, angle, botGroup);
      if (!guide || !guide.hitBall || guide.hitBall.id !== target.id) continue;

      const score = dot * 120 - cgDist * 0.08 - tpDist * 0.06;
      if (score > bestScore) {
        bestScore = score;
        bestAngle = angle;
        bestPower = Math.max(0.42, Math.min(0.88, 0.36 + (cgDist + tpDist) / 980));
      }
    }
  }

  if (bestScore < -5000) {
    // Fallback: aim straight at closest legal ball
    const t = legalTargets[0];
    bestAngle = Math.atan2(t.y - cue.y, t.x - cue.x);
    bestPower = 0.68;
  }

  // Slight humanizing variance so bot feels fun and beatable
  const jitter = (Math.random() - 0.5) * 0.035;
  return { angle: bestAngle + jitter, power: bestPower };
}
