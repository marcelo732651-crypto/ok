import React from 'react';
import type { CatalogItem } from '../shared/types';

interface ItemArtworkProps {
  item: CatalogItem;
}

export const ItemArtwork: React.FC<ItemArtworkProps> = ({ item }) => {
  const main = item.swatch || '#2a2f40';
  const accent = item.accentSwatch || '#e5a93c';
  const isVip = item.tier === 'vip';

  const bg = isVip
    ? 'bg-gradient-to-br from-[#1d1812] via-[#13141f] to-[#0e1018]'
    : 'bg-gradient-to-br from-[#161926] to-[#0f111a]';

  if (item.category === 'camisa' || item.category === 'regata') {
    const isTank = item.category === 'regata';
    const isCropped = item.styleKey === 'tank_cropped';
    const isJacket =
      item.styleKey === 'jacket_leather' ||
      item.styleKey === 'jacket_bomber' ||
      item.styleKey === 'jacket_denim' ||
      item.styleKey === 'blazer_velvet';
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {isTank ? (
            <>
              <path
                d={
                  isCropped
                    ? 'M32 10 L40 10 C42 22 58 22 60 10 L68 10 L74 34 L68 54 L32 54 L26 34 Z'
                    : 'M32 10 L40 10 C42 22 58 22 60 10 L68 10 L74 34 L69 74 L31 74 L26 34 Z'
                }
                fill={main}
                stroke={isVip ? accent : 'rgba(255,255,255,0.22)'}
                strokeWidth="2"
              />
              {item.styleKey === 'tank_jersey' && (
                <text x="50" y="50" textAnchor="middle" fill={accent} fontSize="22" fontWeight="bold">
                  23
                </text>
              )}
              {isCropped && <rect x="31" y="50" width="38" height="4" fill={accent} />}
            </>
          ) : (
            <>
              <path
                d="M28 14 L40 10 C43 18 57 18 60 10 L72 14 L88 32 L78 44 L69 36 L69 74 L31 74 L31 36 L22 44 L12 32 Z"
                fill={main}
                stroke={isVip ? accent : 'rgba(255,255,255,0.2)'}
                strokeWidth="2"
              />
              {isJacket && (
                <line
                  x1="50"
                  y1="14"
                  x2={item.styleKey === 'jacket_leather' ? '56' : '50'}
                  y2="74"
                  stroke={accent}
                  strokeWidth="2.5"
                />
              )}
              {item.styleKey === 'hoodie_street' && (
                <rect x="37" y="48" width="26" height="14" rx="2" fill="none" stroke={accent} strokeWidth="1.5" />
              )}
            </>
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'tatuagem') {
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          <rect x="34" y="8" width="32" height="68" rx="14" fill="#c99672" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          <path d="M36 22 Q50 32 64 20 M35 38 Q52 50 65 36 M37 56 Q50 64 63 54" stroke={item.styleKey === 'wings_gold' ? '#e5a93c' : '#18141c'} strokeWidth="4" fill="none" strokeLinecap="round" />
          {item.styleKey === 'roses_dagger' && <circle cx="50" cy="40" r="8" fill="#9c2438" />}
          {item.styleKey === 'wings_gold' && <polygon points="44,18 50,10 56,18" fill="#e5a93c" />}
        </svg>
      </div>
    );
  }

  if (item.category === 'calca') {
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          <path
            d={
              item.styleKey === 'shorts'
                ? 'M30 14 L70 14 L74 44 L54 44 L50 32 L46 44 L26 44 Z'
                : 'M30 14 L70 14 L72 74 L54 74 L50 36 L46 74 L28 74 Z'
            }
            fill={main}
            stroke={isVip ? accent : 'rgba(255,255,255,0.22)'}
            strokeWidth="2"
          />
          <rect x="44" y="13" width="12" height="5" fill="#e5a93c" />
        </svg>
      </div>
    );
  }

  if (item.category === 'calcado') {
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          <path d="M18 52 L34 32 L48 44 L74 46 C82 48 84 56 80 62 L18 62 Z" fill={main} stroke={isVip ? accent : 'rgba(255,255,255,0.22)'} strokeWidth="2" />
          <rect x="16" y="59" width="66" height="7" rx="3" fill={accent} />
        </svg>
      </div>
    );
  }

  if (item.category === 'cabelo') {
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          <circle cx="50" cy="46" r="18" fill="#d8ab8a" />
          <path d="M30 42 C30 18 70 18 70 42 C64 30 36 30 30 42 Z" fill={isVip ? '#2e211b' : '#18181f'} stroke={isVip ? accent : 'none'} strokeWidth="1.5" />
          {(item.styleKey === 'long_straight' || item.styleKey === 'wavy_long' || item.styleKey === 'braids' || item.styleKey === 'dreads') && (
            <rect x="28" y="38" width="10" height="32" rx="4" fill="#2e211b" />
          )}
          {(item.styleKey === 'long_straight' || item.styleKey === 'wavy_long' || item.styleKey === 'braids' || item.styleKey === 'dreads') && (
            <rect x="62" y="38" width="10" height="32" rx="4" fill="#2e211b" />
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'acessorio') {
    const isCrown = item.styleKey.startsWith('crown_');
    const isHalo = item.styleKey.startsWith('halo_');
    const isWings = item.styleKey.startsWith('wings_');
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {isCrown ? (
            <>
              <polygon
                points="18,62 24,26 38,44 50,18 62,44 76,26 82,62"
                fill={main}
                stroke={accent}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <rect x="18" y="58" width="64" height="9" rx="3" fill={main} stroke={accent} strokeWidth="1.5" />
              <circle cx="50" cy="18" r="4" fill={accent} />
              <circle cx="24" cy="26" r="3" fill={accent} />
              <circle cx="76" cy="26" r="3" fill={accent} />
            </>
          ) : isHalo ? (
            <>
              <ellipse cx="50" cy="38" rx="28" ry="10" fill="none" stroke={main} strokeWidth="6" />
              <ellipse cx="50" cy="38" rx="28" ry="10" fill="none" stroke={accent} strokeWidth="2" opacity="0.85" />
              <circle cx="26" cy="24" r="2.5" fill={accent} />
              <circle cx="74" cy="26" r="2.5" fill={accent} />
            </>
          ) : isWings ? (
            <>
              <path
                d="M46 42 C32 14 10 18 10 38 C10 50 22 52 20 62 C32 62 42 54 46 48 Z"
                fill={main}
                stroke={accent}
                strokeWidth="2"
              />
              <path
                d="M54 42 C68 14 90 18 90 38 C90 50 78 52 80 62 C68 62 58 54 54 48 Z"
                fill={main}
                stroke={accent}
                strokeWidth="2"
              />
            </>
          ) : (
            <circle cx="50" cy="42" r="14" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'bone') {
    const sk = item.styleKey;
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {sk === 'none' ? (
            <circle cx="50" cy="42" r="14" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          ) : sk === 'bucket' ? (
            <>
              <path d="M26 48 L32 24 C34 18 66 18 68 24 L74 48 Z" fill={main} stroke={accent} strokeWidth="2" />
              <path d="M14 52 Q50 62 86 52 L76 46 Q50 54 24 46 Z" fill={main} stroke={accent} strokeWidth="1.5" />
            </>
          ) : sk === 'beanie' ? (
            <>
              <path d="M28 52 C28 20 72 20 72 52 Z" fill={main} stroke={accent} strokeWidth="2" />
              <rect x="26" y="48" width="48" height="12" rx="4" fill={main} stroke={accent} strokeWidth="2" />
              <line x1="38" y1="48" x2="38" y2="60" stroke={accent} strokeWidth="1.2" opacity="0.5" />
              <line x1="50" y1="48" x2="50" y2="60" stroke={accent} strokeWidth="1.2" opacity="0.5" />
              <line x1="62" y1="48" x2="62" y2="60" stroke={accent} strokeWidth="1.2" opacity="0.5" />
            </>
          ) : sk === 'visor' ? (
            <>
              <path d="M24 42 Q50 34 76 42 L74 48 Q50 41 26 48 Z" fill={main} stroke={accent} strokeWidth="2" />
              <path d="M18 50 Q50 60 82 48 L72 44 Q50 52 28 44 Z" fill={accent} opacity="0.88" />
            </>
          ) : sk === 'beret' ? (
            <>
              <ellipse cx="48" cy="40" rx="28" ry="13" fill={main} stroke={accent} strokeWidth="2" transform="rotate(-10 48 40)" />
              <rect x="34" y="48" width="32" height="6" rx="3" fill={accent} opacity="0.8" />
            </>
          ) : (
            <>
              <path d="M26 50 C26 24 72 24 72 50 Z" fill={main} stroke={accent} strokeWidth="2" />
              {sk === 'cap_back' ? (
                <path d="M10 50 Q24 54 32 50 L28 45 L10 47 Z" fill={main} stroke={accent} strokeWidth="1.5" />
              ) : (
                <path d="M64 49 L90 52 Q84 58 52 54 Z" fill={main} stroke={accent} strokeWidth="1.5" />
              )}
              <circle cx="49" cy="25" r="2.5" fill={accent} />
            </>
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'oculos') {
    const sk = item.styleKey;
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {sk === 'none' ? (
            <circle cx="50" cy="42" r="14" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          ) : sk === 'visor' ? (
            <>
              <rect x="14" y="30" width="72" height="22" rx="8" fill={accent} opacity="0.85" stroke={main} strokeWidth="2.5" />
              <line x1="22" y1="36" x2="48" y2="36" stroke="#ffffff" strokeWidth="2" opacity="0.55" />
            </>
          ) : sk === 'round' ? (
            <>
              <circle cx="33" cy="42" r="13" fill={accent} fillOpacity="0.65" stroke={main} strokeWidth="2.8" />
              <circle cx="67" cy="42" r="13" fill={accent} fillOpacity="0.65" stroke={main} strokeWidth="2.8" />
              <path d="M46 42 Q50 37 54 42" fill="none" stroke={main} strokeWidth="2.5" />
            </>
          ) : sk === 'juliet' ? (
            <>
              <path d="M14 38 Q30 28 45 38 Q42 52 24 50 Z" fill={accent} stroke={main} strokeWidth="3" />
              <path d="M86 38 Q70 28 55 38 Q58 52 76 50 Z" fill={accent} stroke={main} strokeWidth="3" />
              <line x1="45" y1="38" x2="55" y2="38" stroke={main} strokeWidth="3" />
            </>
          ) : sk === 'cateye' ? (
            <>
              <path d="M13 33 L45 37 L42 51 Q25 53 18 42 Z" fill={accent} stroke={main} strokeWidth="2.5" />
              <path d="M87 33 L55 37 L58 51 Q75 53 82 42 Z" fill={accent} stroke={main} strokeWidth="2.5" />
              <line x1="45" y1="38" x2="55" y2="38" stroke={main} strokeWidth="2.5" />
            </>
          ) : (
            <>
              <rect x="16" y="32" width="28" height="20" rx={sk === 'aviator' ? 9 : 4} fill={accent} fillOpacity={sk === 'thin_clear' ? 0.28 : 0.8} stroke={main} strokeWidth="2.5" />
              <rect x="56" y="32" width="28" height="20" rx={sk === 'aviator' ? 9 : 4} fill={accent} fillOpacity={sk === 'thin_clear' ? 0.28 : 0.8} stroke={main} strokeWidth="2.5" />
              <line x1="44" y1="38" x2="56" y2="38" stroke={main} strokeWidth="2.5" />
            </>
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'colar') {
    const sk = item.styleKey;
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {sk === 'none' ? (
            <circle cx="50" cy="42" r="14" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          ) : sk === 'choker' ? (
            <>
              <ellipse cx="50" cy="42" rx="26" ry="9" fill="none" stroke={main} strokeWidth="7" />
              <ellipse cx="50" cy="42" rx="26" ry="9" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.7" />
            </>
          ) : sk === 'pearls' ? (
            <>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => {
                const a = Math.PI * (0.12 + (idx / 10) * 0.76);
                return (
                  <circle
                    key={idx}
                    cx={50 + Math.cos(a) * 26}
                    cy={26 + Math.sin(a) * 28}
                    r="4"
                    fill={main}
                    stroke="rgba(0,0,0,0.2)"
                    strokeWidth="0.6"
                  />
                );
              })}
            </>
          ) : (
            <>
              <path
                d="M26 20 Q50 64 74 20"
                fill="none"
                stroke={main}
                strokeWidth={sk === 'chain_thick' || sk === 'chain_iced' ? 6 : 3}
                strokeLinecap="round"
                strokeDasharray={sk === 'chain_iced' ? '4 2' : undefined}
              />
              {sk === 'pendant_cross' && (
                <path d="M50 45 L50 66 M42 53 L58 53" stroke={accent} strokeWidth="4.5" strokeLinecap="round" />
              )}
              {sk === 'pendant_gem' && (
                <polygon points="50,43 60,55 50,67 40,55" fill={accent} stroke={main} strokeWidth="2" />
              )}
            </>
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'anel') {
    const sk = item.styleKey;
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center`}>
        <svg viewBox="0 0 100 84" className="w-20 h-20">
          {sk === 'none' ? (
            <circle cx="50" cy="42" r="14" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          ) : sk === 'ring_set' ? (
            <>
              <circle cx="38" cy="46" r="14" fill="none" stroke={main} strokeWidth="5" />
              <circle cx="62" cy="46" r="14" fill="none" stroke={accent} strokeWidth="5" />
            </>
          ) : (
            <>
              <circle cx="50" cy="48" r="17" fill="none" stroke={main} strokeWidth="5.5" />
              {sk === 'ring_gem' && (
                <polygon points="50,18 60,29 50,37 40,29" fill={accent} stroke={main} strokeWidth="1.5" />
              )}
            </>
          )}
        </svg>
      </div>
    );
  }

  if (item.category === 'emoji') {
    return (
      <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex items-center justify-center relative overflow-hidden`}>
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center border border-white/15 shadow-inner"
          style={{ backgroundColor: `${main}22` }}
        >
          <span className="text-4xl leading-none select-none">{item.styleKey}</span>
        </div>
      </div>
    );
  }

  // Animations (danca, simples, dupla)
  const isSit = item.styleKey.startsWith('sit_');
  const isLie = item.styleKey.startsWith('lie_');
  return (
    <div className={`w-full h-24 rounded-lg ${bg} border border-white/8 flex flex-col items-center justify-center gap-1.5`}>
      <svg viewBox="0 0 100 68" className="w-20 h-16">
        {item.category === 'dupla' ? (
          <>
            <circle cx="38" cy="18" r="7" fill={isVip ? accent : '#e4e4e7'} />
            <path d="M38 26 L38 46 M38 30 L50 35 M38 30 L27 36 M38 46 L31 62 M38 46 L44 62" stroke={isVip ? accent : '#e4e4e7'} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="62" cy="18" r="7" fill="#d4d4d8" />
            <path d="M62 26 L62 46 M62 30 L50 35 M62 30 L73 36 M62 46 L56 62 M62 46 L69 62" stroke="#d4d4d8" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : isLie ? (
          <>
            <line x1="12" y1="54" x2="88" y2="54" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="24" cy="40" r="7" fill={isVip ? accent : '#f4f4f5'} />
            <path d="M31 44 L58 46 L82 44 M40 45 L32 32 M44 45 L56 36" stroke={isVip ? accent : '#f4f4f5'} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : isSit ? (
          <>
            <path d="M30 22 L30 48 L56 48 M32 48 L32 62 M54 48 L54 62" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <circle cx="42" cy="16" r="7" fill={isVip ? accent : '#f4f4f5'} />
            <path d="M42 23 L42 42 L60 42 L62 60 M42 30 L58 34" stroke={isVip ? accent : '#f4f4f5'} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="50" cy="16" r="7.5" fill={isVip ? accent : '#f4f4f5'} />
            <path
              d={
                item.category === 'simples'
                  ? 'M50 24 L50 44 M50 28 L34 18 M50 28 L66 18 M50 44 L42 62 M50 44 L58 62'
                  : 'M50 24 L46 44 M50 29 L32 20 M50 29 L68 38 M46 44 L36 62 M46 44 L59 60'
              }
              stroke={isVip ? accent : '#f4f4f5'}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      {item.bpm ? (
        <span className="text-[10px] font-mono-num text-zinc-400">{item.bpm} BPM</span>
      ) : null}
    </div>
  );
};
