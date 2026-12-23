export type FaceShape = 'oval' | 'marcado' | 'coracao' | 'redondo' | 'alongado' | 'fino';
export type EyeShape = 'natural' | 'amendoado' | 'grande' | 'felino' | 'caido' | 'serio';
export type NoseShape = 'reto' | 'fino' | 'largo' | 'arrebitado' | 'aquilino' | 'pequeno';
export type EarStyle = 'normal' | 'pequena' | 'alongada' | 'argola_ouro' | 'diamante' | 'piercing';
export type MouthStyle = 'natural' | 'sorrindo' | 'cheio' | 'fino' | 'serio' | 'batom';
export type BrowStyle = 'natural' | 'arqueada' | 'reta' | 'grossa' | 'fina';
export type BeardStyle = 'nenhuma' | 'sombra' | 'cavanhaque' | 'cheia' | 'bigode';

export interface AvatarAppearance {
  gender: 'M' | 'F';
  skinColor: string;
  faceShape: FaceShape;
  eyeShape: EyeShape;
  eyeColor: string;
  noseShape: NoseShape;
  earStyle: EarStyle;
  mouthStyle: MouthStyle;
  lipColor: string;
  browStyle: BrowStyle;
  beardStyle: BeardStyle;
  hairId: string;
  hairColor: string;
  topId: string;
  topColor: string;
  tattooId: string;
  bottomId: string;
  bottomColor: string;
  shoeId: string;
  shoeColor: string;
  accessoryId: string;
  hatId: string;
  glassesId: string;
  necklaceId: string;
  ringId: string;
  heightScale: number;
}

export type ItemCategory =
  | 'camisa'
  | 'regata'
  | 'tatuagem'
  | 'cabelo'
  | 'calca'
  | 'calcado'
  | 'acessorio'
  | 'bone'
  | 'oculos'
  | 'colar'
  | 'anel'
  | 'danca'
  | 'simples'
  | 'dupla'
  | 'emoji';

export interface CatalogItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  tier: 'free' | 'coins' | 'vip';
  coinPrice: number;
  brlPrice: number; // preço em R$ para compra direta (demonstração)
  swatch?: string;
  accentSwatch?: string;
  styleKey: string;
  bpm?: number;
  durationSec?: number;
}

export interface CoinPack {
  id: string;
  name: string;
  coins: number;
  brlPrice: number;
  grantsVip?: boolean;
  description: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  isVip: boolean;
  coins: number;
  ownedIds: string[];
  avatar: AvatarAppearance;
  createdAt: number;
}

export interface ActiveAnimationState {
  id: string;
  kind: 'idle' | 'walk' | 'danca' | 'simples' | 'dupla';
  startedAt: number;
  partnerId?: string;
  partnerRole?: 'a' | 'b';
}

export interface PlayerState {
  id: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  isVip: boolean;
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  rotY: number;
  avatar: AvatarAppearance;
  animation: ActiveAnimationState;
  lastBubble?: { text: string; at: number };
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  isAdmin: boolean;
  isVip: boolean;
  text: string;
  timestamp: number;
  kind: 'chat' | 'system' | 'duo' | 'emoji';
}

export interface TrackResult {
  videoId: string;
  title: string;
  artist: string;
  durationLabel: string;
  durationSec: number;
  thumbnail: string;
  source: 'youtube' | 'itunes';
  previewUrl?: string;
}

export interface DJBoothState {
  boothIndex: 0 | 1 | 2;
  name: string;
  track: TrackResult | null;
  startedAt: number;
  djUserId: string | null;
  djName: string | null;
  isPlaying: boolean;
}

export interface DuoInvite {
  id: string;
  fromUserId: string;
  fromName: string;
  toUserId: string;
  animationId: string;
  animationName: string;
  createdAt: number;
}

export interface RecentPurchase {
  id: string;
  buyerName: string;
  buyerIsVip: boolean;
  itemId: string;
  itemName: string;
  category: ItemCategory | 'pacotes';
  tier: 'free' | 'coins' | 'vip';
  timestamp: number;
}

export interface DJQuotaState {
  maxTracks: number;
  remaining: number;
  cooldownUntil: number;
  isAdmin: boolean;
}

export interface EmojiReactionEvent {
  id: string;
  fromUserId: string;
  fromName: string;
  targetUserId: string | null;
  targetName: string | null;
  emoji: string;
  emojiName: string;
  emojiId: string;
  at: number;
}

export interface PoolInvite {
  id: string;
  fromUserId: string;
  fromName: string;
  toUserId: string;
  tableIndex: 0 | 1;
  createdAt: number;
}

export interface PoolShotData {
  angle: number;
  power: number; // 0..1
  spinX: number; // -1..1
  spinY: number; // -1..1
  cueX?: number;
  cueY?: number;
}

export interface PoolMatchInfo {
  matchId: string;
  tableIndex: 0 | 1;
  players: [
    { id: string; name: string },
    { id: string; name: string },
  ];
  seed: number;
  startedAt: number;
}

export interface PixConfig {
  enabled: boolean;
  pixKey: string;
  receiverName: string;
  city: string;
  instructions: string;
}

export type PixOrderStatus = 'pending' | 'approved' | 'rejected';

export interface PixOrder {
  id: string;
  code: string;
  userId: string;
  username: string;
  displayName: string;
  kind: 'pack' | 'item';
  targetId: string;
  targetName: string;
  brlPrice: number;
  coinsAwarded: number;
  grantsVip: boolean;
  pixCode: string;
  note: string;
  status: PixOrderStatus;
  rejectReason?: string;
  createdAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
}

export interface ClubSnapshot {
  players: PlayerState[];
  messages: ChatMessage[];
  booths: DJBoothState[];
  activeBoothIndex: 0 | 1 | 2;
  recentPurchases: RecentPurchase[];
  djQuota: DJQuotaState;
}

export type ServerToClientEvent =
  | { type: 'club:init'; payload: ClubSnapshot }
  | { type: 'player:joined'; payload: PlayerState }
  | { type: 'player:left'; payload: { id: string } }
  | { type: 'player:moved'; payload: { id: string; targetX: number; targetZ: number; x: number; z: number; rotY: number } }
  | { type: 'player:avatar'; payload: { id: string; avatar: AvatarAppearance; isVip: boolean } }
  | { type: 'player:animation'; payload: { id: string; animation: ActiveAnimationState } }
  | { type: 'chat:message'; payload: ChatMessage }
  | { type: 'chat:cleared' }
  | { type: 'dj:updated'; payload: { booths: DJBoothState[]; activeBoothIndex: 0 | 1 | 2 } }
  | { type: 'dj:quota'; payload: DJQuotaState }
  | { type: 'duo:invite'; payload: DuoInvite }
  | { type: 'duo:started'; payload: { aId: string; bId: string; animationId: string; startedAt: number; ax: number; az: number; bx: number; bz: number; rotA: number; rotB: number } }
  | { type: 'duo:stopped'; payload: { aId: string; bId: string } }
  | { type: 'emoji:sent'; payload: EmojiReactionEvent }
  | { type: 'pool:invite'; payload: PoolInvite }
  | { type: 'pool:started'; payload: PoolMatchInfo }
  | { type: 'pool:shot_broadcast'; payload: { matchId: string; shooterId: string; shot: PoolShotData } }
  | { type: 'pool:ended'; payload: { matchId: string; reason: string } }
  | { type: 'profile:sync'; payload: UserProfile }
  | { type: 'shop:recent'; payload: RecentPurchase }
  | { type: 'error'; payload: { message: string } };

export type ClientToServerEvent =
  | { type: 'move'; targetX: number; targetZ: number; x: number; z: number; rotY: number }
  | { type: 'animate'; animationId: string; kind: 'idle' | 'danca' | 'simples' }
  | { type: 'chat'; text: string }
  | { type: 'dj:select'; boothIndex: 0 | 1 | 2; track: TrackResult }
  | { type: 'dj:focus'; boothIndex: 0 | 1 | 2 }
  | { type: 'dj:stop'; boothIndex: 0 | 1 | 2 }
  | { type: 'duo:invite'; targetUserId: string; animationId: string }
  | { type: 'duo:respond'; inviteId: string; accept: boolean }
  | { type: 'duo:stop' }
  | { type: 'emoji:send'; emojiId: string; targetUserId?: string | null }
  | { type: 'pool:invite'; targetUserId: string; tableIndex: 0 | 1 }
  | { type: 'pool:respond'; inviteId: string; accept: boolean }
  | { type: 'pool:shot'; matchId: string; shot: PoolShotData }
  | { type: 'pool:turn_sync'; matchId: string; nextTurnIdx: 0 | 1 }
  | { type: 'pool:leave'; matchId: string };
