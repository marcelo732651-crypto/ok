import React, { useState } from 'react';
import { Lock, Save, X } from 'lucide-react';
import {
  BEARD_STYLES,
  BROW_STYLES,
  CATALOG_ITEMS,
  EAR_STYLES,
  EYE_COLORS,
  EYE_SHAPES,
  FACE_SHAPES,
  GARMENT_COLORS,
  HAIR_COLORS,
  LIP_COLORS,
  MOUTH_STYLES,
  NOSE_SHAPES,
  SKIN_TONES,
} from '../shared/catalog';
import type { AvatarAppearance, UserProfile } from '../shared/types';

interface AvatarStudioModalProps {
  token: string;
  user: UserProfile;
  draft: AvatarAppearance;
  onDraftChange: (next: AvatarAppearance) => void;
  onSaved: (user: UserProfile) => void;
  onOpenShop: (
    tab:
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
      | 'anel',
  ) => void;
  onClose: () => void;
}

type StudioTab = 'rosto' | 'cabelo' | 'roupas' | 'acessorio' | 'tatuagem';

export const AvatarStudioModal: React.FC<AvatarStudioModalProps> = ({
  token,
  user,
  draft,
  onDraftChange,
  onSaved,
  onOpenShop,
  onClose,
}) => {
  const [tab, setTab] = useState<StudioTab>('rosto');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const ownedSet = new Set(user.ownedIds);
  const set = <K extends keyof AvatarAppearance>(key: K, value: AvatarAppearance[K]) => {
    onDraftChange({ ...draft, [key]: value });
  };

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      const resp = await fetch('/api/avatar', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: draft }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setMessage(data.error || 'Erro ao salvar avatar.');
        return;
      }
      onSaved(data.user);
      setMessage('Visual salvo com sucesso!');
    } catch {
      setMessage('Falha de rede ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const hairItems = CATALOG_ITEMS.filter((i) => i.category === 'cabelo');
  const shirtItems = CATALOG_ITEMS.filter((i) => i.category === 'camisa');
  const tankItems = CATALOG_ITEMS.filter((i) => i.category === 'regata');
  const tattooItems = CATALOG_ITEMS.filter((i) => i.category === 'tatuagem');
  const bottomItems = CATALOG_ITEMS.filter((i) => i.category === 'calca');
  const shoeItems = CATALOG_ITEMS.filter((i) => i.category === 'calcado');
  const accessoryItems = CATALOG_ITEMS.filter((i) => i.category === 'acessorio');
  const hatItems = CATALOG_ITEMS.filter((i) => i.category === 'bone');
  const glassesItems = CATALOG_ITEMS.filter((i) => i.category === 'oculos');
  const necklaceItems = CATALOG_ITEMS.filter((i) => i.category === 'colar');
  const ringItems = CATALOG_ITEMS.filter((i) => i.category === 'anel');

  const tierLabel = (tier: 'free' | 'coins' | 'vip') =>
    tier === 'vip' ? 'VIP' : tier === 'coins' ? 'Moedas' : 'Grátis';
  const tierLockColor = (tier: 'free' | 'coins' | 'vip') =>
    tier === 'vip' ? 'text-amber-300' : 'text-sky-300';

  return (
    <aside className="fixed left-4 top-[72px] bottom-5 z-30 w-[min(410px,92vw)] bg-[#0d0f18]/96 border border-white/12 rounded-2xl flex flex-col shadow-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Estúdio de Avatar</h2>
          <p className="text-[11px] text-zinc-400">Gire a câmera ao lado para ver em tempo real</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar estúdio"
          className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1 p-2 border-b border-white/8">
        {(
          [
            ['rosto', 'Rosto'],
            ['cabelo', 'Cabelos'],
            ['roupas', 'Roupas'],
            ['acessorio', 'Acessórios'],
            ['tatuagem', 'Tattoo'],
          ] as [StudioTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2 px-0.5 text-[10px] font-medium rounded-lg cursor-pointer truncate ${
              tab === id ? 'bg-[#e5a93c] text-zinc-950' : 'text-zinc-300 hover:bg-white/8'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto club-scroll p-4 space-y-5 text-xs">
        {tab === 'rosto' && (
          <>
            <section>
              <label className="block text-zinc-300 font-medium mb-2">Corpo base & Altura</label>
              <div className="grid grid-cols-2 gap-2 mb-2.5">
                {(['M', 'F'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => set('gender', g)}
                    className={`py-2 rounded-lg border cursor-pointer ${
                      draft.gender === g
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-amber-200'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {g === 'M' ? 'Masculino' : 'Feminino'}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={0.92}
                max={1.06}
                step={0.01}
                value={draft.heightScale}
                onChange={(e) => set('heightScale', Number(e.target.value))}
                className="w-full accent-[#e5a93c]"
              />
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Tom de pele</label>
              <div className="flex flex-wrap gap-2">
                {SKIN_TONES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    title={s.label}
                    onClick={() => set('skinColor', s.hex)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      draft.skinColor === s.hex ? 'border-[#e5a93c] scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Formato do rosto</label>
              <div className="grid grid-cols-3 gap-1.5">
                {FACE_SHAPES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set('faceShape', f.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.faceShape === f.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Olhos (formato & cor)</label>
              <div className="grid grid-cols-3 gap-1.5 mb-2.5">
                {EYE_SHAPES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set('eyeShape', f.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.eyeShape === f.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {EYE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => set('eyeColor', c.hex)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      draft.eyeColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'border-[#e5a93c] scale-110'
                        : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <label
                  title="Escolher qualquer cor de olho"
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full border border-white/15 bg-black/40 text-[11px] text-zinc-200 hover:border-[#e5a93c]/60 cursor-pointer"
                >
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(draft.eyeColor) ? draft.eyeColor : '#4a6b48'}
                    onChange={(e) => set('eyeColor', e.target.value)}
                    className="w-4 h-4 rounded-full border-0 bg-transparent p-0 cursor-pointer"
                  />
                  Cor livre
                </label>
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Nariz</label>
              <div className="grid grid-cols-3 gap-1.5">
                {NOSE_SHAPES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set('noseShape', f.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.noseShape === f.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Orelhas & Brincos</label>
              <div className="grid grid-cols-3 gap-1.5">
                {EAR_STYLES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set('earStyle', f.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.earStyle === f.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Boca & Sobrancelhas</label>
              <div className="grid grid-cols-3 gap-1.5 mb-2">
                {MOUTH_STYLES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set('mouthStyle', f.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.mouthStyle === f.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {LIP_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => set('lipColor', c.hex)}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      draft.lipColor === c.hex ? 'border-[#e5a93c]' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {BROW_STYLES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => set('browStyle', b.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.browStyle === b.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-zinc-300 font-medium mb-2">Barba / Bigode</label>
              <div className="grid grid-cols-3 gap-1.5">
                {BEARD_STYLES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => set('beardStyle', b.id)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      draft.beardStyle === b.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'cabelo' && (
          <>
            <section>
              <label className="block text-zinc-300 font-medium mb-2">Cor do cabelo</label>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => set('hairColor', c.hex)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      draft.hairColor === c.hex ? 'border-[#e5a93c]' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-1.5">
              <label className="block text-zinc-300 font-medium mb-1">Cortes & Estilos</label>
              {hairItems.map((h) => {
                const owned = user.isAdmin || h.tier === 'free' || ownedSet.has(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => (owned ? set('hairId', h.id) : onOpenShop('cabelo'))}
                    className={`w-full px-3 py-2.5 rounded-lg border flex items-center justify-between cursor-pointer ${
                      draft.hairId === h.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/35 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <span>{h.name}</span>
                    {!owned ? (
                      <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(h.tier)}`}>
                        <Lock className="w-3 h-3" /> {tierLabel(h.tier)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-400">{tierLabel(h.tier)}</span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        )}

        {tab === 'roupas' && (
          <>
            <section>
              <label className="block text-zinc-300 font-medium mb-2">Cor da peça superior</label>
              <div className="flex flex-wrap gap-2">
                {GARMENT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => set('topColor', hex)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      draft.topColor === hex ? 'border-[#e5a93c]' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">Camisas</label>
              {shirtItems.map((it) => {
                const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() =>
                      owned
                        ? onDraftChange({
                            ...draft,
                            topId: it.id,
                            topColor: it.swatch || draft.topColor,
                          })
                        : onOpenShop('camisa')
                    }
                    className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                      draft.topId === it.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/35 text-zinc-300'
                    }`}
                  >
                    <span>{it.name}</span>
                    {!owned ? (
                      <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)}`}>
                        <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-400">{tierLabel(it.tier)}</span>
                    )}
                  </button>
                );
              })}
            </section>

            <section className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">Regatas</label>
              {tankItems.map((it) => {
                const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() =>
                      owned
                        ? onDraftChange({
                            ...draft,
                            topId: it.id,
                            topColor: it.swatch || draft.topColor,
                          })
                        : onOpenShop('regata')
                    }
                    className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                      draft.topId === it.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/35 text-zinc-300'
                    }`}
                  >
                    <span>{it.name}</span>
                    {!owned ? (
                      <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)}`}>
                        <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-400">{tierLabel(it.tier)}</span>
                    )}
                  </button>
                );
              })}
            </section>

            <section className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">Calças & Shorts</label>
              {bottomItems.map((it) => {
                const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() =>
                      owned
                        ? onDraftChange({
                            ...draft,
                            bottomId: it.id,
                            bottomColor: it.swatch || draft.bottomColor,
                          })
                        : onOpenShop('calca')
                    }
                    className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                      draft.bottomId === it.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/35 text-zinc-300'
                    }`}
                  >
                    <span>{it.name}</span>
                    {!owned ? (
                      <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)}`}>
                        <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-400">{tierLabel(it.tier)}</span>
                    )}
                  </button>
                );
              })}
            </section>

            <section className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">Calçados</label>
              {shoeItems.map((it) => {
                const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() =>
                      owned
                        ? onDraftChange({
                            ...draft,
                            shoeId: it.id,
                            shoeColor: it.swatch || draft.shoeColor,
                          })
                        : onOpenShop('calcado')
                    }
                    className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                      draft.shoeId === it.id
                        ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                        : 'border-white/10 bg-black/35 text-zinc-300'
                    }`}
                  >
                    <span>{it.name}</span>
                    {!owned ? (
                      <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)}`}>
                        <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-zinc-400">{tierLabel(it.tier)}</span>
                    )}
                  </button>
                );
              })}
            </section>
          </>
        )}

        {tab === 'acessorio' && (
          <div className="space-y-5">
            {(
              [
                {
                  title: 'Coroas, Auréolas & Asas',
                  items: accessoryItems,
                  key: 'accessoryId' as const,
                  fallback: 'acc_nenhum',
                  shopTab: 'acessorio' as const,
                },
                {
                  title: 'Bonés, Gorros & Chapéus',
                  items: hatItems,
                  key: 'hatId' as const,
                  fallback: 'bone_nenhum',
                  shopTab: 'bone' as const,
                },
                {
                  title: 'Óculos',
                  items: glassesItems,
                  key: 'glassesId' as const,
                  fallback: 'oculos_nenhum',
                  shopTab: 'oculos' as const,
                },
                {
                  title: 'Colares & Correntes',
                  items: necklaceItems,
                  key: 'necklaceId' as const,
                  fallback: 'colar_nenhum',
                  shopTab: 'colar' as const,
                },
                {
                  title: 'Anéis',
                  items: ringItems,
                  key: 'ringId' as const,
                  fallback: 'anel_nenhum',
                  shopTab: 'anel' as const,
                },
              ]
            ).map((section) => (
              <section key={section.key} className="space-y-1.5">
                <label className="block text-zinc-300 font-medium mb-1">{section.title}</label>
                {section.items.map((it) => {
                  const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
                  const selected = (draft[section.key] || section.fallback) === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => (owned ? set(section.key, it.id) : onOpenShop(section.shopTab))}
                      className={`w-full px-3 py-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                        selected
                          ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                          : 'border-white/10 bg-black/35 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-left min-w-0 pr-2">
                        <div className="font-medium truncate">{it.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">{it.description}</div>
                      </div>
                      {!owned ? (
                        <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)} shrink-0`}>
                          <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-400 shrink-0">{tierLabel(it.tier)}</span>
                      )}
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
        )}

        {tab === 'tatuagem' && (
          <section className="space-y-2">
            <p className="text-zinc-400">
              Use uma regata ou camisa aberta para destacar as tatuagens nos braços e peito.
            </p>
            {tattooItems.map((it) => {
              const owned = user.isAdmin || it.tier === 'free' || ownedSet.has(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => (owned ? set('tattooId', it.id) : onOpenShop('tatuagem'))}
                  className={`w-full px-3 py-2.5 rounded-lg border flex items-center justify-between cursor-pointer ${
                    draft.tattooId === it.id
                      ? 'border-[#e5a93c] bg-[#e5a93c]/15 text-white'
                      : 'border-white/10 bg-black/35 text-zinc-300'
                  }`}
                >
                  <div className="text-left">
                    <div className="font-medium">{it.name}</div>
                    <div className="text-[11px] text-zinc-400">{it.description}</div>
                  </div>
                  {!owned ? (
                    <span className={`flex items-center gap-1 text-[10px] ${tierLockColor(it.tier)} shrink-0 ml-2`}>
                      <Lock className="w-3 h-3" /> {tierLabel(it.tier)}
                    </span>
                  ) : (
                    <span className="text-[10px] text-zinc-400 shrink-0 ml-2">{tierLabel(it.tier)}</span>
                  )}
                </button>
              );
            })}
          </section>
        )}
      </div>

      <div className="p-4 border-t border-white/10 space-y-2">
        {message && <p className="text-xs text-emerald-300 text-center">{message}</p>}
        <button
          type="button"
          disabled={saving}
          onClick={save}
          className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#e5a93c] text-zinc-950 hover:bg-[#f0b954] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Salvando...' : 'Salvar visual no clube'}
        </button>
      </div>
    </aside>
  );
};
