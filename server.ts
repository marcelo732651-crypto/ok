import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, type WebSocket } from 'ws';
import {
  CATALOG_BY_ID,
  CATALOG_ITEMS,
  COIN_PACKS,
  createDefaultAvatar,
  FREE_ITEM_IDS,
} from './src/shared/catalog.ts';
import { buildPixBrCode } from './src/shared/pix.ts';
import type {
  ActiveAnimationState,
  AvatarAppearance,
  ChatMessage,
  ClientToServerEvent,
  DJBoothState,
  DJQuotaState,
  DuoInvite,
  PixConfig,
  PixOrder,
  PlayerState,
  PoolInvite,
  PoolMatchInfo,
  RecentPurchase,
  ServerToClientEvent,
  TrackResult,
  UserProfile,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'club-state.json');

const CONFIGURED_ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'humilde1').trim().toLowerCase();
const CONFIGURED_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();

interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  passwordSalt: string;
  passwordHash: string;
  isAdmin: boolean;
  isVip: boolean;
  coins: number;
  ownedIds: string[];
  avatar: AvatarAppearance;
  createdAt: number;
}

interface PersistedState {
  users: Record<string, StoredUser>;
  messages: ChatMessage[];
  booths: DJBoothState[];
  activeBoothIndex: 0 | 1 | 2;
  recentPurchases: RecentPurchase[];
  pixConfig: PixConfig;
  pixOrders: PixOrder[];
}

function defaultPixConfig(): PixConfig {
  return {
    enabled: false,
    pixKey: '',
    receiverName: '',
    city: 'SAO PAULO',
    instructions:
      'Faça o Pix usando o QR Code ou a chave acima, depois informe o nome do pagador ou código do comprovante para o ADM aprovar.',
  };
}

function defaultBooths(): DJBoothState[] {
  return [
    {
      boothIndex: 0,
      name: 'Cabine 1 · Esquerda',
      track: null,
      startedAt: 0,
      djUserId: null,
      djName: null,
      isPlaying: false,
    },
    {
      boothIndex: 1,
      name: 'Cabine 2 · Central',
      track: null,
      startedAt: 0,
      djUserId: null,
      djName: null,
      isPlaying: false,
    },
    {
      boothIndex: 2,
      name: 'Cabine 3 · Direita',
      track: null,
      startedAt: 0,
      djUserId: null,
      djName: null,
      isPlaying: false,
    },
  ];
}

function loadState(): PersistedState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) as Partial<PersistedState>;
      return {
        users: raw.users && typeof raw.users === 'object' ? raw.users : {},
        messages: Array.isArray(raw.messages) ? raw.messages.slice(-80) : [],
        booths:
          Array.isArray(raw.booths) && raw.booths.length === 3 ? raw.booths : defaultBooths(),
        activeBoothIndex:
          raw.activeBoothIndex === 0 || raw.activeBoothIndex === 1 || raw.activeBoothIndex === 2
            ? raw.activeBoothIndex
            : 1,
        recentPurchases: Array.isArray(raw.recentPurchases) ? raw.recentPurchases.slice(-15) : [],
        pixConfig:
          raw.pixConfig && typeof raw.pixConfig === 'object'
            ? {
                enabled: Boolean(raw.pixConfig.enabled),
                pixKey: typeof raw.pixConfig.pixKey === 'string' ? raw.pixConfig.pixKey : '',
                receiverName:
                  typeof raw.pixConfig.receiverName === 'string' ? raw.pixConfig.receiverName : '',
                city:
                  typeof raw.pixConfig.city === 'string' && raw.pixConfig.city.trim()
                    ? raw.pixConfig.city
                    : 'SAO PAULO',
                instructions:
                  typeof raw.pixConfig.instructions === 'string'
                    ? raw.pixConfig.instructions
                    : defaultPixConfig().instructions,
              }
            : defaultPixConfig(),
        pixOrders: Array.isArray(raw.pixOrders) ? raw.pixOrders.slice(-300) : [],
      };
    }
  } catch (err) {
    console.error('Erro ao ler estado salvo, iniciando novo:', err);
  }
  return {
    users: {},
    messages: [],
    booths: defaultBooths(),
    activeBoothIndex: 1,
    recentPurchases: [],
    pixConfig: defaultPixConfig(),
    pixOrders: [],
  };
}

let state: PersistedState = loadState();
let saveTimer: NodeJS.Timeout | null = null;

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${STATE_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmp, STATE_FILE);
    } catch (err) {
      console.error('Erro ao salvar estado:', err);
    }
  }, 400);
}

// Crypto helpers (scrypt salted hashing)
function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function ensureAdminRecordExists(): StoredUser | null {
  const existing = Object.values(state.users).find(
    (u) => u.username.toLowerCase() === CONFIGURED_ADMIN_USERNAME
  );
  if (existing) return existing;
  return null;
}

function getAllCatalogIds(): string[] {
  return CATALOG_ITEMS.map((i) => i.id);
}

function toUserProfile(u: StoredUser): UserProfile {
  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    isAdmin: u.isAdmin,
    isVip: u.isAdmin || u.isVip,
    coins: u.isAdmin ? 999999 : u.coins,
    ownedIds: u.isAdmin ? getAllCatalogIds() : Array.from(new Set([...FREE_ITEM_IDS, ...u.ownedIds])),
    avatar: u.avatar,
    createdAt: u.createdAt,
  };
}

function isValidUsername(name: string): boolean {
  return /^[a-zA-Z0-9_.-]{3,20}$/.test(name);
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, n));
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function sanitizeAvatar(raw: Partial<AvatarAppearance>, user: StoredUser): AvatarAppearance {
  const base = user.avatar || createDefaultAvatar(0);
  const owned = new Set(user.isAdmin ? getAllCatalogIds() : [...FREE_ITEM_IDS, ...user.ownedIds]);
  const hexOk = (v: unknown, fallback: string) =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
  const pickOwned = (id: unknown, category: string[], fallback: string) => {
    if (typeof id !== 'string') return fallback;
    const item = CATALOG_BY_ID[id];
    if (!item || !category.includes(item.category)) return fallback;
    if (item.tier !== 'free' && !owned.has(id) && !user.isAdmin) return fallback;
    return id;
  };
  const pickEnum = <T extends string>(v: unknown, allowed: T[], fallback: T): T =>
    typeof v === 'string' && (allowed as string[]).includes(v) ? (v as T) : fallback;

  return {
    gender: pickEnum(raw.gender, ['M', 'F'], base.gender),
    skinColor: hexOk(raw.skinColor, base.skinColor),
    faceShape: pickEnum(
      raw.faceShape,
      ['oval', 'marcado', 'coracao', 'redondo', 'alongado', 'fino'],
      base.faceShape
    ),
    eyeShape: pickEnum(
      raw.eyeShape,
      ['natural', 'amendoado', 'grande', 'felino', 'caido', 'serio'],
      base.eyeShape
    ),
    eyeColor: hexOk(raw.eyeColor, base.eyeColor),
    noseShape: pickEnum(
      raw.noseShape,
      ['reto', 'fino', 'largo', 'arrebitado', 'aquilino', 'pequeno'],
      base.noseShape
    ),
    earStyle: pickEnum(
      raw.earStyle,
      ['normal', 'pequena', 'alongada', 'argola_ouro', 'diamante', 'piercing'],
      base.earStyle
    ),
    mouthStyle: pickEnum(
      raw.mouthStyle,
      ['natural', 'sorrindo', 'cheio', 'fino', 'serio', 'batom'],
      base.mouthStyle
    ),
    lipColor: hexOk(raw.lipColor, base.lipColor),
    browStyle: pickEnum(
      raw.browStyle,
      ['natural', 'arqueada', 'reta', 'grossa', 'fina'],
      base.browStyle
    ),
    beardStyle: pickEnum(
      raw.beardStyle,
      ['nenhuma', 'sombra', 'cavanhaque', 'cheia', 'bigode'],
      base.beardStyle
    ),
    hairId: pickOwned(raw.hairId, ['cabelo'], base.hairId),
    hairColor: hexOk(raw.hairColor, base.hairColor),
    topId: pickOwned(raw.topId, ['camisa', 'regata'], base.topId),
    topColor: hexOk(raw.topColor, base.topColor),
    tattooId: pickOwned(raw.tattooId, ['tatuagem'], base.tattooId),
    bottomId: pickOwned(raw.bottomId, ['calca'], base.bottomId),
    bottomColor: hexOk(raw.bottomColor, base.bottomColor),
    shoeId: pickOwned(raw.shoeId, ['calcado'], base.shoeId),
    shoeColor: hexOk(raw.shoeColor, base.shoeColor),
    accessoryId: pickOwned(raw.accessoryId, ['acessorio'], base.accessoryId || 'acc_nenhum'),
    hatId: pickOwned(raw.hatId, ['bone'], base.hatId || 'bone_nenhum'),
    glassesId: pickOwned(raw.glassesId, ['oculos'], base.glassesId || 'oculos_nenhum'),
    necklaceId: pickOwned(raw.necklaceId, ['colar'], base.necklaceId || 'colar_nenhum'),
    ringId: pickOwned(raw.ringId, ['anel'], base.ringId || 'anel_nenhum'),
    heightScale: clamp(Number(raw.heightScale ?? base.heightScale), 0.9, 1.08),
  };
}

// Sessions stored strictly in server memory (Bearer token auth)
interface SessionRecord {
  userId: string;
  expiresAt: number;
}
const sessions = new Map<string, SessionRecord>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function resolveSessionUser(token: string | undefined): StoredUser | null {
  if (!token) return null;
  const rec = sessions.get(token);
  if (!rec) return null;
  if (Date.now() > rec.expiresAt) {
    sessions.delete(token);
    return null;
  }
  const user = state.users[rec.userId];
  return user || null;
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

interface AuthedRequest extends Request {
  user?: StoredUser;
  token?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  const user = resolveSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sessão expirada. Faça login novamente.' });
    return;
  }
  req.user = user;
  req.token = token;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (!req.user?.isAdmin) {
      res.status(403).json({ error: 'Acesso restrito ao administrador.' });
      return;
    }
    next();
  });
}

// Real-time club presence & sockets
interface LiveClient {
  ws: WebSocket;
  userId: string;
  player: PlayerState;
}
const liveClients = new Map<string, LiveClient>();
const pendingDuoInvites = new Map<string, DuoInvite>();
const pendingPoolInvites = new Map<string, PoolInvite>();

interface ActivePoolMatch {
  info: PoolMatchInfo;
  turnIdx: 0 | 1;
}
const activePoolMatches = new Map<string, ActivePoolMatch>();

interface DjQuotaRecord {
  usedInCycle: number;
  cooldownUntil: number;
}
const djQuotas = new Map<string, DjQuotaRecord>();
const DJ_COOLDOWN_MS = 60_000;

function getDjQuota(user: StoredUser): DJQuotaState {
  if (user.isAdmin) {
    return { maxTracks: 999, remaining: 999, cooldownUntil: 0, isAdmin: true };
  }
  const maxTracks = user.isVip ? 2 : 1;
  const now = Date.now();
  let rec = djQuotas.get(user.id);
  if (!rec) {
    rec = { usedInCycle: 0, cooldownUntil: 0 };
    djQuotas.set(user.id, rec);
  }
  if (rec.cooldownUntil > 0 && now >= rec.cooldownUntil) {
    rec.usedInCycle = 0;
    rec.cooldownUntil = 0;
  }
  const remaining = rec.cooldownUntil > now ? 0 : Math.max(0, maxTracks - rec.usedInCycle);
  return {
    maxTracks,
    remaining,
    cooldownUntil: rec.cooldownUntil > now ? rec.cooldownUntil : 0,
    isAdmin: false,
  };
}

function consumeDjQuota(user: StoredUser): DJQuotaState {
  if (user.isAdmin) {
    return { maxTracks: 999, remaining: 999, cooldownUntil: 0, isAdmin: true };
  }
  const maxTracks = user.isVip ? 2 : 1;
  const now = Date.now();
  let rec = djQuotas.get(user.id);
  if (!rec) {
    rec = { usedInCycle: 0, cooldownUntil: 0 };
    djQuotas.set(user.id, rec);
  }
  if (rec.cooldownUntil > 0 && now >= rec.cooldownUntil) {
    rec.usedInCycle = 0;
    rec.cooldownUntil = 0;
  }
  rec.usedInCycle += 1;
  if (rec.usedInCycle >= maxTracks) {
    rec.usedInCycle = 0;
    rec.cooldownUntil = now + DJ_COOLDOWN_MS;
    return {
      maxTracks,
      remaining: 0,
      cooldownUntil: rec.cooldownUntil,
      isAdmin: false,
    };
  }
  return {
    maxTracks,
    remaining: Math.max(0, maxTracks - rec.usedInCycle),
    cooldownUntil: 0,
    isAdmin: false,
  };
}

function sendToSocket(ws: WebSocket, event: ServerToClientEvent) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(event));
  }
}

function broadcast(event: ServerToClientEvent, exceptUserId?: string) {
  const raw = JSON.stringify(event);
  for (const [uid, client] of liveClients.entries()) {
    if (exceptUserId && uid === exceptUserId) continue;
    if (client.ws.readyState === 1) {
      client.ws.send(raw);
    }
  }
}

function pushSystemMessage(text: string) {
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    userId: 'system',
    username: 'clube',
    displayName: 'Clube Noite',
    isAdmin: false,
    isVip: false,
    text,
    timestamp: Date.now(),
    kind: 'system',
  };
  state.messages.push(msg);
  if (state.messages.length > 80) state.messages = state.messages.slice(-80);
  scheduleSave();
  broadcast({ type: 'chat:message', payload: msg });
}

// Helper to parse duration strings like "3:45" or "1:02:10"
function parseDurationLabel(label: string): number {
  const parts = label.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return 210;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 210;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

// Search real music videos from YouTube (strictly hardcoded allowlisted host)
async function searchYouTubeTracks(query: string): Promise<TrackResult[]> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' official music video')}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    if (!resp.ok) return [];
    const html = await resp.text();
    const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
    if (!match) return [];
    const data = JSON.parse(match[1]);
    const contents =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
        ?.contents ?? [];
    const results: TrackResult[] = [];
    for (const section of contents) {
      const items = section?.itemSectionRenderer?.contents ?? [];
      for (const item of items) {
        const v = item?.videoRenderer;
        if (!v || typeof v.videoId !== 'string' || !/^[a-zA-Z0-9_-]{11}$/.test(v.videoId)) {
          continue;
        }
        const title =
          v.title?.runs?.map((r: { text?: string }) => r.text ?? '').join('') ||
          v.title?.simpleText ||
          '';
        if (!title) continue;
        const artist =
          v.ownerText?.runs?.[0]?.text || v.shortBylineText?.runs?.[0]?.text || query;
        const durationLabel = v.lengthText?.simpleText || '3:30';
        const durationSec = parseDurationLabel(durationLabel);
        // Skip livestreams or ultra-long mixes over 15 minutes
        if (!v.lengthText?.simpleText || durationSec > 900 || durationSec < 45) continue;
        const thumbArr = v.thumbnail?.thumbnails ?? [];
        const thumbUrl =
          thumbArr[thumbArr.length - 1]?.url ||
          `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`;
        results.push({
          videoId: v.videoId,
          title: cleanText(title, 100),
          artist: cleanText(artist, 60),
          durationLabel,
          durationSec,
          thumbnail: thumbUrl,
          source: 'youtube',
        });
        if (results.length >= 12) return results;
      }
    }
    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

// Fallback search via iTunes API (strictly hardcoded allowlisted host)
async function searchItunesTracks(query: string): Promise<TrackResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=10&country=BR`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: Array<{
        trackId?: number;
        trackName?: string;
        artistName?: string;
        trackTimeMillis?: number;
        artworkUrl100?: string;
        previewUrl?: string;
      }>;
    };
    const list = data.results ?? [];
    return list
      .filter((r) => r.trackId && r.trackName && r.artistName)
      .map((r) => {
        const durSec = Math.round((r.trackTimeMillis ?? 210000) / 1000);
        return {
          videoId: `itunes_${r.trackId}`,
          title: cleanText(r.trackName || '', 100),
          artist: cleanText(r.artistName || '', 60),
          durationLabel: formatSeconds(durSec),
          durationSec: durSec,
          thumbnail: (r.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
          source: 'itunes' as const,
          previewUrl: r.previewUrl,
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Disable leaking Express header
  app.disable('x-powered-by');

  // Auth status (used by login screen to show one-time Admin claim when env secret is unset)
  app.get('/api/auth/status', (_req, res) => {
    const existingAdmin = ensureAdminRecordExists();
    const adminNeedsSetup = !CONFIGURED_ADMIN_PASSWORD && !existingAdmin;
    res.json({
      adminUsername: CONFIGURED_ADMIN_USERNAME,
      adminNeedsSetup,
    });
  });

  // One-time admin claim route (only active when ADMIN_PASSWORD env is unset and no admin exists yet)
  app.post('/api/auth/claim-admin', (req, res) => {
    const existingAdmin = ensureAdminRecordExists();
    if (CONFIGURED_ADMIN_PASSWORD || existingAdmin) {
      res.status(409).json({ error: 'Administrador já configurado.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const gender: 'M' | 'F' = req.body?.gender === 'F' ? 'F' : 'M';
    if (password.length < 4 || password.length > 64) {
      res.status(400).json({ error: 'A senha deve ter entre 4 e 64 caracteres.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const id = crypto.randomUUID();
    const user: StoredUser = {
      id,
      username: CONFIGURED_ADMIN_USERNAME,
      displayName: CONFIGURED_ADMIN_USERNAME,
      passwordSalt: salt,
      passwordHash: hash,
      isAdmin: true,
      isVip: true,
      coins: 999999,
      ownedIds: getAllCatalogIds(),
      avatar: createDefaultAvatar(0, gender),
      createdAt: Date.now(),
    };
    state.users[id] = user;
    scheduleSave();
    const token = createSession(id);
    res.json({ token, user: toUserProfile(user) });
  });

  app.post('/api/auth/register', (req, res) => {
    const usernameRaw = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const gender = req.body?.gender === 'F' ? 'F' : 'M';
    if (!isValidUsername(usernameRaw)) {
      res
        .status(400)
        .json({ error: 'Usuário deve ter 3 a 20 caracteres (letras, números, _ . -).' });
      return;
    }
    if (password.length < 4 || password.length > 64) {
      res.status(400).json({ error: 'Senha deve ter entre 4 e 64 caracteres.' });
      return;
    }
    const lower = usernameRaw.toLowerCase();
    if (lower === CONFIGURED_ADMIN_USERNAME) {
      res.status(409).json({ error: 'Este nome de usuário é reservado ao administrador.' });
      return;
    }
    const duplicate = Object.values(state.users).find((u) => u.username.toLowerCase() === lower);
    if (duplicate) {
      res.status(409).json({ error: 'Este usuário já existe. Faça login.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    const id = crypto.randomUUID();
    const seed = Object.keys(state.users).length + (gender === 'F' ? 1 : 0);
    const avatar = createDefaultAvatar(seed, gender);
    const user: StoredUser = {
      id,
      username: lower,
      displayName: usernameRaw,
      passwordSalt: salt,
      passwordHash: hash,
      isAdmin: false,
      isVip: false,
      coins: 1200,
      ownedIds: [...FREE_ITEM_IDS],
      avatar,
      createdAt: Date.now(),
    };
    state.users[id] = user;
    scheduleSave();
    const token = createSession(id);
    res.json({ token, user: toUserProfile(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const usernameRaw = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const lower = usernameRaw.toLowerCase();
    if (!lower || !password) {
      res.status(400).json({ error: 'Informe login e senha.' });
      return;
    }

    const requestedGender: 'M' | 'F' | null =
      req.body?.gender === 'M' || req.body?.gender === 'F' ? req.body.gender : null;

    const applyLoginGender = (target: StoredUser) => {
      if (!requestedGender || target.avatar.gender === requestedGender) return;
      const isF = requestedGender === 'F';
      target.avatar.gender = requestedGender;
      target.avatar.heightScale = isF ? 0.96 : 1.0;
      if (isF && target.avatar.hairId === 'hair_fade_free') {
        target.avatar.hairId = 'hair_longo_free';
      } else if (!isF && target.avatar.hairId === 'hair_longo_free') {
        target.avatar.hairId = 'hair_fade_free';
      }
      if (isF && target.avatar.topId === 'camisa_basica') {
        target.avatar.topId = 'regata_preta_free';
      } else if (!isF && target.avatar.topId === 'regata_preta_free') {
        target.avatar.topId = 'camisa_basica';
      }
      if (isF && target.avatar.browStyle === 'natural') {
        target.avatar.browStyle = 'arqueada';
      } else if (!isF && target.avatar.browStyle === 'arqueada') {
        target.avatar.browStyle = 'natural';
      }
      if (isF && target.avatar.beardStyle !== 'nenhuma') {
        target.avatar.beardStyle = 'nenhuma';
      }
      scheduleSave();
    };

    // Configured env ADMIN_PASSWORD always overrides any stored hash for admin
    if (lower === CONFIGURED_ADMIN_USERNAME && CONFIGURED_ADMIN_PASSWORD) {
      if (!safeEqualString(password, CONFIGURED_ADMIN_PASSWORD)) {
        res.status(401).json({ error: 'Login ou senha inválidos.' });
        return;
      }
      let adminUser = ensureAdminRecordExists();
      if (!adminUser) {
        const { salt, hash } = hashPassword(crypto.randomBytes(32).toString('hex'));
        const id = crypto.randomUUID();
        adminUser = {
          id,
          username: CONFIGURED_ADMIN_USERNAME,
          displayName: CONFIGURED_ADMIN_USERNAME,
          passwordSalt: salt,
          passwordHash: hash,
          isAdmin: true,
          isVip: true,
          coins: 999999,
          ownedIds: getAllCatalogIds(),
          avatar: createDefaultAvatar(0, requestedGender ?? 'M'),
          createdAt: Date.now(),
        };
        state.users[id] = adminUser;
        scheduleSave();
      } else {
        adminUser.isAdmin = true;
        adminUser.isVip = true;
        applyLoginGender(adminUser);
      }
      const token = createSession(adminUser.id);
      res.json({ token, user: toUserProfile(adminUser) });
      return;
    }

    const user = Object.values(state.users).find((u) => u.username.toLowerCase() === lower);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Login ou senha inválidos.' });
      return;
    }
    applyLoginGender(user);
    const token = createSession(user.id);
    res.json({ token, user: toUserProfile(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: toUserProfile(req.user!) });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.token) sessions.delete(req.token);
    res.json({ ok: true });
  });

  // Avatar update
  app.put('/api/avatar', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const rawAvatar = req.body?.avatar;
    if (!rawAvatar || typeof rawAvatar !== 'object') {
      res.status(400).json({ error: 'Dados de avatar inválidos.' });
      return;
    }
    user.avatar = sanitizeAvatar(rawAvatar as Partial<AvatarAppearance>, user);
    scheduleSave();

    const live = liveClients.get(user.id);
    if (live) {
      live.player.avatar = user.avatar;
      live.player.isVip = user.isAdmin || user.isVip;
      broadcast({
        type: 'player:avatar',
        payload: { id: user.id, avatar: user.avatar, isVip: live.player.isVip },
      });
    }
    res.json({ user: toUserProfile(user) });
  });

  // Shop purchase endpoint (coins only for players; real-money packs/items go through manual Pix approval)
  app.post('/api/shop/buy', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const itemId = typeof req.body?.itemId === 'string' ? req.body.itemId : '';
    const packId = typeof req.body?.packId === 'string' ? req.body.packId : '';
    const method = req.body?.method === 'real_demo' ? 'real_demo' : 'coins';

    if (packId) {
      if (!user.isAdmin) {
        res.status(400).json({
          error: 'Pacotes em reais são comprados via Pix Manual. Gere seu pedido e aguarde a aprovação do ADM.',
        });
        return;
      }
      const pack = COIN_PACKS.find((p) => p.id === packId);
      if (!pack) {
        res.status(404).json({ error: 'Pacote não encontrado.' });
        return;
      }
      user.coins += pack.coins;
      if (pack.grantsVip) {
        user.isVip = true;
      }
      scheduleSave();
      const profile = toUserProfile(user);
      res.json({
        user: profile,
        message: `${pack.name} liberado (ADM).`,
      });
      return;
    }

    const item = CATALOG_BY_ID[itemId];
    if (!item) {
      res.status(404).json({ error: 'Item não encontrado.' });
      return;
    }
    if (user.isAdmin || item.tier === 'free' || user.ownedIds.includes(item.id)) {
      res.json({ user: toUserProfile(user), message: 'Item já liberado na sua conta.' });
      return;
    }
    if (method === 'real_demo') {
      res.status(400).json({
        error: 'Pagamentos em reais são feitos via Pix Manual. Gere seu pedido e aguarde aprovação do ADM.',
      });
      return;
    }
    if (user.coins < item.coinPrice) {
      res.status(400).json({ error: 'Moedas insuficientes. Adquira um pacote via Pix na aba Moedas & VIP.' });
      return;
    }
    user.coins -= item.coinPrice;
    user.ownedIds = Array.from(new Set([...user.ownedIds, item.id]));
    const purchaseRecord: RecentPurchase = {
      id: crypto.randomUUID(),
      buyerName: user.displayName,
      buyerIsVip: user.isAdmin || user.isVip,
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      tier: item.tier,
      timestamp: Date.now(),
    };
    state.recentPurchases = [...state.recentPurchases.slice(-14), purchaseRecord];
    scheduleSave();
    broadcast({ type: 'shop:recent', payload: purchaseRecord });
    const profile = toUserProfile(user);
    const live = liveClients.get(user.id);
    if (live) {
      sendToSocket(live.ws, { type: 'profile:sync', payload: profile });
    }
    res.json({
      user: profile,
      message: `${item.name} comprado por ${item.coinPrice} C$!`,
    });
  });

  // Manual Pix endpoints (player)
  app.get('/api/pix/config', requireAuth, (_req, res) => {
    const cfg = state.pixConfig;
    res.json({
      enabled: Boolean(cfg.enabled && cfg.pixKey.trim()),
      pixKey: cfg.enabled ? cfg.pixKey : '',
      receiverName: cfg.enabled ? cfg.receiverName : '',
      city: cfg.enabled ? cfg.city : '',
      instructions: cfg.instructions,
    });
  });

  app.get('/api/pix/orders/mine', requireAuth, (req: AuthedRequest, res) => {
    const userId = req.user!.id;
    const orders = state.pixOrders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 30);
    res.json({ orders });
  });

  app.post('/api/pix/orders', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const cfg = state.pixConfig;
    if (!cfg.enabled || !cfg.pixKey.trim()) {
      res.status(400).json({
        error: 'O Pix manual ainda não foi configurado pelo administrador.',
      });
      return;
    }

    const pendingCount = state.pixOrders.filter(
      (o) => o.userId === user.id && o.status === 'pending'
    ).length;
    if (pendingCount >= 5) {
      res.status(429).json({
        error: 'Você já possui 5 pedidos Pix pendentes. Aguarde o ADM analisar.',
      });
      return;
    }

    const kind = req.body?.kind === 'pack' ? 'pack' : req.body?.kind === 'item' ? 'item' : null;
    const targetId = typeof req.body?.targetId === 'string' ? req.body.targetId.trim() : '';
    const note = cleanText(req.body?.note, 160);

    if (!kind || !targetId) {
      res.status(400).json({ error: 'Pedido inválido.' });
      return;
    }

    let targetName = '';
    let brlPrice = 0;
    let coinsAwarded = 0;
    let grantsVip = false;

    if (kind === 'pack') {
      const pack = COIN_PACKS.find((p) => p.id === targetId);
      if (!pack) {
        res.status(404).json({ error: 'Pacote não encontrado.' });
        return;
      }
      targetName = pack.name;
      brlPrice = pack.brlPrice;
      coinsAwarded = pack.coins;
      grantsVip = Boolean(pack.grantsVip);
    } else {
      const item = CATALOG_BY_ID[targetId];
      if (!item || item.tier !== 'vip' || item.brlPrice <= 0) {
        res.status(404).json({ error: 'Item não disponível para compra via Pix.' });
        return;
      }
      if (user.isAdmin || user.ownedIds.includes(item.id)) {
        res.status(400).json({ error: 'Você já possui este item.' });
        return;
      }
      targetName = item.name;
      brlPrice = item.brlPrice;
    }

    const code = `CN${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const pixCode = buildPixBrCode({
      pixKey: cfg.pixKey,
      receiverName: cfg.receiverName || 'Clube Noite',
      city: cfg.city || 'SAO PAULO',
      amount: brlPrice,
      txid: code,
    });

    const order: PixOrder = {
      id: crypto.randomUUID(),
      code,
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      kind,
      targetId,
      targetName,
      brlPrice,
      coinsAwarded,
      grantsVip,
      pixCode,
      note,
      status: 'pending',
      createdAt: Date.now(),
    };
    state.pixOrders = [...state.pixOrders.slice(-299), order];
    scheduleSave();

    res.status(201).json({
      order,
      pixKey: cfg.pixKey,
      receiverName: cfg.receiverName,
      city: cfg.city,
      instructions: cfg.instructions,
    });
  });

  app.patch('/api/pix/orders/:id/note', requireAuth, (req: AuthedRequest, res) => {
    const user = req.user!;
    const orderId = typeof req.params.id === 'string' ? req.params.id : '';
    const order = state.pixOrders.find((o) => o.id === orderId && o.userId === user.id);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    if (order.status !== 'pending') {
      res.status(409).json({ error: 'Este pedido já foi analisado pelo ADM.' });
      return;
    }
    const note = cleanText(req.body?.note, 160);
    if (!note) {
      res.status(400).json({ error: 'Informe o nome do pagador ou código do comprovante.' });
      return;
    }
    order.note = note;
    scheduleSave();
    res.json({ order });
  });

  // Music search proxy (allowlisted hosts: youtube.com / itunes.apple.com)
  app.get('/api/music/search', requireAuth, async (req, res) => {
    const q = cleanText(req.query.q, 100);
    if (q.length < 2) {
      res.status(400).json({ error: 'Digite o nome do cantor ou música.' });
      return;
    }
    let tracks = await searchYouTubeTracks(q);
    if (tracks.length === 0) {
      tracks = await searchItunesTracks(q);
    }
    res.json({ tracks });
  });

  // Admin endpoints
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const list = Object.values(state.users).map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      isAdmin: u.isAdmin,
      isVip: u.isAdmin || u.isVip,
      coins: u.coins,
      ownedCount: u.isAdmin ? CATALOG_ITEMS.length : u.ownedIds.length,
      online: liveClients.has(u.id),
    }));
    res.json({ users: list });
  });

  app.post('/api/admin/grant', requireAdmin, (req, res) => {
    const targetId = typeof req.body?.userId === 'string' ? req.body.userId : '';
    const target = state.users[targetId];
    if (!target) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    if (typeof req.body?.setVip === 'boolean') {
      target.isVip = req.body.setVip;
    }
    if (Number.isFinite(Number(req.body?.addCoins))) {
      target.coins = Math.max(0, target.coins + Math.round(Number(req.body.addCoins)));
    }
    if (req.body?.unlockAll === true) {
      target.ownedIds = getAllCatalogIds();
      target.isVip = true;
    }
    scheduleSave();
    const profile = toUserProfile(target);
    const live = liveClients.get(target.id);
    if (live) {
      live.player.isVip = profile.isVip;
      sendToSocket(live.ws, { type: 'profile:sync', payload: profile });
      sendToSocket(live.ws, { type: 'dj:quota', payload: getDjQuota(target) });
      broadcast({
        type: 'player:avatar',
        payload: { id: target.id, avatar: live.player.avatar, isVip: profile.isVip },
      });
    }
    res.json({ ok: true, user: profile });
  });

  app.post('/api/admin/reset-booths', requireAdmin, (_req, res) => {
    state.booths = defaultBooths();
    state.activeBoothIndex = 1;
    scheduleSave();
    broadcast({
      type: 'dj:updated',
      payload: { booths: state.booths, activeBoothIndex: state.activeBoothIndex },
    });
    pushSystemMessage('O administrador reiniciou as 3 cabines de DJ.');
    res.json({ ok: true });
  });

  app.post('/api/admin/clear-chat', requireAdmin, (_req, res) => {
    state.messages = [];
    scheduleSave();
    broadcast({ type: 'chat:cleared' });
    pushSystemMessage('O chat foi limpo pelo administrador.');
    res.json({ ok: true });
  });

  // Admin Pix Manual configuration & order approvals
  app.get('/api/admin/pix/config', requireAdmin, (_req, res) => {
    res.json({ config: state.pixConfig });
  });

  app.put('/api/admin/pix/config', requireAdmin, (req, res) => {
    const enabled = Boolean(req.body?.enabled);
    const pixKey = cleanText(req.body?.pixKey, 77);
    const receiverName = cleanText(req.body?.receiverName, 60);
    const city = cleanText(req.body?.city, 30) || 'SAO PAULO';
    const instructions = cleanText(req.body?.instructions, 320);

    if (enabled && !pixKey) {
      res.status(400).json({ error: 'Informe sua chave Pix antes de ativar.' });
      return;
    }

    state.pixConfig = {
      enabled,
      pixKey,
      receiverName,
      city,
      instructions: instructions || defaultPixConfig().instructions,
    };
    scheduleSave();
    res.json({ config: state.pixConfig });
  });

  app.get('/api/admin/pix/orders', requireAdmin, (_req, res) => {
    const orders = [...state.pixOrders].sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return b.createdAt - a.createdAt;
    });
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    res.json({ orders, pendingCount });
  });

  app.post('/api/admin/pix/orders/:id/approve', requireAdmin, (req: AuthedRequest, res) => {
    const orderId = typeof req.params.id === 'string' ? req.params.id : '';
    const order = state.pixOrders.find((o) => o.id === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    if (order.status !== 'pending') {
      res.status(409).json({ error: 'Este pedido já foi analisado.' });
      return;
    }
    const buyer = state.users[order.userId];
    if (!buyer) {
      res.status(404).json({ error: 'Conta do comprador não encontrada.' });
      return;
    }

    order.status = 'approved';
    order.reviewedAt = Date.now();
    order.reviewedBy = req.user!.displayName;

    if (order.kind === 'pack') {
      buyer.coins += order.coinsAwarded;
      if (order.grantsVip) {
        buyer.isVip = true;
      }
    } else {
      buyer.ownedIds = Array.from(new Set([...buyer.ownedIds, order.targetId]));
    }

    const item = order.kind === 'item' ? CATALOG_BY_ID[order.targetId] : null;
    const purchaseRecord: RecentPurchase = {
      id: crypto.randomUUID(),
      buyerName: buyer.displayName,
      buyerIsVip: buyer.isAdmin || buyer.isVip,
      itemId: order.targetId,
      itemName: order.targetName,
      category: order.kind === 'pack' ? 'pacotes' : item?.category || 'camisa',
      tier: 'vip',
      timestamp: Date.now(),
    };
    state.recentPurchases = [...state.recentPurchases.slice(-14), purchaseRecord];
    scheduleSave();

    broadcast({ type: 'shop:recent', payload: purchaseRecord });
    const profile = toUserProfile(buyer);
    const live = liveClients.get(buyer.id);
    if (live) {
      live.player.isVip = profile.isVip;
      sendToSocket(live.ws, { type: 'profile:sync', payload: profile });
      sendToSocket(live.ws, { type: 'dj:quota', payload: getDjQuota(buyer) });
      broadcast({
        type: 'player:avatar',
        payload: { id: buyer.id, avatar: live.player.avatar, isVip: profile.isVip },
      });
    }
    pushSystemMessage(`Pix aprovado! ${buyer.displayName} recebeu ${order.targetName}.`);
    res.json({ ok: true, order });
  });

  app.post('/api/admin/pix/orders/:id/reject', requireAdmin, (req: AuthedRequest, res) => {
    const orderId = typeof req.params.id === 'string' ? req.params.id : '';
    const order = state.pixOrders.find((o) => o.id === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    if (order.status !== 'pending') {
      res.status(409).json({ error: 'Este pedido já foi analisado.' });
      return;
    }
    order.status = 'rejected';
    order.rejectReason = cleanText(req.body?.reason, 160) || 'Pagamento não localizado.';
    order.reviewedAt = Date.now();
    order.reviewedBy = req.user!.displayName;
    scheduleSave();
    res.json({ ok: true, order });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, online: liveClients.size });
  });

  // Mount Vite in dev or serve dist in prod
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let authedUser: StoredUser | null = null;
    const authTimeout = setTimeout(() => {
      if (!authedUser) {
        ws.close(4001, 'Não autenticado');
      }
    }, 8000);

    ws.on('message', (rawBuf) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawBuf.toString('utf8')) as Record<string, unknown>;
      } catch {
        return;
      }

      if (!authedUser) {
        if (msg.type === 'auth' && typeof msg.token === 'string') {
          const user = resolveSessionUser(msg.token);
          if (!user) {
            sendToSocket(ws, { type: 'error', payload: { message: 'Sessão inválida.' } });
            ws.close(4001, 'Token inválido');
            return;
          }
          clearTimeout(authTimeout);
          authedUser = user;

          // Replace previous socket for same user if reconnecting
          const prev = liveClients.get(user.id);
          if (prev && prev.ws !== ws) {
            try {
              prev.ws.close(4000, 'Reconectado em outra aba');
            } catch {
              // ignore
            }
          }

          const ring = Math.floor(liveClients.size / 16);
          const angle = (liveClients.size * 2.39996) % (Math.PI * 2);
          const radius = 3.5 + ring * 2.8;
          const spawnX = clamp(Math.cos(angle) * radius, -16, 16);
          const spawnZ = clamp(2.0 + Math.sin(angle) * radius, -10, 12);
          const player: PlayerState = {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            isAdmin: user.isAdmin,
            isVip: user.isAdmin || user.isVip,
            x: spawnX,
            z: spawnZ,
            targetX: spawnX,
            targetZ: spawnZ,
            rotY: Math.PI,
            avatar: user.avatar,
            animation: { id: 'idle', kind: 'idle', startedAt: Date.now() },
          };

          liveClients.set(user.id, { ws, userId: user.id, player });

          sendToSocket(ws, {
            type: 'club:init',
            payload: {
              players: Array.from(liveClients.values()).map((c) => c.player),
              messages: state.messages.slice(-80),
              booths: state.booths,
              activeBoothIndex: state.activeBoothIndex,
              recentPurchases: state.recentPurchases.slice(-15),
              djQuota: getDjQuota(user),
            },
          });
          broadcast({ type: 'player:joined', payload: player }, user.id);
          pushSystemMessage(
            user.isAdmin
              ? `${user.displayName} (ADM) entrou na pista.`
              : `${user.displayName} entrou na balada.`
          );
        }
        return;
      }

      const client = liveClients.get(authedUser.id);
      if (!client) return;
      const evt = msg as unknown as ClientToServerEvent;

      if (evt.type === 'move') {
        const x = clamp(Number(evt.x), -31.5, 31.5);
        const z = clamp(Number(evt.z), -13, 27);
        const targetX = clamp(Number(evt.targetX), -31.5, 31.5);
        const targetZ = clamp(Number(evt.targetZ), -13, 27);
        const rotY = Number.isFinite(Number(evt.rotY)) ? Number(evt.rotY) : client.player.rotY;
        client.player.x = x;
        client.player.z = z;
        client.player.targetX = targetX;
        client.player.targetZ = targetZ;
        client.player.rotY = rotY;
        // Stop duo if walking away
        if (client.player.animation.kind === 'dupla' && client.player.animation.partnerId) {
          const partner = liveClients.get(client.player.animation.partnerId);
          client.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
          if (partner) {
            partner.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
            broadcast({
              type: 'duo:stopped',
              payload: { aId: client.userId, bId: partner.userId },
            });
          }
        }
        broadcast(
          {
            type: 'player:moved',
            payload: { id: client.userId, targetX, targetZ, x, z, rotY },
          },
          client.userId
        );
        return;
      }

      if (evt.type === 'animate') {
        const animId = typeof evt.animationId === 'string' ? evt.animationId : 'idle';
        if (animId !== 'idle') {
          const item = CATALOG_BY_ID[animId];
          if (!item || (item.category !== 'danca' && item.category !== 'simples')) return;
          const owned =
            authedUser.isAdmin ||
            item.tier === 'free' ||
            authedUser.ownedIds.includes(item.id);
          if (!owned) {
            sendToSocket(ws, {
              type: 'error',
              payload: { message: 'Desbloqueie essa animação na Loja para usar.' },
            });
            return;
          }
        }
        const nextAnim: ActiveAnimationState = {
          id: animId,
          kind: animId === 'idle' ? 'idle' : evt.kind,
          startedAt: Date.now(),
        };
        if (client.player.animation.kind === 'dupla' && client.player.animation.partnerId) {
          const partner = liveClients.get(client.player.animation.partnerId);
          if (partner) {
            partner.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
            broadcast({
              type: 'duo:stopped',
              payload: { aId: client.userId, bId: partner.userId },
            });
          }
        }
        client.player.animation = nextAnim;
        broadcast({
          type: 'player:animation',
          payload: { id: client.userId, animation: nextAnim },
        });
        return;
      }

      if (evt.type === 'chat') {
        const text = cleanText(evt.text, 220);
        if (!text) return;
        const chatMsg: ChatMessage = {
          id: crypto.randomUUID(),
          userId: authedUser.id,
          username: authedUser.username,
          displayName: authedUser.displayName,
          isAdmin: authedUser.isAdmin,
          isVip: authedUser.isAdmin || authedUser.isVip,
          text,
          timestamp: Date.now(),
          kind: 'chat',
        };
        client.player.lastBubble = { text, at: chatMsg.timestamp };
        state.messages.push(chatMsg);
        if (state.messages.length > 80) state.messages = state.messages.slice(-80);
        scheduleSave();
        broadcast({ type: 'chat:message', payload: chatMsg });
        return;
      }

      if (evt.type === 'dj:select') {
        const idx = evt.boothIndex;
        if (idx !== 0 && idx !== 1 && idx !== 2) return;
        const t = evt.track;
        if (!t || typeof t.title !== 'string' || typeof t.videoId !== 'string') return;

        // Enforce song limit & 1-minute cooldown (non-VIP: 1 song, VIP: 2 songs, Admin: unlimited)
        const currentQuota = getDjQuota(authedUser);
        if (!authedUser.isAdmin && currentQuota.cooldownUntil > Date.now()) {
          const secsLeft = Math.max(1, Math.ceil((currentQuota.cooldownUntil - Date.now()) / 1000));
          sendToSocket(ws, { type: 'dj:quota', payload: currentQuota });
          sendToSocket(ws, {
            type: 'error',
            payload: {
              message: `Aguarde ${secsLeft}s para usar as cabines de DJ novamente.`,
            },
          });
          return;
        }

        const safeVideoId =
          t.source === 'youtube' && /^[a-zA-Z0-9_-]{11}$/.test(t.videoId)
            ? t.videoId
            : /^itunes_\d+$/.test(t.videoId)
              ? t.videoId
              : '';
        if (!safeVideoId) return;
        const safePreview =
          t.previewUrl && /^https:\/\/audio-ssl\.itunes\.apple\.com\//.test(t.previewUrl)
            ? t.previewUrl
            : undefined;
        const safeThumb =
          t.thumbnail && /^https:\/\/(i\.ytimg\.com|is\d-ssl\.mzstatic\.com)\//.test(t.thumbnail)
            ? t.thumbnail
            : '';

        const cleanTrack: TrackResult = {
          videoId: safeVideoId,
          title: cleanText(t.title, 100),
          artist: cleanText(t.artist || 'Artista', 60),
          durationLabel: cleanText(t.durationLabel || '3:30', 12),
          durationSec: clamp(Number(t.durationSec || 210), 30, 900),
          thumbnail: safeThumb,
          source: t.source === 'youtube' ? 'youtube' : 'itunes',
          previewUrl: safePreview,
        };
        const updatedQuota = consumeDjQuota(authedUser);
        state.booths[idx] = {
          boothIndex: idx,
          name: state.booths[idx].name,
          track: cleanTrack,
          startedAt: Date.now(),
          djUserId: authedUser.id,
          djName: authedUser.displayName,
          isPlaying: true,
        };
        state.activeBoothIndex = idx;
        scheduleSave();
        sendToSocket(ws, { type: 'dj:quota', payload: updatedQuota });
        broadcast({
          type: 'dj:updated',
          payload: { booths: state.booths, activeBoothIndex: state.activeBoothIndex },
        });
        pushSystemMessage(
          `DJ ${authedUser.displayName} colocou "${cleanTrack.title}" (${cleanTrack.artist}) na Cabine ${idx + 1}.`
        );
        return;
      }

      if (evt.type === 'dj:focus') {
        const idx = evt.boothIndex;
        if (idx !== 0 && idx !== 1 && idx !== 2) return;
        state.activeBoothIndex = idx;
        scheduleSave();
        broadcast({
          type: 'dj:updated',
          payload: { booths: state.booths, activeBoothIndex: state.activeBoothIndex },
        });
        return;
      }

      if (evt.type === 'dj:stop') {
        const idx = evt.boothIndex;
        if (idx !== 0 && idx !== 1 && idx !== 2) return;
        const booth = state.booths[idx];
        if (booth.djUserId && booth.djUserId !== authedUser.id && !authedUser.isAdmin) {
          sendToSocket(ws, {
            type: 'error',
            payload: { message: 'Somente o DJ da cabine ou o administrador pode parar a música.' },
          });
          return;
        }
        state.booths[idx] = {
          ...booth,
          track: null,
          isPlaying: false,
          djUserId: null,
          djName: null,
          startedAt: 0,
        };
        scheduleSave();
        broadcast({
          type: 'dj:updated',
          payload: { booths: state.booths, activeBoothIndex: state.activeBoothIndex },
        });
        return;
      }

      if (evt.type === 'duo:invite') {
        const target = liveClients.get(evt.targetUserId);
        const item = CATALOG_BY_ID[evt.animationId];
        if (!target || !item || item.category !== 'dupla' || target.userId === client.userId) {
          sendToSocket(ws, {
            type: 'error',
            payload: { message: 'Jogador não está online ou animação inválida.' },
          });
          return;
        }
        const owned =
          authedUser.isAdmin ||
          item.tier === 'free' ||
          authedUser.ownedIds.includes(item.id);
        if (!owned) {
          sendToSocket(ws, {
            type: 'error',
            payload: { message: 'Desbloqueie essa animação em dupla na Loja.' },
          });
          return;
        }
        const invite: DuoInvite = {
          id: crypto.randomUUID(),
          fromUserId: authedUser.id,
          fromName: authedUser.displayName,
          toUserId: target.userId,
          animationId: item.id,
          animationName: item.name,
          createdAt: Date.now(),
        };
        pendingDuoInvites.set(invite.id, invite);
        sendToSocket(target.ws, { type: 'duo:invite', payload: invite });
        sendToSocket(ws, {
          type: 'chat:message',
          payload: {
            id: crypto.randomUUID(),
            userId: 'system',
            username: 'clube',
            displayName: 'Clube Noite',
            isAdmin: false,
            isVip: false,
            text: `Convite de "${item.name}" enviado para ${target.player.displayName}.`,
            timestamp: Date.now(),
            kind: 'duo',
          },
        });
        return;
      }

      if (evt.type === 'duo:respond') {
        const invite = pendingDuoInvites.get(evt.inviteId);
        if (!invite || invite.toUserId !== authedUser.id) return;
        pendingDuoInvites.delete(evt.inviteId);
        if (!evt.accept) return;
        const fromClient = liveClients.get(invite.fromUserId);
        if (!fromClient) return;
        const midX = (fromClient.player.x + client.player.x) / 2;
        const midZ = (fromClient.player.z + client.player.z) / 2;
        const sep = 0.42;
        const ax = clamp(midX - sep, -21, 21);
        const bx = clamp(midX + sep, -21, 21);
        const az = clamp(midZ, -10, 16);
        const bz = az;
        const rotA = Math.PI / 2;
        const rotB = -Math.PI / 2;
        const startedAt = Date.now();

        fromClient.player.x = ax;
        fromClient.player.z = az;
        fromClient.player.targetX = ax;
        fromClient.player.targetZ = az;
        fromClient.player.rotY = rotA;
        fromClient.player.animation = {
          id: invite.animationId,
          kind: 'dupla',
          startedAt,
          partnerId: client.userId,
          partnerRole: 'a',
        };

        client.player.x = bx;
        client.player.z = bz;
        client.player.targetX = bx;
        client.player.targetZ = bz;
        client.player.rotY = rotB;
        client.player.animation = {
          id: invite.animationId,
          kind: 'dupla',
          startedAt,
          partnerId: fromClient.userId,
          partnerRole: 'b',
        };

        broadcast({
          type: 'duo:started',
          payload: {
            aId: fromClient.userId,
            bId: client.userId,
            animationId: invite.animationId,
            startedAt,
            ax,
            az,
            bx,
            bz,
            rotA,
            rotB,
          },
        });
        pushSystemMessage(
          `${fromClient.player.displayName} e ${client.player.displayName} iniciaram "${invite.animationName}"!`
        );
        return;
      }

      if (evt.type === 'duo:stop') {
        const partnerId = client.player.animation.partnerId;
        client.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
        if (partnerId) {
          const partner = liveClients.get(partnerId);
          if (partner) {
            partner.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
          }
          broadcast({ type: 'duo:stopped', payload: { aId: client.userId, bId: partnerId } });
        }
        return;
      }

      if (evt.type === 'emoji:send') {
        const emojiId = typeof evt.emojiId === 'string' ? evt.emojiId : '';
        const item = CATALOG_BY_ID[emojiId];
        if (!item || item.category !== 'emoji') return;
        const owned =
          authedUser.isAdmin ||
          item.tier === 'free' ||
          authedUser.ownedIds.includes(item.id);
        if (!owned) {
          sendToSocket(ws, {
            type: 'error',
            payload: { message: 'Desbloqueie esse emoji na Loja para enviar.' },
          });
          return;
        }
        const targetClient =
          typeof evt.targetUserId === 'string' && evt.targetUserId !== authedUser.id
            ? liveClients.get(evt.targetUserId)
            : undefined;
        const at = Date.now();
        broadcast({
          type: 'emoji:sent',
          payload: {
            id: crypto.randomUUID(),
            fromUserId: authedUser.id,
            fromName: authedUser.displayName,
            targetUserId: targetClient ? targetClient.userId : null,
            targetName: targetClient ? targetClient.player.displayName : null,
            emoji: item.styleKey,
            emojiName: item.name,
            emojiId: item.id,
            at,
          },
        });
        const chatMsg: ChatMessage = {
          id: crypto.randomUUID(),
          userId: authedUser.id,
          username: authedUser.username,
          displayName: authedUser.displayName,
          isAdmin: authedUser.isAdmin,
          isVip: authedUser.isAdmin || authedUser.isVip,
          text: targetClient
            ? `enviou ${item.styleKey} (${item.name}) para ${targetClient.player.displayName}`
            : `reagiu com ${item.styleKey} (${item.name})`,
          timestamp: at,
          kind: 'emoji',
        };
        state.messages.push(chatMsg);
        if (state.messages.length > 80) state.messages = state.messages.slice(-80);
        scheduleSave();
        broadcast({ type: 'chat:message', payload: chatMsg });
        return;
      }

      // Real-time 1v1 8 Ball Pool WebSocket handlers
      if (evt.type === 'pool:invite') {
        const target = liveClients.get(evt.targetUserId);
        if (!target || target.userId === authedUser.id) return;
        const tableIndex: 0 | 1 = evt.tableIndex === 1 ? 1 : 0;
        const invite: PoolInvite = {
          id: crypto.randomUUID(),
          fromUserId: authedUser.id,
          fromName: authedUser.displayName,
          toUserId: target.userId,
          tableIndex,
          createdAt: Date.now(),
        };
        pendingPoolInvites.set(invite.id, invite);
        sendToSocket(target.ws, { type: 'pool:invite', payload: invite });
        return;
      }

      if (evt.type === 'pool:respond') {
        const invite = pendingPoolInvites.get(evt.inviteId);
        if (!invite || invite.toUserId !== authedUser.id) return;
        pendingPoolInvites.delete(evt.inviteId);
        if (!evt.accept) return;
        const fromClient = liveClients.get(invite.fromUserId);
        if (!fromClient) return;
        const matchInfo: PoolMatchInfo = {
          matchId: crypto.randomUUID(),
          tableIndex: invite.tableIndex,
          players: [
            { id: fromClient.userId, name: fromClient.player.displayName },
            { id: client.userId, name: client.player.displayName },
          ],
          seed: Math.floor(Math.random() * 1000000),
          startedAt: Date.now(),
        };
        activePoolMatches.set(matchInfo.matchId, { info: matchInfo, turnIdx: 0 });
        sendToSocket(fromClient.ws, { type: 'pool:started', payload: matchInfo });
        sendToSocket(client.ws, { type: 'pool:started', payload: matchInfo });
        pushSystemMessage(
          `${fromClient.player.displayName} e ${client.player.displayName} começaram uma partida de Sinuca na Mesa ${matchInfo.tableIndex + 1}!`
        );
        return;
      }

      if (evt.type === 'pool:shot') {
        const match = activePoolMatches.get(evt.matchId);
        if (!match) return;
        const currentTurnUser = match.info.players[match.turnIdx];
        if (currentTurnUser.id !== authedUser.id) return; // enforce turn order on server
        const rawShot = evt.shot;
        if (!rawShot || !Number.isFinite(rawShot.angle) || !Number.isFinite(rawShot.power)) return;
        const safeShot = {
          angle: rawShot.angle,
          power: clamp(rawShot.power, 0.08, 1),
          spinX: clamp(Number(rawShot.spinX) || 0, -1, 1),
          spinY: clamp(Number(rawShot.spinY) || 0, -1, 1),
          cueX: Number.isFinite(rawShot.cueX) ? clamp(Number(rawShot.cueX), 14, 866) : undefined,
          cueY: Number.isFinite(rawShot.cueY) ? clamp(Number(rawShot.cueY), 14, 426) : undefined,
        };
        for (const p of match.info.players) {
          const pc = liveClients.get(p.id);
          if (pc) {
            sendToSocket(pc.ws, {
              type: 'pool:shot_broadcast',
              payload: { matchId: match.info.matchId, shooterId: authedUser.id, shot: safeShot },
            });
          }
        }
        return;
      }

      if (evt.type === 'pool:turn_sync') {
        const match = activePoolMatches.get(evt.matchId);
        if (!match) return;
        const uid = authedUser.id;
        if (!match.info.players.some((p) => p.id === uid)) return;
        match.turnIdx = evt.nextTurnIdx === 1 ? 1 : 0;
        return;
      }

      if (evt.type === 'pool:leave') {
        const match = activePoolMatches.get(evt.matchId);
        if (!match) return;
        const uid = authedUser.id;
        if (!match.info.players.some((p) => p.id === uid)) return;
        activePoolMatches.delete(evt.matchId);
        for (const p of match.info.players) {
          if (p.id !== uid) {
            const pc = liveClients.get(p.id);
            if (pc) {
              sendToSocket(pc.ws, {
                type: 'pool:ended',
                payload: { matchId: evt.matchId, reason: `${authedUser.displayName} saiu da mesa.` },
              });
            }
          }
        }
        return;
      }
    });

    ws.on('close', () => {
      clearTimeout(authTimeout);
      if (authedUser) {
        const current = liveClients.get(authedUser.id);
        if (current && current.ws === ws) {
          if (current.player.animation.partnerId) {
            const partner = liveClients.get(current.player.animation.partnerId);
            if (partner) {
              partner.player.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
              broadcast({
                type: 'duo:stopped',
                payload: { aId: authedUser.id, bId: partner.userId },
              });
            }
          }
          for (const [mid, m] of activePoolMatches.entries()) {
            if (m.info.players.some((p) => p.id === authedUser!.id)) {
              activePoolMatches.delete(mid);
              for (const p of m.info.players) {
                if (p.id !== authedUser!.id) {
                  const pc = liveClients.get(p.id);
                  if (pc) {
                    sendToSocket(pc.ws, {
                      type: 'pool:ended',
                      payload: { matchId: mid, reason: `${authedUser!.displayName} desconectou.` },
                    });
                  }
                }
              }
            }
          }
          liveClients.delete(authedUser.id);
          broadcast({ type: 'player:left', payload: { id: authedUser.id } });
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Clube Noite rodando na porta ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Falha ao iniciar servidor:', err);
  process.exit(1);
});
