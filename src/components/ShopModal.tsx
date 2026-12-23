import React, { useEffect, useMemo, useState } from 'react';
import { Check, Eye, Maximize2, QrCode, RotateCw, ShoppingBag, Users, X } from 'lucide-react';
import { CATALOG_BY_ID, CATALOG_ITEMS, COIN_PACKS } from '../shared/catalog';
import { ItemArtwork } from './ItemArtwork';
import { AvatarMiniPreview, type PreviewFocus } from './AvatarMiniPreview';
import { PixCheckoutModal } from './PixCheckoutModal';
import type {
  AvatarAppearance,
  CatalogItem,
  CoinPack,
  ItemCategory,
  PixOrder,
  RecentPurchase,
  UserProfile,
} from '../shared/types';

type ShopTab = ItemCategory | 'pacotes';

interface ShopModalProps {
  token: string;
  user: UserProfile;
  initialTab?: ShopTab;
  recentPurchases: RecentPurchase[];
  onUserUpdate: (u: UserProfile) => void;
  onClose: () => void;
}

const SHOP_TABS: { id: ShopTab; label: string }[] = [
  { id: 'camisa', label: 'Camisas' },
  { id: 'regata', label: 'Regatas' },
  { id: 'calca', label: 'Calças' },
  { id: 'calcado', label: 'Calçados' },
  { id: 'cabelo', label: 'Cabelos' },
  { id: 'bone', label: 'Bonés' },
  { id: 'oculos', label: 'Óculos' },
  { id: 'colar', label: 'Colares' },
  { id: 'anel', label: 'Anéis' },
  { id: 'acessorio', label: 'Coroas & Asas' },
  { id: 'tatuagem', label: 'Tatuagens VIP' },
  { id: 'danca', label: 'Danças' },
  { id: 'simples', label: 'Simples & Poses' },
  { id: 'dupla', label: 'Duplas' },
  { id: 'emoji', label: 'Emojis' },
  { id: 'pacotes', label: 'Moedas & VIP' },
];

type TierFilter = 'all' | 'free' | 'coins' | 'vip';

function getFocusForItem(item: CatalogItem | null, previewPack: CoinPack | null): PreviewFocus {
  if (previewPack) return 'full';
  if (!item) return 'full';
  if (item.category === 'cabelo' || item.category === 'bone' || item.category === 'oculos') {
    return 'head';
  }
  if (item.category === 'acessorio') {
    if (item.styleKey.startsWith('wings_')) return 'wings';
    if (item.styleKey.startsWith('crown_') || item.styleKey.startsWith('halo_')) return 'head';
    return 'full';
  }
  if (
    item.category === 'camisa' ||
    item.category === 'regata' ||
    item.category === 'tatuagem' ||
    item.category === 'colar' ||
    item.category === 'anel'
  ) {
    return 'torso';
  }
  if (item.category === 'calca') return 'legs';
  if (item.category === 'calcado') return 'shoes';
  if (item.category === 'dupla') return 'duo';
  return 'full';
}

function getFocusLabel(focus: PreviewFocus): string {
  switch (focus) {
    case 'head':
      return 'Foco: Rosto, Cabelo & Topo';
    case 'torso':
      return 'Foco: Tronco & Braços';
    case 'legs':
      return 'Foco: Calça & Caimento';
    case 'shoes':
      return 'Foco: Calçado';
    case 'wings':
      return 'Foco: Asas (Costas)';
    case 'duo':
      return 'Prévia em Dupla (2 Avatares)';
    default:
      return 'Corpo Inteiro';
  }
}

export const ShopModal: React.FC<ShopModalProps> = ({
  token,
  user,
  initialTab = 'camisa',
  recentPurchases,
  onUserUpdate,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>(initialTab);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [previewItem, setPreviewItem] = useState<CatalogItem | null>(null);
  const [previewPack, setPreviewPack] = useState<CoinPack | null>(null);
  const [zoomedPreview, setZoomedPreview] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<
    | { kind: 'item'; item: CatalogItem; existingOrder?: PixOrder | null }
    | {
        kind: 'pack';
        packId: string;
        name: string;
        brlPrice: number;
        detail: string;
        existingOrder?: PixOrder | null;
      }
    | null
  >(null);
  const [myPixOrders, setMyPixOrders] = useState<PixOrder[]>([]);

  const loadMyPixOrders = () => {
    fetch('/api/pix/orders/mine', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.orders)) setMyPixOrders(d.orders);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadMyPixOrders();
  }, [token]);

  const ownedSet = new Set(user.ownedIds);
  const categoryItems = tab === 'pacotes' ? [] : CATALOG_ITEMS.filter((i) => i.category === tab);
  const items =
    tierFilter === 'all'
      ? categoryItems
      : categoryItems.filter((i) => i.tier === tierFilter);

  const previewAppearance: AvatarAppearance = useMemo(() => {
    const base = { ...user.avatar };
    if (!previewItem) return base;
    if (previewItem.category === 'camisa' || previewItem.category === 'regata') {
      base.topId = previewItem.id;
      if (previewItem.swatch) base.topColor = previewItem.swatch;
    } else if (previewItem.category === 'tatuagem') {
      base.tattooId = previewItem.id;
      if (base.topId !== 'regata_preta_free' && base.topId !== 'regata_basica_free') {
        base.topId = 'regata_preta_free';
        base.topColor = '#171920';
      }
    } else if (previewItem.category === 'cabelo') {
      base.hairId = previewItem.id;
    } else if (previewItem.category === 'calca') {
      base.bottomId = previewItem.id;
      if (previewItem.swatch) base.bottomColor = previewItem.swatch;
    } else if (previewItem.category === 'calcado') {
      base.shoeId = previewItem.id;
      if (previewItem.swatch) base.shoeColor = previewItem.swatch;
    } else if (previewItem.category === 'acessorio') {
      base.accessoryId = previewItem.id;
    } else if (previewItem.category === 'bone') {
      base.hatId = previewItem.id;
    } else if (previewItem.category === 'oculos') {
      base.glassesId = previewItem.id;
    } else if (previewItem.category === 'colar') {
      base.necklaceId = previewItem.id;
    } else if (previewItem.category === 'anel') {
      base.ringId = previewItem.id;
    }
    return base;
  }, [user.avatar, previewItem]);

  const previewAnimId =
    previewItem &&
    (previewItem.category === 'danca' ||
      previewItem.category === 'simples' ||
      previewItem.category === 'dupla')
      ? previewItem.id
      : 'idle';
  const previewAnimKind =
    previewItem?.category === 'danca' ||
    previewItem?.category === 'simples' ||
    previewItem?.category === 'dupla'
      ? previewItem.category
      : 'idle';

  const previewFocus = getFocusForItem(previewItem, previewPack);
  const showVipAura = Boolean(previewPack?.grantsVip || previewItem?.tier === 'vip');

  const buyWithCoins = async (itemId: string) => {
    setBusyId(itemId);
    setFeedback(null);
    try {
      const resp = await fetch('/api/shop/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ itemId, method: 'coins' }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setFeedback({ text: data.error || 'Não foi possível comprar.', isError: true });
        return;
      }
      onUserUpdate(data.user);
      setFeedback({ text: data.message || 'Compra concluída!' });
    } catch {
      setFeedback({ text: 'Erro de conexão.', isError: true });
    } finally {
      setBusyId(null);
    }
  };

  const equipItem = async (item: CatalogItem) => {
    setBusyId(item.id);
    const next = { ...user.avatar };
    if (item.category === 'camisa' || item.category === 'regata') {
      next.topId = item.id;
      if (item.swatch) next.topColor = item.swatch;
    } else if (item.category === 'tatuagem') {
      next.tattooId = item.id;
    } else if (item.category === 'cabelo') {
      next.hairId = item.id;
    } else if (item.category === 'calca') {
      next.bottomId = item.id;
      if (item.swatch) next.bottomColor = item.swatch;
    } else if (item.category === 'calcado') {
      next.shoeId = item.id;
      if (item.swatch) next.shoeColor = item.swatch;
    } else if (item.category === 'acessorio') {
      next.accessoryId = item.id;
    } else if (item.category === 'bone') {
      next.hatId = item.id;
    } else if (item.category === 'oculos') {
      next.glassesId = item.id;
    } else if (item.category === 'colar') {
      next.necklaceId = item.id;
    } else if (item.category === 'anel') {
      next.ringId = item.id;
    } else {
      setBusyId(null);
      return;
    }
    try {
      const resp = await fetch('/api/avatar', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: next }),
      });
      const data = await resp.json();
      if (resp.ok) {
        onUserUpdate(data.user);
        setFeedback({ text: `${item.name} equipado no seu avatar!` });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleOrderUpdated = (order: PixOrder) => {
    setMyPixOrders((prev) => {
      const idx = prev.findIndex((o) => o.id === order.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = order;
        return next;
      }
      return [order, ...prev];
    });
  };

  const handleSelectItemPreview = (item: CatalogItem) => {
    setPreviewPack(null);
    setPreviewItem(item);
  };

  const handleSelectPackPreview = (pack: CoinPack) => {
    setPreviewItem(null);
    setPreviewPack(pack);
  };

  const handleOpenPurchasePreview = (purchase: RecentPurchase) => {
    if (purchase.category === 'pacotes') {
      const pack = COIN_PACKS.find((p) => p.id === purchase.itemId);
      if (pack) {
        setTab('pacotes');
        handleSelectPackPreview(pack);
      }
      return;
    }
    const item = CATALOG_BY_ID[purchase.itemId];
    if (item) {
      setTab(item.category);
      handleSelectItemPreview(item);
    }
  };

  const reversedPurchases = [...recentPurchases].reverse();

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-5 bg-black/75">
      <div className="w-full max-w-[1160px] max-h-[92vh] bg-[#0d0f18] border border-white/14 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
              Loja Clube Noite
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 truncate">
              {user.isAdmin
                ? 'Modo ADM: tudo liberado grátis · Clique em qualquer item para visualizar em 3D.'
                : `Saldo: ${user.coins.toLocaleString('pt-BR')} C$ · Clique em qualquer item para ver a prévia 3D antes de comprar.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar loja"
            className="p-2 text-zinc-400 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-5 py-2 border-b border-white/8 flex items-center gap-1.5 overflow-x-auto club-scroll">
          {SHOP_TABS.map((t) => {
            const count =
              t.id === 'pacotes'
                ? COIN_PACKS.length
                : CATALOG_ITEMS.filter((i) => i.category === t.id).length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFeedback(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#e5a93c] text-zinc-950'
                    : 'text-zinc-300 hover:text-white hover:bg-white/8'
                }`}
              >
                {t.label} <span className="opacity-70 font-mono-num">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Tier Filter Bar */}
        {tab !== 'pacotes' && (
          <div className="px-5 py-1.5 border-b border-white/6 bg-[#0a0c13] flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', `Todos (${categoryItems.length})`],
                  ['free', `Grátis (${categoryItems.filter((i) => i.tier === 'free').length})`],
                  ['coins', `Com Moedas (${categoryItems.filter((i) => i.tier === 'coins').length})`],
                  ['vip', `VIP (${categoryItems.filter((i) => i.tier === 'vip').length})`],
                ] as [TierFilter, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTierFilter(id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                    tierFilter === id
                      ? 'bg-white/18 text-white'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/8'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-zinc-500">
              {items.length} item(ns) exibido(s)
            </span>
          </div>
        )}

        {feedback && (
          <div
            className={`mx-5 mt-2.5 px-3.5 py-2 text-xs rounded-lg border ${
              feedback.isError
                ? 'bg-rose-500/12 border-rose-400/30 text-rose-200'
                : 'bg-emerald-500/12 border-emerald-400/30 text-emerald-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Main Body: Always-Visible Live 3D Fitting Room + Catalog Grid */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Live 3D Fitting Room (VISIBLE on mobile/narrow & desktop!) */}
          <aside className="shrink-0 w-full lg:w-[300px] border-b lg:border-b-0 lg:border-r border-white/10 p-3.5 sm:p-4 flex flex-row lg:flex-col gap-3 bg-[#0a0c13] overflow-y-auto club-scroll">
            <div className="relative w-[132px] sm:w-[160px] lg:w-full shrink-0">
              <AvatarMiniPreview
                appearance={previewAppearance}
                animationId={previewAnimId}
                animationKind={previewAnimKind}
                focus={previewFocus}
                showVipAura={showVipAura}
                isVip={user.isVip}
                isAdmin={user.isAdmin}
                className="w-full h-[146px] sm:h-[168px] lg:h-[268px]"
              />
              {previewItem?.category === 'emoji' && (
                <div
                  key={previewItem.id}
                  className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 px-2.5 py-1 rounded-full bg-black/65 border border-amber-400/45 shadow-lg animate-bounce"
                >
                  <span className="text-3xl leading-none">{previewItem.styleKey}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setZoomedPreview(true)}
                title="Ampliar prévia 3D"
                className="absolute top-2 right-2 p-1.5 rounded-md bg-black/70 hover:bg-black/90 text-zinc-200 hover:text-white border border-white/15 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <div className="hidden lg:flex items-center justify-between text-[10px] text-zinc-400 mt-1.5 px-0.5">
                <span className="flex items-center gap-1">
                  <RotateCw className="w-3 h-3" />
                  Arraste para girar 360°
                </span>
                <span className="text-amber-300/90">{getFocusLabel(previewFocus)}</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                  Provador 3D ao vivo
                </div>
                <div className="text-sm font-semibold text-white leading-snug mt-0.5 truncate">
                  {previewItem
                    ? previewItem.name
                    : previewPack
                      ? previewPack.name
                      : 'Seu avatar atual'}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed line-clamp-3">
                  {previewItem
                    ? previewItem.description
                    : previewPack
                      ? previewPack.description
                      : 'Toque em qualquer roupa, tatuagem, cabelo, animação ou pacote para visualizar em 3D aqui antes de comprar.'}
                </div>
              </div>

              {(previewItem || previewPack) && (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoomedPreview(true)}
                    className="flex-1 py-1.5 text-[11px] font-semibold text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954] rounded-lg cursor-pointer"
                  >
                    Ampliar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewItem(null);
                      setPreviewPack(null);
                    }}
                    className="px-2.5 py-1.5 text-[11px] text-zinc-300 bg-white/8 hover:bg-white/14 rounded-lg cursor-pointer"
                  >
                    Limpar
                  </button>
                </div>
              )}

              {/* Real Recent Purchases Feed ("o que os outros estão comprando") */}
              <div className="hidden lg:block pt-2.5 mt-1 border-t border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-200 mb-2">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                  Compras recentes da galera
                </div>
                {reversedPurchases.length === 0 ? (
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    As compras feitas na balada aparecem aqui em tempo real para você clicar e
                    visualizar em 3D.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-[126px] overflow-y-auto club-scroll pr-1">
                    {reversedPurchases.slice(0, 6).map((rp) => (
                      <button
                        key={rp.id}
                        type="button"
                        onClick={() => handleOpenPurchasePreview(rp)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate text-zinc-100 font-medium">{rp.itemName}</span>
                          <Eye className="w-3 h-3 text-amber-300 shrink-0" />
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {rp.buyerName} comprou
                          {rp.tier === 'vip' ? ' · VIP' : ''}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Items Grid */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto club-scroll">
            {/* Compact recent purchases strip on narrow screens */}
            {reversedPurchases.length > 0 && (
              <div className="lg:hidden mb-3 flex items-center gap-2 overflow-x-auto club-scroll pb-1">
                <span className="text-[10px] font-semibold text-amber-300 whitespace-nowrap shrink-0 flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" />
                  Comprando:
                </span>
                {reversedPurchases.slice(0, 6).map((rp) => (
                  <button
                    key={rp.id}
                    type="button"
                    onClick={() => handleOpenPurchasePreview(rp)}
                    className="px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/14 text-[10px] text-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {rp.buyerName}: {rp.itemName}
                  </button>
                ))}
              </div>
            )}

            {tab === 'pacotes' ? (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  {COIN_PACKS.map((p) => {
                    const isPreviewing = previewPack?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => handleSelectPackPreview(p)}
                        className={`p-5 rounded-xl bg-black/40 border flex flex-col justify-between gap-4 transition-colors cursor-pointer ${
                          isPreviewing ? 'border-[#e5a93c]' : 'border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="text-xs text-amber-300 font-medium">
                            {p.grantsVip ? 'Inclui selo VIP + aura dourada' : 'Pacote de moedas'}
                          </div>
                          <h3 className="font-display text-lg font-semibold text-white mt-1">
                            {p.name}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                          <div className="mt-3 flex items-baseline gap-2">
                            <span className="font-mono-num text-2xl font-semibold text-amber-300">
                              {p.coins.toLocaleString('pt-BR')} C$
                            </span>
                            <span className="text-xs text-zinc-400">
                              · R$ {p.brlPrice.toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectPackPreview(p);
                            }}
                            className="w-full py-1.5 text-xs font-medium text-zinc-200 bg-white/8 hover:bg-white/15 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Ver prévia no avatar
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCheckoutTarget({
                                kind: 'pack',
                                packId: p.id,
                                name: p.name,
                                brlPrice: p.brlPrice,
                                detail: `${p.coins.toLocaleString('pt-BR')} C$${p.grantsVip ? ' + Selo VIP' : ''}`,
                              });
                            }}
                            className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            Pagar via Pix (R$ {p.brlPrice.toFixed(2).replace('.', ',')})
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {myPixOrders.length > 0 && (
                  <div className="border-t border-white/10 pt-5 space-y-2.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Meus pedidos Pix
                    </h4>
                    <div className="space-y-2">
                      {myPixOrders.map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white">
                              {o.targetName}{' '}
                              <span className="font-mono-num text-amber-300">
                                · R$ {o.brlPrice.toFixed(2).replace('.', ',')}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-400 font-mono-num">
                              Pedido {o.code} · {new Date(o.createdAt).toLocaleString('pt-BR')}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                o.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : o.status === 'rejected'
                                    ? 'bg-rose-500/20 text-rose-300'
                                    : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {o.status === 'approved'
                                ? 'Aprovado'
                                : o.status === 'rejected'
                                  ? 'Recusado'
                                  : 'Pendente'}
                            </span>
                            {o.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCheckoutTarget(
                                    o.kind === 'pack'
                                      ? {
                                          kind: 'pack',
                                          packId: o.targetId,
                                          name: o.targetName,
                                          brlPrice: o.brlPrice,
                                          detail: `${o.coinsAwarded.toLocaleString('pt-BR')} C$${o.grantsVip ? ' + Selo VIP' : ''}`,
                                          existingOrder: o,
                                        }
                                      : {
                                          kind: 'item',
                                          item:
                                            CATALOG_BY_ID[o.targetId] || {
                                              id: o.targetId,
                                              name: o.targetName,
                                              category: 'camisa',
                                              description: '',
                                              tier: 'vip',
                                              coinPrice: 0,
                                              brlPrice: o.brlPrice,
                                              styleKey: '',
                                            },
                                          existingOrder: o,
                                        }
                                  )
                                }
                                className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white/10 hover:bg-white/18 text-white cursor-pointer"
                              >
                                Ver QR Code
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {items.map((item) => {
                  const isOwned = user.isAdmin || item.tier === 'free' || ownedSet.has(item.id);
                  const isWearable =
                    item.category === 'camisa' ||
                    item.category === 'regata' ||
                    item.category === 'tatuagem' ||
                    item.category === 'cabelo' ||
                    item.category === 'calca' ||
                    item.category === 'calcado' ||
                    item.category === 'acessorio' ||
                    item.category === 'bone' ||
                    item.category === 'oculos' ||
                    item.category === 'colar' ||
                    item.category === 'anel';
                  const isPreviewing = previewItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectItemPreview(item)}
                      className={`p-3.5 rounded-xl bg-black/40 border flex flex-col justify-between gap-2.5 transition-colors cursor-pointer ${
                        isPreviewing
                          ? 'border-[#e5a93c] bg-[#141724]'
                          : 'border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="relative">
                        <ItemArtwork item={item} />
                        {isPreviewing && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold bg-[#e5a93c] text-zinc-950 rounded">
                            Prévia ativa
                          </span>
                        )}
                        {item.category === 'dupla' && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] font-medium bg-black/75 text-zinc-200 border border-white/15 rounded flex items-center gap-1">
                            <Users className="w-2.5 h-2.5" />
                            2 avatares
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span
                            className={
                              item.tier === 'vip'
                                ? 'text-amber-300 font-medium'
                                : item.tier === 'coins'
                                  ? 'text-sky-300 font-medium'
                                  : 'text-emerald-300 font-medium'
                            }
                          >
                            {item.tier === 'vip'
                              ? 'VIP'
                              : item.tier === 'coins'
                                ? 'Com Moedas'
                                : 'Grátis'}
                          </span>
                          {item.swatch && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/25 inline-block"
                              style={{ backgroundColor: item.swatch }}
                            />
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-white leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/8 flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectItemPreview(item);
                          }}
                          className={`w-full py-1.5 text-xs font-medium rounded-lg flex items-center justify-center gap-1.5 cursor-pointer ${
                            isPreviewing
                              ? 'text-zinc-950 bg-[#e5a93c] hover:bg-[#f0b954]'
                              : 'text-zinc-200 bg-white/8 hover:bg-white/15'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {isPreviewing ? 'Vendo em 3D' : 'Prévia 3D'}
                        </button>

                        {isOwned ? (
                          isWearable ? (
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                equipItem(item);
                              }}
                              className="w-full py-1.5 text-xs font-semibold text-emerald-200 bg-emerald-500/15 hover:bg-emerald-500/25 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Equipar agora
                            </button>
                          ) : (
                            <div className="w-full py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 rounded-lg flex items-center justify-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              {user.isAdmin && item.tier !== 'free' ? 'Liberado (ADM)' : 'Liberado'}
                            </div>
                          )
                        ) : item.tier === 'coins' ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              buyWithCoins(item.id);
                            }}
                            className="w-full py-2 text-xs font-semibold rounded-lg bg-sky-500/25 text-sky-100 border border-sky-400/35 hover:bg-sky-500/35 disabled:opacity-50 font-mono-num cursor-pointer"
                          >
                            Comprar por {item.coinPrice} C$
                          </button>
                        ) : (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                buyWithCoins(item.id);
                              }}
                              className="py-2 text-xs font-semibold rounded-lg bg-white/12 text-white hover:bg-white/20 disabled:opacity-50 font-mono-num cursor-pointer"
                            >
                              {item.coinPrice} C$
                            </button>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCheckoutTarget({ kind: 'item', item });
                              }}
                              className="py-2 text-xs font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] disabled:opacity-50 font-mono-num cursor-pointer"
                            >
                              R$ {item.brlPrice.toFixed(2).replace('.', ',')}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Full-Screen 3D Item Preview Modal */}
      {zoomedPreview && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/82"
          onClick={() => setZoomedPreview(false)}
        >
          <div
            className="w-full max-w-[560px] bg-[#0e111b] border border-amber-400/35 rounded-2xl p-5 shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-amber-300 font-semibold">
                  {getFocusLabel(previewFocus)}
                </div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {previewItem
                    ? previewItem.name
                    : previewPack
                      ? previewPack.name
                      : 'Seu avatar atual'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setZoomedPreview(false)}
                aria-label="Fechar prévia ampliada"
                className="p-2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <AvatarMiniPreview
                appearance={previewAppearance}
                animationId={previewAnimId}
                animationKind={previewAnimKind}
                focus={previewFocus}
                showVipAura={showVipAura}
                isVip={user.isVip}
                isAdmin={user.isAdmin}
                className="w-full h-[380px] sm:h-[430px]"
              />
              {previewItem?.category === 'emoji' && (
                <div
                  key={previewItem.id}
                  className="pointer-events-none absolute left-1/2 top-8 -translate-x-1/2 px-4 py-2 rounded-full bg-black/70 border border-amber-400/50 shadow-2xl animate-bounce"
                >
                  <span className="text-5xl leading-none">{previewItem.styleKey}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5" />
                Arraste horizontalmente para girar em 360°
              </span>
              {previewItem && !user.isAdmin && previewItem.tier === 'vip' && !ownedSet.has(previewItem.id) && (
                <button
                  type="button"
                  onClick={() => {
                    setZoomedPreview(false);
                    setCheckoutTarget({ kind: 'item', item: previewItem });
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] cursor-pointer"
                >
                  Comprar ({previewItem.coinPrice} C$ / R$ {previewItem.brlPrice.toFixed(2).replace('.', ',')})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Pix Checkout Modal */}
      {checkoutTarget && (
        <PixCheckoutModal
          token={token}
          existingOrder={checkoutTarget.existingOrder}
          target={
            checkoutTarget.kind === 'item'
              ? {
                  kind: 'item',
                  id: checkoutTarget.item.id,
                  name: checkoutTarget.item.name,
                  detail: checkoutTarget.item.description,
                  brlPrice: checkoutTarget.item.brlPrice,
                }
              : {
                  kind: 'pack',
                  id: checkoutTarget.packId,
                  name: checkoutTarget.name,
                  detail: checkoutTarget.detail,
                  brlPrice: checkoutTarget.brlPrice,
                }
          }
          onOrderCreated={handleOrderUpdated}
          onClose={() => {
            setCheckoutTarget(null);
            loadMyPixOrders();
          }}
        />
      )}
    </div>
  );
};
