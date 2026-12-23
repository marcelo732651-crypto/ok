import type {
  AvatarAppearance,
  BeardStyle,
  BrowStyle,
  CatalogItem,
  CoinPack,
  EarStyle,
  EyeShape,
  FaceShape,
  MouthStyle,
  NoseShape,
} from './types.ts';

export const SKIN_TONES = [
  { id: 'claro_porcelana', label: 'Porcelana', hex: '#f2d3be' },
  { id: 'claro_rosado', label: 'Claro Rosado', hex: '#eabfa3' },
  { id: 'bege_quente', label: 'Bege Quente', hex: '#ddb08d' },
  { id: 'pardo_dourado', label: 'Dourado', hex: '#c68d60' },
  { id: 'moreno_canela', label: 'Canela', hex: '#a96e46' },
  { id: 'moreno_cacau', label: 'Cacau', hex: '#835032' },
  { id: 'negro_ebano', label: 'Ébano', hex: '#593420' },
];

export const EYE_COLORS = [
  { id: 'castanho_escuro', label: 'Castanho Escuro', hex: '#2e1d14' },
  { id: 'chocolate', label: 'Chocolate', hex: '#4f301e' },
  { id: 'castanho_mel', label: 'Mel', hex: '#8c5a2b' },
  { id: 'ambar', label: 'Âmbar Dourado', hex: '#b87d2e' },
  { id: 'avela', label: 'Avelã', hex: '#6c6230' },
  { id: 'verde_esmeralda', label: 'Verde Esmeralda', hex: '#24734d' },
  { id: 'verde_claro', label: 'Verde Claro', hex: '#5da670' },
  { id: 'azul_safira', label: 'Azul Safira', hex: '#285aa8' },
  { id: 'azul_claro', label: 'Azul Celeste', hex: '#5ba4db' },
  { id: 'cinza', label: 'Cinza Gelo', hex: '#7b8a99' },
  { id: 'violeta', label: 'Violeta Raro', hex: '#7a4ec4' },
  { id: 'rubi', label: 'Rubi Intenso', hex: '#b02c40' },
];

export const HAIR_COLORS = [
  { id: 'preto', label: 'Preto', hex: '#18161a' },
  { id: 'castanho_esc', label: 'Castanho Escuro', hex: '#362319' },
  { id: 'castanho', label: 'Castanho', hex: '#5c3c28' },
  { id: 'loiro_mel', label: 'Loiro Mel', hex: '#b58a48' },
  { id: 'loiro_plat', label: 'Platinado', hex: '#dfd7c5' },
  { id: 'ruivo', label: 'Ruivo', hex: '#944323' },
  { id: 'vinho', label: 'Vinho', hex: '#632135' },
  { id: 'azul_noite', label: 'Azul Noite', hex: '#243c66' },
];

export const LIP_COLORS = [
  { id: 'natural', label: 'Natural', hex: '#b06f68' },
  { id: 'rosado', label: 'Rosado', hex: '#c7757d' },
  { id: 'nude', label: 'Nude', hex: '#a67665' },
  { id: 'vermelho', label: 'Vermelho', hex: '#9c2c38' },
  { id: 'vinho', label: 'Vinho', hex: '#6e2336' },
  { id: 'terracota', label: 'Terracota', hex: '#9b5545' },
];

export const GARMENT_COLORS = [
  '#17181f',
  '#f0efe9',
  '#8c1d2c',
  '#1f3a5f',
  '#234a39',
  '#b88930',
  '#4f2c59',
  '#3e4452',
  '#9e4e2a',
  '#6c1e4a',
];

export const FACE_SHAPES: { id: FaceShape; label: string }[] = [
  { id: 'oval', label: 'Oval' },
  { id: 'marcado', label: 'Marcado' },
  { id: 'coracao', label: 'Coração' },
  { id: 'redondo', label: 'Redondo' },
  { id: 'alongado', label: 'Alongado' },
  { id: 'fino', label: 'Fino' },
];

export const EYE_SHAPES: { id: EyeShape; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'amendoado', label: 'Amendoado' },
  { id: 'grande', label: 'Grande' },
  { id: 'felino', label: 'Felino' },
  { id: 'caido', label: 'Suave' },
  { id: 'serio', label: 'Sério' },
];

export const NOSE_SHAPES: { id: NoseShape; label: string }[] = [
  { id: 'reto', label: 'Reto' },
  { id: 'fino', label: 'Fino' },
  { id: 'largo', label: 'Largo' },
  { id: 'arrebitado', label: 'Arrebitado' },
  { id: 'aquilino', label: 'Aquilino' },
  { id: 'pequeno', label: 'Pequeno' },
];

export const EAR_STYLES: { id: EarStyle; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'pequena', label: 'Pequena' },
  { id: 'alongada', label: 'Alongada' },
  { id: 'argola_ouro', label: 'Argola Ouro' },
  { id: 'diamante', label: 'Brinco Diamante' },
  { id: 'piercing', label: 'Piercing' },
];

export const MOUTH_STYLES: { id: MouthStyle; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'sorrindo', label: 'Sorrindo' },
  { id: 'cheio', label: 'Labios Cheios' },
  { id: 'fino', label: 'Fino' },
  { id: 'serio', label: 'Sério' },
  { id: 'batom', label: 'Destacado' },
];

export const BROW_STYLES: { id: BrowStyle; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'arqueada', label: 'Arqueada' },
  { id: 'reta', label: 'Reta' },
  { id: 'grossa', label: 'Grossa' },
  { id: 'fina', label: 'Fina' },
];

export const BEARD_STYLES: { id: BeardStyle; label: string }[] = [
  { id: 'nenhuma', label: 'Sem barba' },
  { id: 'sombra', label: 'Por fazer' },
  { id: 'cavanhaque', label: 'Cavanhaque' },
  { id: 'cheia', label: 'Barba cheia' },
  { id: 'bigode', label: 'Bigode' },
];

// ======================== CAMISAS & REGATAS ========================
const TOP_ITEMS: CatalogItem[] = [
  {
    id: 'camisa_basica',
    name: 'Camisa Básica Clube',
    category: 'camisa',
    description: 'Camiseta confortável de algodão com caimento reto.',
    tier: 'free',
    coinPrice: 0,
    brlPrice: 0,
    swatch: '#1c1e28',
    styleKey: 'tshirt_basic',
  },
  {
    id: 'camisa_oversized_free',
    name: 'Camisa Oversized Branca',
    category: 'camisa',
    description: 'Corte solto urbano para a pista.',
    tier: 'free',
    coinPrice: 0,
    brlPrice: 0,
    swatch: '#eae8e1',
    styleKey: 'tshirt_oversized',
  },
  {
    id: 'camisa_social_vip',
    name: 'Camisa Social Seda VIP',
    category: 'camisa',
    description: 'Colarinho aberto, tecido acetinado com botões dourados.',
    tier: 'vip',
    coinPrice: 450,
    brlPrice: 9.9,
    swatch: '#18141c',
    accentSwatch: '#e5a93c',
    styleKey: 'shirt_silk_open',
  },
  {
    id: 'camisa_jaqueta_couro',
    name: 'Jaqueta Couro VIP',
    category: 'camisa',
    description: 'Jaqueta biker de couro com zíper metálico sobre camiseta.',
    tier: 'vip',
    coinPrice: 780,
    brlPrice: 14.9,
    swatch: '#16161a',
    accentSwatch: '#b7bcc7',
    styleKey: 'jacket_leather',
  },
  {
    id: 'camisa_bomber_ouro',
    name: 'Bomber Dourada Noite',
    category: 'camisa',
    description: 'Jaqueta bomber preta com mangas bordadas em ouro.',
    tier: 'vip',
    coinPrice: 950,
    brlPrice: 19.9,
    swatch: '#181a24',
    accentSwatch: '#d9a441',
    styleKey: 'jacket_bomber',
  },
  {
    id: 'camisa_moletom_luxo',
    name: 'Moletom Street VIP',
    category: 'camisa',
    description: 'Moletom pesado com cordões metálicos e estampa geométrica.',
    tier: 'vip',
    coinPrice: 520,
    brlPrice: 11.9,
    swatch: '#2c2f3a',
    accentSwatch: '#d9a441',
    styleKey: 'hoodie_street',
  },
  {
    id: 'camisa_jeans_vip',
    name: 'Camisa Jeans Destroyed',
    category: 'camisa',
    description: 'Sobreposição jeans clara com costura contrastante.',
    tier: 'vip',
    coinPrice: 600,
    brlPrice: 12.9,
    swatch: '#3a5473',
    accentSwatch: '#f0eee8',
    styleKey: 'jacket_denim',
  },
  {
    id: 'camisa_veludo_vip',
    name: 'Blazer Veludo Camarote',
    category: 'camisa',
    description: 'Visual de camarote com lapela acetinada.',
    tier: 'vip',
    coinPrice: 1100,
    brlPrice: 24.9,
    swatch: '#4a1b2c',
    accentSwatch: '#d9a441',
    styleKey: 'blazer_velvet',
  },
  // REGATAS
  {
    id: 'regata_basica_free',
    name: 'Regata Básica Algodão',
    category: 'regata',
    description: 'Regata cavada clássica que mostra os braços.',
    tier: 'free',
    coinPrice: 0,
    brlPrice: 0,
    swatch: '#eceae4',
    styleKey: 'tank_basic',
  },
  {
    id: 'regata_preta_free',
    name: 'Regata Preta Noite',
    category: 'regata',
    description: 'Regata justa preta ideal para destacar tatuagens.',
    tier: 'free',
    coinPrice: 0,
    brlPrice: 0,
    swatch: '#171920',
    styleKey: 'tank_basic',
  },
  {
    id: 'regata_basket_vip',
    name: 'Regata Basquete VIP',
    category: 'regata',
    description: 'Modelo esportivo número 23 com frisos dourados.',
    tier: 'vip',
    coinPrice: 480,
    brlPrice: 9.9,
    swatch: '#1d2438',
    accentSwatch: '#e5a93c',
    styleKey: 'tank_jersey',
  },
  {
    id: 'regata_seda_ouro_vip',
    name: 'Regata Seda Ouro VIP',
    category: 'regata',
    description: 'Tecido leve com brilho metálico e alça fina.',
    tier: 'vip',
    coinPrice: 620,
    brlPrice: 12.9,
    swatch: '#c7973e',
    accentSwatch: '#fff3d4',
    styleKey: 'tank_silk',
  },
  {
    id: 'regata_cropped_vip',
    name: 'Regata Cropped Glam VIP',
    category: 'regata',
    description: 'Corte cropped moderno com detalhe em corrente.',
    tier: 'vip',
    coinPrice: 540,
    brlPrice: 11.9,
    swatch: '#2a1829',
    accentSwatch: '#e5a93c',
    styleKey: 'tank_cropped',
  },
  {
    id: 'regata_ribbed_vip',
    name: 'Regata Canelada Premium',
    category: 'regata',
    description: 'Canelada de gola alta, destaca ombros e tatuagens no braço.',
    tier: 'vip',
    coinPrice: 420,
    brlPrice: 8.9,
    swatch: '#2c3d35',
    accentSwatch: '#b7c4bc',
    styleKey: 'tank_ribbed',
  },
];

// ======================== TATUAGENS VIP ========================
const TATTOO_ITEMS: CatalogItem[] = [
  {
    id: 'tattoo_nenhuma',
    name: 'Sem Tatuagem',
    category: 'tatuagem',
    description: 'Pele limpa sem arte corporal.',
    tier: 'free',
    coinPrice: 0,
    brlPrice: 0,
    styleKey: 'none',
  },
  {
    id: 'tattoo_tribal_vip',
    name: 'Tribal Fechamento Braços',
    category: 'tatuagem',
    description: 'Traços tribais intensos nos dois braços e ombros.',
    tier: 'vip',
    coinPrice: 550,
    brlPrice: 11.9,
    swatch: '#18181c',
    styleKey: 'tribal_sleeve',
  },
  {
    id: 'tattoo_dragao_vip',
    name: 'Dragão Oriental VIP',
    category: 'tatuagem',
    description: 'Dragão sombreado subindo do antebraço até o peito.',
    tier: 'vip',
    coinPrice: 890,
    brlPrice: 17.9,
    swatch: '#2e1d26',
    styleKey: 'dragon_oriental',
  },
  {
    id: 'tattoo_rosa_adaga_vip',
    name: 'Rosas & Adaga Old School',
    category: 'tatuagem',
    description: 'Arte clássica com rosas vermelhas e sombreado preto.',
    tier: 'vip',
    coinPrice: 720,
    brlPrice: 14.9,
    swatch: '#8f2937',
    styleKey: 'roses_dagger',
  },
  {
    id: 'tattoo_geometrica_vip',
    name: 'Manga Geométrica Blackwork',
    category: 'tatuagem',
    description: 'Padrões geométricos simétricos e linhas finas.',
    tier: 'vip',
    coinPrice: 680,
    brlPrice: 13.9,
    swatch: '#1a1f28',
    styleKey: 'geometric_sleeve',
  },
  {
    id: 'tattoo_caveira_vip',
    name: 'Caveira & Fumaça VIP',
    category: 'tatuagem',
    description: 'Realismo em preto e cinza no braço e pescoço.',
    tier: 'vip',
    coinPrice: 920,
    brlPrice: 18.9,
    swatch: '#2a2a30',
    styleKey: 'skull_smoke',
  },
  {
    id: 'tattoo_borboleta_vip',
    name: 'Borboleta & Flores Fina',
    category: 'tatuagem',
    description: 'Fine line delicado no colo e antebraços.',
    tier: 'vip',
    coinPrice: 640,
    brlPrice: 12.9,
    swatch: '#57364c',
    styleKey: 'butterfly_fine',
  },
  {
    id: 'tattoo_coroa_ouro_vip',
    name: 'Asas & Coroa Dourada VIP',
    category: 'tatuagem',
    description: 'Tatuagem exclusiva com detalhes metálicos no peito e pescoço.',
    tier: 'vip',
    coinPrice: 1150,
    brlPrice: 22.9,
    swatch: '#c49639',
    styleKey: 'wings_gold',
  },
];

// ======================== CABELOS ========================
const HAIR_ITEMS: CatalogItem[] = [
  { id: 'hair_fade_free', name: 'Undercut Fade', category: 'cabelo', description: 'Laterais baixas com topo texturizado.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'fade' },
  { id: 'hair_longo_free', name: 'Longo Liso', category: 'cabelo', description: 'Fios longos com repartição central.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'long_straight' },
  { id: 'hair_bob_free', name: 'Bob Curto', category: 'cabelo', description: 'Corte chanel moderno na altura do queixo.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'bob' },
  { id: 'hair_coque_free', name: 'Coque Alto', category: 'cabelo', description: 'Preso em coque elegante para a balada.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'bun' },
  { id: 'hair_ondulado_vip', name: 'Ondulado Volumoso VIP', category: 'cabelo', description: 'Camadas onduladas com movimento.', tier: 'vip', coinPrice: 360, brlPrice: 7.9, styleKey: 'wavy_long' },
  { id: 'hair_dreads_vip', name: 'Dreadlocks VIP', category: 'cabelo', description: 'Dreads detalhados com anéis dourados.', tier: 'vip', coinPrice: 540, brlPrice: 11.9, styleKey: 'dreads' },
  { id: 'hair_afro_vip', name: 'Black Power VIP', category: 'cabelo', description: 'Volume marcante e definição natural.', tier: 'vip', coinPrice: 400, brlPrice: 8.9, styleKey: 'afro' },
  { id: 'hair_rabo_vip', name: 'Rabo de Cavalo Alto VIP', category: 'cabelo', description: 'Rabo longo estilizado de palco.', tier: 'vip', coinPrice: 440, brlPrice: 9.9, styleKey: 'ponytail' },
  { id: 'hair_topete_vip', name: 'Topete Social VIP', category: 'cabelo', description: 'Finalização elevada para look de camarote.', tier: 'vip', coinPrice: 380, brlPrice: 8.9, styleKey: 'pompadour' },
  { id: 'hair_trancas_vip', name: 'Tranças Longas VIP', category: 'cabelo', description: 'Box braids longas com acabamento fino.', tier: 'vip', coinPrice: 600, brlPrice: 12.9, styleKey: 'braids' },
];

// ======================== CALÇAS & CALÇADOS ========================
const BOTTOM_ITEMS: CatalogItem[] = [
  { id: 'calca_jeans_free', name: 'Calça Jeans Reta', category: 'calca', description: 'Jeans clássico para qualquer look.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#2b3d54', styleKey: 'pants_straight' },
  { id: 'calca_preta_free', name: 'Calça Preta Slim', category: 'calca', description: 'Ajustada e versátil.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#181a21', styleKey: 'pants_slim' },
  { id: 'calca_cargo_vip', name: 'Cargo Street VIP', category: 'calca', description: 'Bolsos laterais e acabamento urbano.', tier: 'vip', coinPrice: 420, brlPrice: 8.9, swatch: '#393d35', styleKey: 'pants_cargo' },
  { id: 'calca_shorts_vip', name: 'Short Jeans VIP', category: 'calca', description: 'Estilo despojado para pista.', tier: 'vip', coinPrice: 350, brlPrice: 7.9, swatch: '#3d5878', styleKey: 'shorts' },
  { id: 'calca_couro_vip', name: 'Calça Couro VIP', category: 'calca', description: 'Brilho discreto de camarote.', tier: 'vip', coinPrice: 560, brlPrice: 11.9, swatch: '#141418', styleKey: 'pants_leather' },
];

const SHOE_ITEMS: CatalogItem[] = [
  { id: 'tenis_basico_free', name: 'Tênis Urbano Branco', category: 'calcado', description: 'Tênis casual limpo e confortável.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#e8e7e2', styleKey: 'sneaker' },
  { id: 'tenis_cano_alto_vip', name: 'Sneaker Cano Alto VIP', category: 'calcado', description: 'Silhueta basquete com solado dourado.', tier: 'vip', coinPrice: 390, brlPrice: 8.9, swatch: '#1c1d24', accentSwatch: '#d9a441', styleKey: 'hightop' },
  { id: 'bota_couro_vip', name: 'Bota Plataforma VIP', category: 'calcado', description: 'Cano médio com salto robusto.', tier: 'vip', coinPrice: 490, brlPrice: 9.9, swatch: '#1a1617', styleKey: 'boot' },
];

// ======================== DANÇAS (6 GRÁTIS + 30 VIP) ========================
const DANCE_ITEMS: CatalogItem[] = [
  // 6 Grátis
  { id: 'dance_free_1', name: 'Balanço Básico', category: 'danca', description: 'Swing suave acompanhando a batida.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'basic_sway', bpm: 116 },
  { id: 'dance_free_2', name: 'Passo Lateral', category: 'danca', description: 'Passo para um lado e para o outro no ritmo.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'side_step', bpm: 120 },
  { id: 'dance_free_3', name: 'Groove Club', category: 'danca', description: 'Balanço clássico de pista com ombros soltos.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'club_groove', bpm: 124 },
  { id: 'dance_free_4', name: 'Pulando no Beat', category: 'danca', description: 'Energia pura saltando na batida.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'beat_bounce', bpm: 128 },
  { id: 'dance_free_5', name: 'Mãos pro Alto', category: 'danca', description: 'Braços elevados animando o público.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'hands_up', bpm: 126 },
  { id: 'dance_free_6', name: 'Onda Leve', category: 'danca', description: 'Movimento contínuo de tronco e braços.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'soft_wave', bpm: 112 },

  // 30 VIP / Moedas
  { id: 'dance_vip_01', name: 'Passinho Carioca', category: 'danca', description: 'Troca rápida de pés e jogo de ombro.', tier: 'vip', coinPrice: 300, brlPrice: 5.9, styleKey: 'passinho', bpm: 132 },
  { id: 'dance_vip_02', name: 'Funk Ostentação', category: 'danca', description: 'Atitude e marcação pesada no grave.', tier: 'vip', coinPrice: 350, brlPrice: 6.9, styleKey: 'funk_power', bpm: 130 },
  { id: 'dance_vip_03', name: 'Moonwalk Glide', category: 'danca', description: 'Deslize clássico para trás no brilho da pista.', tier: 'vip', coinPrice: 520, brlPrice: 9.9, styleKey: 'moonwalk', bpm: 117 },
  { id: 'dance_vip_04', name: 'Shuffle Eletrônico', category: 'danca', description: 'Sequência ágil de calcanhar e ponta.', tier: 'vip', coinPrice: 480, brlPrice: 8.9, styleKey: 'shuffle', bpm: 128 },
  { id: 'dance_vip_05', name: 'Samba Rápido', category: 'danca', description: 'Ginga brasileira com quadril acelerado.', tier: 'vip', coinPrice: 400, brlPrice: 7.9, styleKey: 'samba', bpm: 138 },
  { id: 'dance_vip_06', name: 'Hip-Hop Bounce', category: 'danca', description: 'Joelho flexionado e mãos marcando o flow.', tier: 'vip', coinPrice: 360, brlPrice: 6.9, styleKey: 'hiphop_bounce', bpm: 96 },
  { id: 'dance_vip_07', name: 'Robot Lock', category: 'danca', description: 'Travas robóticas sincronizadas.', tier: 'vip', coinPrice: 450, brlPrice: 8.9, styleKey: 'robot', bpm: 118 },
  { id: 'dance_vip_08', name: 'Pop & Lock', category: 'danca', description: 'Isolamentos rápidos de peito e punhos.', tier: 'vip', coinPrice: 470, brlPrice: 8.9, styleKey: 'poplock', bpm: 120 },
  { id: 'dance_vip_09', name: 'Giro Popstar', category: 'danca', description: 'Pirouettes com pose dramática no final.', tier: 'vip', coinPrice: 510, brlPrice: 9.9, styleKey: 'popstar_spin', bpm: 122 },
  { id: 'dance_vip_10', name: 'Body Wave Total', category: 'danca', description: 'Onda corporal fluida da cabeça aos pés.', tier: 'vip', coinPrice: 420, brlPrice: 7.9, styleKey: 'body_wave', bpm: 108 },
  { id: 'dance_vip_11', name: 'Dab Beat', category: 'danca', description: 'Combo rítmico com drops de Dab.', tier: 'vip', coinPrice: 320, brlPrice: 5.9, styleKey: 'dab_beat', bpm: 134 },
  { id: 'dance_vip_12', name: 'Rave Stomp', category: 'danca', description: 'Pisadas intensas para drops pesados.', tier: 'vip', coinPrice: 440, brlPrice: 7.9, styleKey: 'rave_stomp', bpm: 140 },
  { id: 'dance_vip_13', name: 'Voguing Runway', category: 'danca', description: 'Poses geométricas de passarela e braços.', tier: 'vip', coinPrice: 540, brlPrice: 9.9, styleKey: 'voguing', bpm: 124 },
  { id: 'dance_vip_14', name: 'Salsa Solta', category: 'danca', description: 'Passos latinos cruzados com giro.', tier: 'vip', coinPrice: 410, brlPrice: 7.9, styleKey: 'salsa_solo', bpm: 126 },
  { id: 'dance_vip_15', name: 'Rebolado VIP', category: 'danca', description: 'Quadril marcado com braços elegantes.', tier: 'vip', coinPrice: 460, brlPrice: 8.9, styleKey: 'hip_roll', bpm: 128 },
  { id: 'dance_vip_16', name: 'Descer até o Chão', category: 'danca', description: 'Agachamento sincronizado no grave.', tier: 'vip', coinPrice: 500, brlPrice: 9.9, styleKey: 'drop_low', bpm: 130 },
  { id: 'dance_vip_17', name: 'Break Toprock', category: 'danca', description: 'Abertura clássica de b-boy no ritmo.', tier: 'vip', coinPrice: 580, brlPrice: 10.9, styleKey: 'toprock', bpm: 112 },
  { id: 'dance_vip_18', name: 'Freeze B-Boy', category: 'danca', description: 'Congelamento angular com inclinação lateral.', tier: 'vip', coinPrice: 620, brlPrice: 11.9, styleKey: 'freeze_bboy', bpm: 114 },
  { id: 'dance_vip_19', name: 'Electric Slide', category: 'danca', description: 'Sequência sincronizada em diagonal.', tier: 'vip', coinPrice: 390, brlPrice: 6.9, styleKey: 'electric_slide', bpm: 118 },
  { id: 'dance_vip_20', name: 'Disco Inferno', category: 'danca', description: 'Dedo pro céu ao estilo anos 80.', tier: 'vip', coinPrice: 380, brlPrice: 6.9, styleKey: 'disco_point', bpm: 122 },
  { id: 'dance_vip_21', name: 'House Footwork', category: 'danca', description: 'Trabalho de pernas veloz e solto.', tier: 'vip', coinPrice: 490, brlPrice: 8.9, styleKey: 'house_footwork', bpm: 126 },
  { id: 'dance_vip_22', name: 'Jumpstyle Arena', category: 'danca', description: 'Chutes alternados no ar em alta energia.', tier: 'vip', coinPrice: 530, brlPrice: 9.9, styleKey: 'jumpstyle', bpm: 144 },
  { id: 'dance_vip_23', name: 'Helicóptero Arms', category: 'danca', description: 'Rotação expansiva dos braços em giro.', tier: 'vip', coinPrice: 430, brlPrice: 7.9, styleKey: 'helicopter', bpm: 132 },
  { id: 'dance_vip_24', name: 'Reggaeton Lento', category: 'danca', description: 'Balanço envolvente em ritmo lento.', tier: 'vip', coinPrice: 450, brlPrice: 8.9, styleKey: 'reggaeton', bpm: 98 },
  { id: 'dance_vip_25', name: 'Tectonic Swing', category: 'danca', description: 'Mãos em redor da cabeça com pulsação.', tier: 'vip', coinPrice: 470, brlPrice: 8.9, styleKey: 'tectonic', bpm: 134 },
  { id: 'dance_vip_26', name: 'Walk do Rei', category: 'danca', description: 'Desfile de camarote com confiança total.', tier: 'vip', coinPrice: 550, brlPrice: 9.9, styleKey: 'king_walk', bpm: 108 },
  { id: 'dance_vip_27', name: 'Ombros Frenéticos', category: 'danca', description: 'Vibração rápida de ombros e braços.', tier: 'vip', coinPrice: 340, brlPrice: 5.9, styleKey: 'shoulder_pop', bpm: 129 },
  { id: 'dance_vip_28', name: 'Sertanejo Passo', category: 'danca', description: 'Swing animado com batida de pé e chapéu.', tier: 'vip', coinPrice: 370, brlPrice: 6.9, styleKey: 'sertanejo', bpm: 124 },
  { id: 'dance_vip_29', name: 'Trap Flow', category: 'danca', description: 'Inclinação lateral lenta com gestos firmes.', tier: 'vip', coinPrice: 410, brlPrice: 7.9, styleKey: 'trap_flow', bpm: 88 },
  { id: 'dance_vip_30', name: 'Show do Camarote', category: 'danca', description: 'Coreografia completa digna de palco principal.', tier: 'vip', coinPrice: 750, brlPrice: 14.9, styleKey: 'headliner_show', bpm: 128 },
];

// ======================== ANIMAÇÕES SIMPLES ========================
const SIMPLE_ITEMS: CatalogItem[] = [
  { id: 'simple_aplaudir', name: 'Aplaudir', category: 'simples', description: 'Bater palmas animadamente para o DJ.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'clap' },
  { id: 'simple_tchau', name: 'Dar Tchau', category: 'simples', description: 'Acenar cumprimentando a galera.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'wave' },
  { id: 'simple_rir', name: 'Rir / Gargalhar', category: 'simples', description: 'Inclinar o corpo dando risada.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'laugh' },
  { id: 'simple_beijo_vip', name: 'Mandar Beijo', category: 'simples', description: 'Sopre um beijo estiloso na direção de alguém.', tier: 'vip', coinPrice: 280, brlPrice: 4.9, styleKey: 'blow_kiss' },
  { id: 'simple_abracar_vip', name: 'Abraçar', category: 'simples', description: 'Abre os braços em gesto de abraço caloroso.', tier: 'vip', coinPrice: 320, brlPrice: 5.9, styleKey: 'self_hug' },
  { id: 'simple_coracao_vip', name: 'Fazer Coração', category: 'simples', description: 'Ergue as mãos formando um coração acima da cabeça.', tier: 'vip', coinPrice: 350, brlPrice: 6.9, styleKey: 'heart' },
  { id: 'simple_reverencia_vip', name: 'Reverência', category: 'simples', description: 'Cumprimento elegante de agradecimento.', tier: 'vip', coinPrice: 300, brlPrice: 5.9, styleKey: 'bow' },
  { id: 'simple_vitoria_vip', name: 'Pose VIP', category: 'simples', description: 'Pose confiante com braços cruzados e inclinação.', tier: 'vip', coinPrice: 390, brlPrice: 7.9, styleKey: 'vip_pose' },
];

// ======================== ANIMAÇÕES EM DUPLAS (2 GRÁTIS + 10 VIP) ========================
const DUO_ITEMS: CatalogItem[] = [
  // 2 Grátis
  { id: 'duo_free_highfive', name: 'High Five', category: 'dupla', description: 'Bater mão no alto com outro jogador.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'duo_highfive' },
  { id: 'duo_free_handshake', name: 'Aperto de Mão', category: 'dupla', description: 'Cumprimento firme de parceria.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'duo_handshake' },

  // 10 VIP
  { id: 'duo_vip_01', name: 'Abraço Apertado', category: 'dupla', description: 'Abraço sincronizado cara a cara.', tier: 'vip', coinPrice: 520, brlPrice: 9.9, styleKey: 'duo_hug' },
  { id: 'duo_vip_02', name: 'Beijo Romântico', category: 'dupla', description: 'Inclinação romântica sincronizada em par.', tier: 'vip', coinPrice: 680, brlPrice: 12.9, styleKey: 'duo_kiss' },
  { id: 'duo_vip_03', name: 'Dança Coladinho', category: 'dupla', description: 'Balanço lento abraçados no centro da pista.', tier: 'vip', coinPrice: 590, brlPrice: 11.9, styleKey: 'duo_slowdance' },
  { id: 'duo_vip_04', name: 'Funk em Dupla', category: 'dupla', description: 'Passinho sincronizado lado a lado.', tier: 'vip', coinPrice: 640, brlPrice: 12.9, styleKey: 'duo_funk' },
  { id: 'duo_vip_05', name: 'Tango Dramático', category: 'dupla', description: 'Condução elegante com queda teatral.', tier: 'vip', coinPrice: 780, brlPrice: 14.9, styleKey: 'duo_tango' },
  { id: 'duo_vip_06', name: 'Brinde com Taças', category: 'dupla', description: 'Brinde de camarote comemorando a noite.', tier: 'vip', coinPrice: 490, brlPrice: 9.9, styleKey: 'duo_toast' },
  { id: 'duo_vip_07', name: 'Selfie em Dupla', category: 'dupla', description: 'Poses coladas para a foto perfeita.', tier: 'vip', coinPrice: 460, brlPrice: 8.9, styleKey: 'duo_selfie' },
  { id: 'duo_vip_08', name: 'Cavalinho', category: 'dupla', description: 'Um jogador carrega o outro nas costas.', tier: 'vip', coinPrice: 820, brlPrice: 15.9, styleKey: 'duo_piggyback' },
  { id: 'duo_vip_09', name: 'Salsa em Par', category: 'dupla', description: 'Giro latino coordenado com mãos dadas.', tier: 'vip', coinPrice: 690, brlPrice: 13.9, styleKey: 'duo_salsa' },
  { id: 'duo_vip_10', name: 'Reverência Real', category: 'dupla', description: 'Cumprimento de gala em dupla.', tier: 'vip', coinPrice: 550, brlPrice: 10.9, styleKey: 'duo_royalbow' },
];

// ======================== COLEÇÃO EXTRA: 10 GRÁTIS + 65 COM MOEDAS + 35 VIP ========================
const EXTRA_FREE_CLOTHES: CatalogItem[] = [
  { id: 'free_camisa_azul', name: 'Camiseta Azul Marinho', category: 'camisa', description: 'Algodão leve azul marinho para o rolê.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#1e3252', styleKey: 'tshirt_basic' },
  { id: 'free_camisa_vinho', name: 'Camiseta Vinho Básica', category: 'camisa', description: 'Corte reto clássico em tom vinho.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#5e1f30', styleKey: 'tshirt_basic' },
  { id: 'free_camisa_oliva', name: 'Oversized Verde Oliva', category: 'camisa', description: 'Estilo streetwear confortável.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#3d4f38', styleKey: 'tshirt_oversized' },
  { id: 'free_camisa_cinza', name: 'Moletom Cinza Urbano', category: 'camisa', description: 'Moletom básico com capuz.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#5a606c', accentSwatch: '#d4d8e0', styleKey: 'hoodie_street' },
  { id: 'free_regata_vermelha', name: 'Regata Vermelha Urbana', category: 'regata', description: 'Regata leve perfeita para mostrar tatuagens.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#8a232e', styleKey: 'tank_basic' },
  { id: 'free_regata_cinza', name: 'Regata Canelada Grafite', category: 'regata', description: 'Modelagem justa canelada.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#3e424c', accentSwatch: '#9ca3af', styleKey: 'tank_ribbed' },
  { id: 'free_regata_azul', name: 'Regata Celeste Casual', category: 'regata', description: 'Alça larga confortável para a pista.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#3c6e96', styleKey: 'tank_basic' },
  { id: 'free_calca_bege', name: 'Calça Sarja Bege', category: 'calca', description: 'Corte reto leve em sarja clara.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#b8a58c', styleKey: 'pants_straight' },
  { id: 'free_calca_cinza', name: 'Calça Cargo Grafite', category: 'calca', description: 'Bolsos laterais práticos e modernos.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#3d414a', styleKey: 'pants_cargo' },
  { id: 'free_short_preto', name: 'Short Preto Casual', category: 'calca', description: 'Ideal para curtir a pista à vontade.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#1c1d24', styleKey: 'shorts' },
];

function buildCoinAndVipClothes(): CatalogItem[] {
  const palette: Array<{ label: string; hex: string; accent: string }> = [
    { label: 'Obsidiana', hex: '#181920', accent: '#c9d1d9' },
    { label: 'Off-White', hex: '#edeae2', accent: '#2c2f3a' },
    { label: 'Safira', hex: '#1f3f7a', accent: '#9cc2ff' },
    { label: 'Esmeralda', hex: '#1c5942', accent: '#9ee6c7' },
    { label: 'Bordô', hex: '#691c30', accent: '#f0b8c5' },
    { label: 'Caramelo', hex: '#945d31', accent: '#f2d3b1' },
    { label: 'Lavanda', hex: '#6e588c', accent: '#e4d6f5' },
    { label: 'Terracota', hex: '#9e4730', accent: '#f5ccb8' },
    { label: 'Aço Azulado', hex: '#3d516b', accent: '#c7d6eb' },
    { label: 'Mostarda', hex: '#b58824', accent: '#1e1a12' },
    { label: 'Rosa Chá', hex: '#b05b76', accent: '#ffe0ea' },
    { label: 'Verde Militar', hex: '#3e4a35', accent: '#b8c4ae' },
    { label: 'Roxo Noite', hex: '#3e215c', accent: '#d8b4fe' },
    { label: 'Turquesa', hex: '#1e6e73', accent: '#a6f0f5' },
    { label: 'Grafite', hex: '#333640', accent: '#e5a93c' },
    { label: 'Coral', hex: '#c25748', accent: '#ffe4de' },
    { label: 'Ouro Velho', hex: '#9c782c', accent: '#fff1cc' },
    { label: 'Rubi', hex: '#8f1b2d', accent: '#ffd6dc' },
  ];

  const shirtStyles = [
    { prefix: 'Camiseta Street', styleKey: 'tshirt_basic', basePrice: 90 },
    { prefix: 'Oversized', styleKey: 'tshirt_oversized', basePrice: 120 },
    { prefix: 'Camisa Social', styleKey: 'shirt_silk_open', basePrice: 210 },
    { prefix: 'Moletom Hoodie', styleKey: 'hoodie_street', basePrice: 260 },
    { prefix: 'Jaqueta Jeans', styleKey: 'jacket_denim', basePrice: 310 },
    { prefix: 'Bomber Club', styleKey: 'jacket_bomber', basePrice: 360 },
    { prefix: 'Jaqueta Couro', styleKey: 'jacket_leather', basePrice: 420 },
    { prefix: 'Blazer Gala', styleKey: 'blazer_velvet', basePrice: 490 },
  ];

  const tankStyles = [
    { prefix: 'Regata Slim', styleKey: 'tank_basic', basePrice: 80 },
    { prefix: 'Regata Canelada', styleKey: 'tank_ribbed', basePrice: 110 },
    { prefix: 'Regata Jersey', styleKey: 'tank_jersey', basePrice: 180 },
    { prefix: 'Cropped Glam', styleKey: 'tank_cropped', basePrice: 220 },
    { prefix: 'Regata Seda', styleKey: 'tank_silk', basePrice: 270 },
  ];

  const bottomStyles = [
    { prefix: 'Calça Reta', styleKey: 'pants_straight', basePrice: 110 },
    { prefix: 'Calça Slim', styleKey: 'pants_slim', basePrice: 130 },
    { prefix: 'Calça Cargo', styleKey: 'pants_cargo', basePrice: 190 },
    { prefix: 'Short Urbano', styleKey: 'shorts', basePrice: 95 },
    { prefix: 'Calça Couro', styleKey: 'pants_leather', basePrice: 320 },
  ];

  const out: CatalogItem[] = [];
  let coinCount = 0;
  let vipCount = 0;

  // 48 Camisas & Jaquetas (31 coins + 17 vip)
  for (let i = 0; i < 48; i++) {
    const st = shirtStyles[i % shirtStyles.length];
    const col = palette[(i * 5 + Math.floor(i / 8)) % palette.length];
    const isVip = i >= 31;
    if (isVip) vipCount++;
    else coinCount++;
    out.push({
      id: `extra_top_${String(i + 1).padStart(2, '0')}`,
      name: `${st.prefix} ${col.label}${isVip ? ' VIP' : ''}`,
      category: 'camisa',
      description: isVip
        ? `Acabamento exclusivo de camarote em tom ${col.label.toLowerCase()}.`
        : `Peça estilosa em tom ${col.label.toLowerCase()} comprável com moedas.`,
      tier: isVip ? 'vip' : 'coins',
      coinPrice: isVip ? st.basePrice + 260 : st.basePrice + (i % 4) * 20,
      brlPrice: isVip ? Number((8.9 + (st.basePrice / 100) * 2).toFixed(1)) : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: st.styleKey,
    });
  }

  // 28 Regatas & Croppeds (18 coins + 10 vip)
  for (let i = 0; i < 28; i++) {
    const st = tankStyles[i % tankStyles.length];
    const col = palette[(i * 7 + 3) % palette.length];
    const isVip = i >= 18;
    if (isVip) vipCount++;
    else coinCount++;
    out.push({
      id: `extra_tank_${String(i + 1).padStart(2, '0')}`,
      name: `${st.prefix} ${col.label}${isVip ? ' VIP' : ''}`,
      category: 'regata',
      description: isVip
        ? `Edição limitada para destacar ombros e tatuagens.`
        : `Regata leve em ${col.label.toLowerCase()} liberada com moedas do jogo.`,
      tier: isVip ? 'vip' : 'coins',
      coinPrice: isVip ? st.basePrice + 220 : st.basePrice + (i % 3) * 20,
      brlPrice: isVip ? 9.9 : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: st.styleKey,
    });
  }

  // 24 Calças & Shorts (16 coins + 8 vip)
  for (let i = 0; i < 24; i++) {
    const st = bottomStyles[i % bottomStyles.length];
    const col = palette[(i * 3 + 1) % palette.length];
    const isVip = i >= 16;
    if (isVip) vipCount++;
    else coinCount++;
    out.push({
      id: `extra_bot_${String(i + 1).padStart(2, '0')}`,
      name: `${st.prefix} ${col.label}${isVip ? ' VIP' : ''}`,
      category: 'calca',
      description: isVip
        ? `Caimento premium VIP em ${col.label.toLowerCase()}.`
        : `Modelagem confortável em ${col.label.toLowerCase()} com moedas.`,
      tier: isVip ? 'vip' : 'coins',
      coinPrice: isVip ? st.basePrice + 230 : st.basePrice + (i % 4) * 15,
      brlPrice: isVip ? 9.9 : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: st.styleKey,
    });
  }

  // Guarantees exactly 65 coin + 35 VIP = 100 extra paid clothes!
  void coinCount;
  void vipCount;
  return out;
}

const EXTRA_PAID_CLOTHES = buildCoinAndVipClothes();

// ======================== CABELOS EXTRAS ========================
const EXTRA_HAIR_ITEMS: CatalogItem[] = [
  { id: 'hair_wolfcut_coins', name: 'Wolf Cut Repicado', category: 'cabelo', description: 'Camadas modernas e volume despojado.', tier: 'coins', coinPrice: 180, brlPrice: 0, styleKey: 'wolf_cut' },
  { id: 'hair_mullet_coins', name: 'Mullet Urbano', category: 'cabelo', description: 'Lateral aparada com nuca estilizada.', tier: 'coins', coinPrice: 160, brlPrice: 0, styleKey: 'mullet' },
  { id: 'hair_curly_free', name: 'Cacheado Curto', category: 'cabelo', description: 'Cachos definidos e naturais.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'curly_short' },
  { id: 'hair_spacebuns_coins', name: 'Space Buns', category: 'cabelo', description: 'Dois coques altos super estilosos.', tier: 'coins', coinPrice: 220, brlPrice: 0, styleKey: 'space_buns' },
  { id: 'hair_mohawk_coins', name: 'Moicano Punk', category: 'cabelo', description: 'Topete alto com laterais raspadas.', tier: 'coins', coinPrice: 210, brlPrice: 0, styleKey: 'mohawk' },
  { id: 'hair_hime_vip', name: 'Hime Cut Oriental VIP', category: 'cabelo', description: 'Longo liso com franja reta marcante.', tier: 'vip', coinPrice: 460, brlPrice: 9.9, styleKey: 'hime_cut' },
  { id: 'hair_lowbun_coins', name: 'Coque Baixo Chic', category: 'cabelo', description: 'Visual elegante e minimalista.', tier: 'coins', coinPrice: 150, brlPrice: 0, styleKey: 'low_bun' },
  { id: 'hair_sidepart_free', name: 'Dividido Lateral Clássico', category: 'cabelo', description: 'Corte versátil alinhado.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'side_part' },
  { id: 'hair_longlocs_vip', name: 'Locs Dourados VIP', category: 'cabelo', description: 'Dreads longos com anéis metálicos brilhantes.', tier: 'vip', coinPrice: 590, brlPrice: 11.9, styleKey: 'locs_long' },
  { id: 'hair_curlylong_coins', name: 'Longo Ondulado Volume', category: 'cabelo', description: 'Muito movimento na pista de dança.', tier: 'coins', coinPrice: 240, brlPrice: 0, styleKey: 'wavy_long' },
];

// ======================== CALÇADOS EXTRAS ========================
const EXTRA_SHOE_ITEMS: CatalogItem[] = [
  { id: 'shoe_chunky_coins', name: 'Sneaker Chunky Branco', category: 'calcado', description: 'Solado robusto retrô em alta.', tier: 'coins', coinPrice: 160, brlPrice: 0, swatch: '#ecebe6', accentSwatch: '#2a2e38', styleKey: 'platform' },
  { id: 'shoe_runner_coins', name: 'Tênis Runner Neon', category: 'calcado', description: 'Esportivo com friso luminoso.', tier: 'coins', coinPrice: 210, brlPrice: 0, swatch: '#1c202c', accentSwatch: '#4be8ff', styleKey: 'sneaker' },
  { id: 'shoe_chelsea_coins', name: 'Bota Chelsea Caramelo', category: 'calcado', description: 'Clássica de cano curto elegante.', tier: 'coins', coinPrice: 250, brlPrice: 0, swatch: '#6e4526', accentSwatch: '#1c1816', styleKey: 'chelsea' },
  { id: 'shoe_coturno_coins', name: 'Coturno Tratorado Preto', category: 'calcado', description: 'Cano médio com sola tratorada.', tier: 'coins', coinPrice: 270, brlPrice: 0, swatch: '#151519', accentSwatch: '#3b3d47', styleKey: 'boot' },
  { id: 'shoe_hightop_rubi', name: 'High-Top Rubi & Branco', category: 'calcado', description: 'Silhueta basquete icônica.', tier: 'coins', coinPrice: 240, brlPrice: 0, swatch: '#8c1d2c', accentSwatch: '#f0efe9', styleKey: 'hightop' },
  { id: 'shoe_mocassim_coins', name: 'Mocassim Verniz Social', category: 'calcado', description: 'Acabamento polido de camarote.', tier: 'coins', coinPrice: 190, brlPrice: 0, swatch: '#181414', accentSwatch: '#d9a441', styleKey: 'loafer' },
  { id: 'shoe_plat_rosa_vip', name: 'Plataforma Star Rosa VIP', category: 'calcado', description: 'Sola alta glamourosa com brilho.', tier: 'vip', coinPrice: 460, brlPrice: 9.9, swatch: '#c46284', accentSwatch: '#fff0f5', styleKey: 'platform' },
  { id: 'shoe_overknee_vip', name: 'Bota Cano Longo VIP', category: 'calcado', description: 'Couro brilhante acima do joelho.', tier: 'vip', coinPrice: 540, brlPrice: 11.9, swatch: '#141317', accentSwatch: '#d9a441', styleKey: 'overknee' },
  { id: 'shoe_gold_vip', name: 'Sneaker Ouro Puro VIP', category: 'calcado', description: 'Brilho metálico exclusivo para a pista.', tier: 'vip', coinPrice: 620, brlPrice: 12.9, swatch: '#c99832', accentSwatch: '#fff3cc', styleKey: 'hightop' },
  { id: 'shoe_skate_free', name: 'Tênis Skate Preto', category: 'calcado', description: 'Casual confortável de sola reta.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#1e1f26', accentSwatch: '#e8e6e1', styleKey: 'sneaker' },
];

// ======================== ACESSÓRIOS: COROAS, AURÉOLAS & ASAS ========================
const ACCESSORY_ITEMS: CatalogItem[] = [
  { id: 'acc_nenhum', name: 'Sem Acessório', category: 'acessorio', description: 'Visual limpo sem coroa, auréola ou asas.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'none' },

  // Coroas (6)
  { id: 'acc_coroa_ouro', name: 'Coroa Ouro Real VIP', category: 'acessorio', description: 'Coroa maciça dourada cravada de rubis e safiras.', tier: 'vip', coinPrice: 850, brlPrice: 16.9, swatch: '#e5a93c', accentSwatch: '#cf2a42', styleKey: 'crown_gold' },
  { id: 'acc_coroa_diamante', name: 'Coroa Diamante Imperial VIP', category: 'acessorio', description: 'Cristais luminosos e platina polida.', tier: 'vip', coinPrice: 1200, brlPrice: 24.9, swatch: '#eef6ff', accentSwatch: '#8ec5ff', styleKey: 'crown_diamond' },
  { id: 'acc_coroa_prata', name: 'Coroa Prata Estelar', category: 'acessorio', description: 'Pontas altas prateadas com safiras.', tier: 'coins', coinPrice: 420, brlPrice: 0, swatch: '#cfd6e3', accentSwatch: '#4c8bf5', styleKey: 'crown_silver' },
  { id: 'acc_coroa_sombria', name: 'Coroa Sombria Ônix VIP', category: 'acessorio', description: 'Estilo dark com pontas negras e brilho roxo.', tier: 'vip', coinPrice: 780, brlPrice: 14.9, swatch: '#1b1a24', accentSwatch: '#a855f7', styleKey: 'crown_dark' },
  { id: 'acc_coroa_rose', name: 'Tiara Rose Gold', category: 'acessorio', description: 'Delicada coroa rosê com pérolas.', tier: 'coins', coinPrice: 360, brlPrice: 0, swatch: '#d99890', accentSwatch: '#fff0f2', styleKey: 'crown_rose' },
  { id: 'acc_coroa_gelo', name: 'Coroa Cristal de Gelo', category: 'acessorio', description: 'Reflexos azulados translúcidos.', tier: 'coins', coinPrice: 480, brlPrice: 0, swatch: '#8ce0ff', accentSwatch: '#ffffff', styleKey: 'crown_ice' },

  // Auréolas (5)
  { id: 'acc_aureola_branca', name: 'Auréola Celestial Branca', category: 'acessorio', description: 'Anel de luz suave flutuando sobre a cabeça.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#fff8e1', accentSwatch: '#ffffff', styleKey: 'halo_white' },
  { id: 'acc_aureola_ouro', name: 'Auréola Dourada Angelical', category: 'acessorio', description: 'Aura dourada brilhante em rotação.', tier: 'coins', coinPrice: 290, brlPrice: 0, swatch: '#f5be4f', accentSwatch: '#fff0b3', styleKey: 'halo_gold' },
  { id: 'acc_aureola_ciano', name: 'Auréola Neon Ciano', category: 'acessorio', description: 'Brilho futurista azul neon flutuante.', tier: 'coins', coinPrice: 340, brlPrice: 0, swatch: '#22d3ee', accentSwatch: '#cffafe', styleKey: 'halo_cyan' },
  { id: 'acc_aureola_fogo', name: 'Auréola Fogo Carmesim VIP', category: 'acessorio', description: 'Energia intensa em tons de rubi e chama.', tier: 'vip', coinPrice: 680, brlPrice: 12.9, swatch: '#ef4444', accentSwatch: '#fdba74', styleKey: 'halo_fire' },
  { id: 'acc_aureola_roxa', name: 'Auréola Roxa Astral VIP', category: 'acessorio', description: 'Anel cósmico luminoso violeta.', tier: 'vip', coinPrice: 720, brlPrice: 13.9, swatch: '#a855f7', accentSwatch: '#f0abfc', styleKey: 'halo_astral' },

  // Asas (6)
  { id: 'acc_asa_anjo_branca', name: 'Asas de Anjo Brancas', category: 'acessorio', description: 'Penas brancas em camadas com batida suave.', tier: 'coins', coinPrice: 520, brlPrice: 0, swatch: '#f5f6fa', accentSwatch: '#d8e0ef', styleKey: 'wings_angel_white' },
  { id: 'acc_asa_anjo_ouro', name: 'Asas de Anjo Douradas VIP', category: 'acessorio', description: 'Penas metálicas douradas radiantes.', tier: 'vip', coinPrice: 1280, brlPrice: 24.9, swatch: '#e8b246', accentSwatch: '#fff2cc', styleKey: 'wings_angel_gold' },
  { id: 'acc_asa_arcanjo_negra', name: 'Asas de Arcanjo Negras VIP', category: 'acessorio', description: 'Grandes asas escuras com brilho prata.', tier: 'vip', coinPrice: 1350, brlPrice: 26.9, swatch: '#181822', accentSwatch: '#8b95ad', styleKey: 'wings_fallen' },
  { id: 'acc_asa_demonio', name: 'Asas Demônio Carmesim VIP', category: 'acessorio', description: 'Asas sombrias com veias vermelhas brilhantes.', tier: 'vip', coinPrice: 1180, brlPrice: 22.9, swatch: '#1f1016', accentSwatch: '#d62839', styleKey: 'wings_demon' },
  { id: 'acc_asa_fada', name: 'Asas de Fada Cristal', category: 'acessorio', description: 'Asas translúcidas iridescentes.', tier: 'coins', coinPrice: 480, brlPrice: 0, swatch: '#9be7ff', accentSwatch: '#f5b8ff', styleKey: 'wings_fairy' },
  { id: 'acc_asa_neon', name: 'Asas Neon Cibernéticas VIP', category: 'acessorio', description: 'Estrutura futurista com luz ciano pulsante.', tier: 'vip', coinPrice: 1100, brlPrice: 21.9, swatch: '#111827', accentSwatch: '#22d3ee', styleKey: 'wings_neon' },
];

// ======================== 10 NOVAS ANIMAÇÕES GRÁTIS + 60 MOEDAS/VIP (INCLUINDO PASSINHO DO ROMANO) ========================
const EXTRA_FREE_DANCES: CatalogItem[] = [
  { id: 'dance_free_ext_01', name: 'Passinho do Romano', category: 'danca', description: 'O clássico passinho paulista com jogo de braços e pés rápidos!', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'passinho_romano', bpm: 136 },
  { id: 'dance_free_ext_02', name: 'Pisadinha Leve', category: 'danca', description: 'Passo lateral contagiante de forró eletrônico.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'pisadinha', bpm: 128 },
  { id: 'dance_free_ext_03', name: 'Balanço de Ombro', category: 'danca', description: 'Swing descontraído para qualquer som.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'shoulder_pop', bpm: 122 },
  { id: 'dance_free_ext_04', name: 'Giro Simples', category: 'danca', description: 'Meio giro suave no ritmo do grave.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'popstar_spin', bpm: 118 },
  { id: 'dance_free_ext_05', name: 'Passo de Pista 90s', category: 'danca', description: 'Clássico dos anos 90 com mãos soltas.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'disco_point', bpm: 124 },
  { id: 'dance_free_ext_06', name: 'Flow Solto', category: 'danca', description: 'Balanço urbano relaxado no beat.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'trap_flow', bpm: 94 },
  { id: 'dance_free_ext_07', name: 'Onda Urbana', category: 'danca', description: 'Onda corporal leve com ombros alternados.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'body_wave', bpm: 112 },
  { id: 'dance_free_ext_08', name: 'Pulo Festival', category: 'danca', description: 'Saltos animados acompanhando o drop.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'beat_bounce', bpm: 130 },
  { id: 'dance_free_ext_09', name: 'Deslize Rápido', category: 'danca', description: 'Deslize lateral energético no LED.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'electric_slide', bpm: 120 },
  { id: 'dance_free_ext_10', name: 'Samba no Pé Básico', category: 'danca', description: 'Ginga brasileira contagiante e gratuita.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'samba', bpm: 134 },
];

function buildExtraPaidDances(): CatalogItem[] {
  const templates: Array<{ name: string; desc: string; styleKey: string; bpm: number }> = [
    { name: 'Passinho do Romano Pro', desc: 'Versão turbinada do passinho com giro e cruzada.', styleKey: 'passinho_romano', bpm: 142 },
    { name: 'Passinho do Romano VIP Gold', desc: 'Coreografia completa de baile paulista.', styleKey: 'passinho_romano', bpm: 146 },
    { name: 'Mandrake Beat 150', desc: 'Swing pesado de baile com ginga marcada.', styleKey: 'mandrake_step', bpm: 150 },
    { name: 'Brega Funk Recife', desc: 'Quadril marcado e braços sincronizados.', styleKey: 'brega_funk', bpm: 144 },
    { name: 'Pisadinha Turbinada', desc: 'Forró animado com passadas largas.', styleKey: 'pisadinha', bpm: 136 },
    { name: 'Kuduro Explosão', desc: 'Perna veloz e pulo alto na batida.', styleKey: 'kuduro', bpm: 140 },
    { name: 'Funk Rave Paulista', desc: 'Energia máxima para pista cheia.', styleKey: 'funk_power', bpm: 138 },
    { name: 'Shuffle Neon', desc: 'Calcanhar e ponta em alta velocidade.', styleKey: 'shuffle', bpm: 130 },
    { name: 'Break Floor Control', desc: 'Base de b-boy no groove urbano.', styleKey: 'toprock', bpm: 118 },
    { name: 'Moonwalk Estelar', desc: 'Deslize impecável pelo telão.', styleKey: 'moonwalk', bpm: 116 },
    { name: 'Robot Matrix', desc: 'Travas elétricas de precisão.', styleKey: 'robot', bpm: 120 },
    { name: 'Vogue Passarela', desc: 'Poses dramáticas de desfile.', styleKey: 'voguing', bpm: 126 },
    { name: 'Drill Slide', desc: 'Passos cruzados e atitude urbana.', styleKey: 'mandrake_step', bpm: 140 },
    { name: 'Afrobeat Vibe', desc: 'Balanço envolvente de quadril.', styleKey: 'hip_roll', bpm: 114 },
    { name: 'Reggaeton Fogo', desc: 'Ritmo latino quente na pista.', styleKey: 'reggaeton', bpm: 102 },
    { name: 'Trap King', desc: 'Inclinação lateral pesada de camarote.', styleKey: 'trap_flow', bpm: 92 },
    { name: 'House Groove Pro', desc: 'Trabalho de pés veloz e elegante.', styleKey: 'house_footwork', bpm: 128 },
    { name: 'Jumpstyle Hard', desc: 'Chutes energéticos no ar.', styleKey: 'jumpstyle', bpm: 148 },
    { name: 'Salsa Caliente', desc: 'Giros latinos rápidos e alegres.', styleKey: 'salsa_solo', bpm: 130 },
    { name: 'Sertanejo Estourado', desc: 'Passos animados de festa sertaneja.', styleKey: 'sertanejo', bpm: 126 },
  ];

  const editions = [
    { suffix: 'Clássico', isVip: false, coinAdd: 0, brl: 0 },
    { suffix: 'Street', isVip: false, coinAdd: 60, brl: 0 },
    { suffix: 'Camarote VIP', isVip: true, coinAdd: 240, brl: 7.9 },
  ];

  const out: CatalogItem[] = [];
  let idx = 1;
  for (const ed of editions) {
    for (let i = 0; i < templates.length; i++) {
      const tpl = templates[i];
      out.push({
        id: `dance_ext_${String(idx++).padStart(2, '0')}`,
        name: `${tpl.name} ${ed.suffix}`,
        category: 'danca',
        description: tpl.desc,
        tier: ed.isVip ? 'vip' : 'coins',
        coinPrice: 130 + (i % 6) * 35 + ed.coinAdd,
        brlPrice: ed.brl,
        styleKey: tpl.styleKey,
        bpm: tpl.bpm,
      });
    }
  }
  return out;
}

const EXTRA_PAID_DANCES = buildExtraPaidDances();

// ======================== +50 ROUPAS EXTRAS (10 GRÁTIS + 25 MOEDAS + 15 VIP) ========================
function buildExtraClothesV2(): CatalogItem[] {
  const colors: Array<{ label: string; hex: string; accent: string }> = [
    { label: 'Noite', hex: '#14151b', accent: '#e5a93c' },
    { label: 'Gelo', hex: '#e9eef5', accent: '#2563eb' },
    { label: 'Cobalto', hex: '#1e3a8a', accent: '#93c5fd' },
    { label: 'Menta', hex: '#1d6b57', accent: '#a7f3d0' },
    { label: 'Carmesim', hex: '#7f1d2f', accent: '#fda4af' },
    { label: 'Areia', hex: '#c2a684', accent: '#3d3124' },
    { label: 'Púrpura', hex: '#4c1d95', accent: '#d8b4fe' },
    { label: 'Âmbar', hex: '#b45309', accent: '#fef3c7' },
    { label: 'Cinza Aço', hex: '#475569', accent: '#e2e8f0' },
    { label: 'Magenta', hex: '#9d174d', accent: '#fbcfe8' },
  ];

  const shirtTpls = [
    { prefix: 'Camisa Polo', styleKey: 'shirt_silk_open', base: 140 },
    { prefix: 'Oversized Box', styleKey: 'tshirt_oversized', base: 115 },
    { prefix: 'Jaqueta Varsity', styleKey: 'jacket_bomber', base: 340 },
    { prefix: 'Moletom Zip', styleKey: 'hoodie_street', base: 245 },
    { prefix: 'Blazer Noite', styleKey: 'blazer_velvet', base: 460 },
  ];
  const tankTpls = [
    { prefix: 'Regata Dry-Fit', styleKey: 'tank_basic', base: 85 },
    { prefix: 'Cropped Neon', styleKey: 'tank_cropped', base: 195 },
    { prefix: 'Regata Seda Lux', styleKey: 'tank_silk', base: 255 },
  ];
  const bottomTpls = [
    { prefix: 'Calça Alfaiataria', styleKey: 'pants_straight', base: 175 },
    { prefix: 'Calça Jogger', styleKey: 'pants_cargo', base: 165 },
    { prefix: 'Short Moletom', styleKey: 'shorts', base: 90 },
    { prefix: 'Calça Slim Skinny', styleKey: 'pants_slim', base: 145 },
  ];

  const out: CatalogItem[] = [];
  // 22 Camisas (4 free + 11 coins + 7 vip)
  for (let i = 0; i < 22; i++) {
    const tpl = shirtTpls[i % shirtTpls.length];
    const col = colors[(i * 3) % colors.length];
    const tier: 'free' | 'coins' | 'vip' = i < 4 ? 'free' : i < 15 ? 'coins' : 'vip';
    out.push({
      id: `v2_top_${String(i + 1).padStart(2, '0')}`,
      name: `${tpl.prefix} ${col.label}${tier === 'vip' ? ' VIP' : ''}`,
      category: 'camisa',
      description:
        tier === 'free'
          ? `Peça gratuita da nova coleção em tom ${col.label.toLowerCase()}.`
          : tier === 'vip'
            ? `Edição exclusiva de camarote em ${col.label.toLowerCase()}.`
            : `Look urbano em ${col.label.toLowerCase()} liberado com moedas.`,
      tier,
      coinPrice: tier === 'free' ? 0 : tier === 'vip' ? tpl.base + 240 : tpl.base + (i % 4) * 20,
      brlPrice: tier === 'vip' ? 11.9 : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: tpl.styleKey,
    });
  }
  // 14 Regatas (3 free + 7 coins + 4 vip)
  for (let i = 0; i < 14; i++) {
    const tpl = tankTpls[i % tankTpls.length];
    const col = colors[(i * 7 + 2) % colors.length];
    const tier: 'free' | 'coins' | 'vip' = i < 3 ? 'free' : i < 10 ? 'coins' : 'vip';
    out.push({
      id: `v2_tank_${String(i + 1).padStart(2, '0')}`,
      name: `${tpl.prefix} ${col.label}${tier === 'vip' ? ' VIP' : ''}`,
      category: 'regata',
      description:
        tier === 'free'
          ? `Regata grátis estilosa em ${col.label.toLowerCase()}.`
          : tier === 'vip'
            ? `Modelagem VIP destacando ombros e tatuagens.`
            : `Regata leve em ${col.label.toLowerCase()} por moedas.`,
      tier,
      coinPrice: tier === 'free' ? 0 : tier === 'vip' ? tpl.base + 210 : tpl.base + (i % 3) * 15,
      brlPrice: tier === 'vip' ? 9.9 : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: tpl.styleKey,
    });
  }
  // 14 Calças & Shorts (3 free + 7 coins + 4 vip)
  for (let i = 0; i < 14; i++) {
    const tpl = bottomTpls[i % bottomTpls.length];
    const col = colors[(i * 5 + 1) % colors.length];
    const tier: 'free' | 'coins' | 'vip' = i < 3 ? 'free' : i < 10 ? 'coins' : 'vip';
    out.push({
      id: `v2_bot_${String(i + 1).padStart(2, '0')}`,
      name: `${tpl.prefix} ${col.label}${tier === 'vip' ? ' VIP' : ''}`,
      category: 'calca',
      description:
        tier === 'free'
          ? `Calça/short grátis em tom ${col.label.toLowerCase()}.`
          : tier === 'vip'
            ? `Caimento premium VIP em ${col.label.toLowerCase()}.`
            : `Modelagem confortável em ${col.label.toLowerCase()} com moedas.`,
      tier,
      coinPrice: tier === 'free' ? 0 : tier === 'vip' ? tpl.base + 200 : tpl.base + (i % 4) * 15,
      brlPrice: tier === 'vip' ? 9.9 : 0,
      swatch: col.hex,
      accentSwatch: col.accent,
      styleKey: tpl.styleKey,
    });
  }
  return out;
}

const EXTRA_CLOTHES_V2 = buildExtraClothesV2();

// ======================== +50 CALÇADOS EXTRAS (8 GRÁTIS + 28 MOEDAS + 14 VIP) ========================
function buildExtraShoesV2(): CatalogItem[] {
  const palettes: Array<{ label: string; hex: string; accent: string }> = [
    { label: 'Branco Total', hex: '#f4f4f2', accent: '#d4d4d8' },
    { label: 'Preto Ônix', hex: '#14151a', accent: '#3f4354' },
    { label: 'Ouro', hex: '#d4a038', accent: '#fff2cc' },
    { label: 'Rubi', hex: '#8f1d2e', accent: '#f9d6dc' },
    { label: 'Safira', hex: '#1e3f7a', accent: '#bfdbfe' },
    { label: 'Esmeralda', hex: '#1b5e43', accent: '#a7f3d0' },
    { label: 'Rosa Chic', hex: '#c06082', accent: '#fce7f3' },
    { label: 'Caramelo', hex: '#7a4b2a', accent: '#f3d5b5' },
    { label: 'Prata', hex: '#bcc3d1', accent: '#ffffff' },
    { label: 'Neon Ciano', hex: '#161b26', accent: '#22d3ee' },
    { label: 'Violeta', hex: '#5b2a86', accent: '#e9d5ff' },
    { label: 'Creme', hex: '#dfd3be', accent: '#6b533b' },
  ];
  const models: Array<{ prefix: string; styleKey: string; base: number }> = [
    { prefix: 'Sneaker Low', styleKey: 'sneaker', base: 110 },
    { prefix: 'High-Top Court', styleKey: 'hightop', base: 185 },
    { prefix: 'Bota Combat', styleKey: 'boot', base: 240 },
    { prefix: 'Plataforma Club', styleKey: 'platform', base: 270 },
    { prefix: 'Bota Chelsea', styleKey: 'chelsea', base: 230 },
    { prefix: 'Mocassim Luxe', styleKey: 'loafer', base: 195 },
    { prefix: 'Overknee Diva', styleKey: 'overknee', base: 340 },
  ];
  const out: CatalogItem[] = [];
  for (let i = 0; i < 50; i++) {
    const m = models[i % models.length];
    const p = palettes[(i * 5 + Math.floor(i / 7)) % palettes.length];
    const tier: 'free' | 'coins' | 'vip' = i < 8 ? 'free' : i < 36 ? 'coins' : 'vip';
    out.push({
      id: `v2_shoe_${String(i + 1).padStart(2, '0')}`,
      name: `${m.prefix} ${p.label}${tier === 'vip' ? ' VIP' : ''}`,
      category: 'calcado',
      description:
        tier === 'free'
          ? `Calçado grátis da nova coleção em ${p.label.toLowerCase()}.`
          : tier === 'vip'
            ? `Acabamento metálico VIP exclusivo em ${p.label.toLowerCase()}.`
            : `Estilo urbano em ${p.label.toLowerCase()} com moedas.`,
      tier,
      coinPrice: tier === 'free' ? 0 : tier === 'vip' ? m.base + 230 : m.base + (i % 4) * 20,
      brlPrice: tier === 'vip' ? 9.9 : 0,
      swatch: p.hex,
      accentSwatch: p.accent,
      styleKey: m.styleKey,
    });
  }
  return out;
}

const EXTRA_SHOES_V2 = buildExtraShoesV2();

// ======================== +16 CABELOS EXTRAS ========================
const EXTRA_HAIR_V2: CatalogItem[] = [
  { id: 'hair_v2_buzz_free', name: 'Buzz Cut Navalhado', category: 'cabelo', description: 'Raspado alinhado com degradê limpo.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'fade' },
  { id: 'hair_v2_curtain_free', name: 'Franja Cortininha', category: 'cabelo', description: 'Dividido no meio estilo anos 90.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'side_part' },
  { id: 'hair_v2_pixie_coins', name: 'Pixie Moderno', category: 'cabelo', description: 'Curto leve e cheio de atitude.', tier: 'coins', coinPrice: 140, brlPrice: 0, styleKey: 'curly_short' },
  { id: 'hair_v2_bob_assim', name: 'Chanel Assimétrico', category: 'cabelo', description: 'Corte reto moderno na altura do queixo.', tier: 'coins', coinPrice: 170, brlPrice: 0, styleKey: 'bob' },
  { id: 'hair_v2_high_pony', name: 'Rabo Alto Longo', category: 'cabelo', description: 'Preso firme com caimento alongado.', tier: 'coins', coinPrice: 190, brlPrice: 0, styleKey: 'ponytail' },
  { id: 'hair_v2_samurai_coins', name: 'Coque Samurai', category: 'cabelo', description: 'Laterais baixas e coque alto atrás.', tier: 'coins', coinPrice: 200, brlPrice: 0, styleKey: 'bun' },
  { id: 'hair_v2_box_braids', name: 'Box Braids Mel', category: 'cabelo', description: 'Tranças longas com anéis dourados.', tier: 'coins', coinPrice: 260, brlPrice: 0, styleKey: 'braids' },
  { id: 'hair_v2_curly_afro', name: 'Afro Volume Natural', category: 'cabelo', description: 'Volume marcante e definição linda.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'afro' },
  { id: 'hair_v2_twobuns_vip', name: 'Coques Duplos Estelar VIP', category: 'cabelo', description: 'Space buns brilhantes de camarote.', tier: 'vip', coinPrice: 440, brlPrice: 8.9, styleKey: 'space_buns' },
  { id: 'hair_v2_wolf_vip', name: 'Wolf Cut Platinado VIP', category: 'cabelo', description: 'Camadas repicadas de passarela.', tier: 'vip', coinPrice: 480, brlPrice: 9.9, styleKey: 'wolf_cut' },
  { id: 'hair_v2_mullet_vip', name: 'Mullet Baile VIP', category: 'cabelo', description: 'Degradê marcante com nuca longa.', tier: 'vip', coinPrice: 450, brlPrice: 8.9, styleKey: 'mullet' },
  { id: 'hair_v2_locs_vip', name: 'Locs Reais Ouro VIP', category: 'cabelo', description: 'Dreads longos com argolas douradas.', tier: 'vip', coinPrice: 620, brlPrice: 12.9, styleKey: 'locs_long' },
  { id: 'hair_v2_hime_coins', name: 'Hime Cut Clássico', category: 'cabelo', description: 'Franja reta e laterais emoldurando o rosto.', tier: 'coins', coinPrice: 230, brlPrice: 0, styleKey: 'hime_cut' },
  { id: 'hair_v2_mohawk_vip', name: 'Moicano Arena VIP', category: 'cabelo', description: 'Pontas altas para shows e festivais.', tier: 'vip', coinPrice: 410, brlPrice: 7.9, styleKey: 'mohawk' },
  { id: 'hair_v2_lowbun_free', name: 'Coque Baixo Clássico', category: 'cabelo', description: 'Elegante e leve para qualquer ocasião.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'low_bun' },
  { id: 'hair_v2_pomp_coins', name: 'Topete Clássico Fade', category: 'cabelo', description: 'Volume frontal alinhado no estilo clube.', tier: 'coins', coinPrice: 185, brlPrice: 0, styleKey: 'pompadour' },
];

// ======================== BONÉS & CHAPÉUS ========================
const HAT_ITEMS: CatalogItem[] = [
  { id: 'bone_nenhum', name: 'Sem Boné / Chapéu', category: 'bone', description: 'Cabeça descoberta mostrando o cabelo.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'none' },
  { id: 'bone_aba_reta_preto', name: 'Boné Aba Reta Preto', category: 'bone', description: 'Snapback clássico de baile.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#17181f', accentSwatch: '#e5a93c', styleKey: 'cap_flat' },
  { id: 'bone_dad_branco', name: 'Dad Cap Branco', category: 'bone', description: 'Aba curva casual limpa.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#f0efe9', accentSwatch: '#1f2937', styleKey: 'cap_curved' },
  { id: 'bone_tras_rubi', name: 'Boné pra Trás Rubi', category: 'bone', description: 'Estilo street com aba voltada para trás.', tier: 'coins', coinPrice: 140, brlPrice: 0, swatch: '#8c1d2c', accentSwatch: '#f5d0d6', styleKey: 'cap_back' },
  { id: 'bone_tras_preto', name: 'Boné pra Trás Preto', category: 'bone', description: 'Visual urbano despojado.', tier: 'coins', coinPrice: 130, brlPrice: 0, swatch: '#16171d', accentSwatch: '#d9a441', styleKey: 'cap_back' },
  { id: 'bone_aba_reta_azul', name: 'Snapback Safira', category: 'bone', description: 'Aba reta azul real com logo bordado.', tier: 'coins', coinPrice: 150, brlPrice: 0, swatch: '#1d4ed8', accentSwatch: '#ffffff', styleKey: 'cap_flat' },
  { id: 'bone_bucket_preto', name: 'Bucket Hat Preto', category: 'bone', description: 'Chapéu pescador tendência de festival.', tier: 'coins', coinPrice: 180, brlPrice: 0, swatch: '#181920', accentSwatch: '#9ca3af', styleKey: 'bucket' },
  { id: 'bone_bucket_bege', name: 'Bucket Hat Areia', category: 'bone', description: 'Leve e estiloso em tom areia.', tier: 'coins', coinPrice: 175, brlPrice: 0, swatch: '#c7b299', accentSwatch: '#4b3b2c', styleKey: 'bucket' },
  { id: 'bone_gorro_cinza', name: 'Gorro Urbano Grafite', category: 'bone', description: 'Touca street de tricô.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#475569', accentSwatch: '#e2e8f0', styleKey: 'beanie' },
  { id: 'bone_gorro_vinho', name: 'Gorro Vinho Noite', category: 'bone', description: 'Visual alternativo de inverno.', tier: 'coins', coinPrice: 125, brlPrice: 0, swatch: '#6e1d35', accentSwatch: '#f3d1dc', styleKey: 'beanie' },
  { id: 'bone_viseira_neon', name: 'Viseira Neon Ciano', category: 'bone', description: 'Perfeita para raves e pistas eletrônicas.', tier: 'coins', coinPrice: 195, brlPrice: 0, swatch: '#111827', accentSwatch: '#22d3ee', styleKey: 'visor' },
  { id: 'bone_ouro_vip', name: 'Boné Ouro Camarote VIP', category: 'bone', description: 'Snapback metálico dourado exclusivo.', tier: 'vip', coinPrice: 480, brlPrice: 9.9, swatch: '#d4a038', accentSwatch: '#111218', styleKey: 'cap_flat' },
  { id: 'bone_boina_vip', name: 'Boina Francesa Veludo VIP', category: 'bone', description: 'Toque de passarela elegante.', tier: 'vip', coinPrice: 440, brlPrice: 8.9, swatch: '#4a1b2c', accentSwatch: '#e5a93c', styleKey: 'beret' },
  { id: 'bone_bucket_neon_vip', name: 'Bucket Hat Holográfico VIP', category: 'bone', description: 'Reflexos neon vibrantes na luz negra.', tier: 'vip', coinPrice: 520, brlPrice: 10.9, swatch: '#5b21b6', accentSwatch: '#38bdf8', styleKey: 'bucket' },
];

// ======================== ÓCULOS ========================
const GLASSES_ITEMS: CatalogItem[] = [
  { id: 'oculos_nenhum', name: 'Sem Óculos', category: 'oculos', description: 'Rosto natural sem óculos.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'none' },
  { id: 'oculos_wayfarer_free', name: 'Óculos Escuros Clássico', category: 'oculos', description: 'Armação preta atemporal para a pista.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#121318', accentSwatch: '#333742', styleKey: 'wayfarer' },
  { id: 'oculos_grau_free', name: 'Aro Fino Grau Preto', category: 'oculos', description: 'Armação leve de grau estilosa.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#18181f', accentSwatch: '#dbeafe', styleKey: 'thin_clear' },
  { id: 'oculos_aviador_ouro', name: 'Aviador Dourado', category: 'oculos', description: 'Clássico aviador de metal dourado.', tier: 'coins', coinPrice: 160, brlPrice: 0, swatch: '#d9a441', accentSwatch: '#1f2937', styleKey: 'aviator' },
  { id: 'oculos_aviador_espelho', name: 'Aviador Espelhado Azul', category: 'oculos', description: 'Lentes azuladas refletivas.', tier: 'coins', coinPrice: 185, brlPrice: 0, swatch: '#cbd5e1', accentSwatch: '#2563eb', styleKey: 'aviator' },
  { id: 'oculos_juliet_prata', name: 'Juliet Mandrake Prata', category: 'oculos', description: 'Ícone dos bailes com lente iridium.', tier: 'coins', coinPrice: 240, brlPrice: 0, swatch: '#cbd5e1', accentSwatch: '#06b6d4', styleKey: 'juliet' },
  { id: 'oculos_juliet_rubi', name: 'Juliet Rubi Fire VIP', category: 'oculos', description: 'Lente espelhada vermelho fogo.', tier: 'vip', coinPrice: 460, brlPrice: 9.9, swatch: '#1e2029', accentSwatch: '#ef4444', styleKey: 'juliet' },
  { id: 'oculos_redondo_ouro', name: 'Redondo Vintage Ouro', category: 'oculos', description: 'Lentes circulares com armação fina.', tier: 'coins', coinPrice: 150, brlPrice: 0, swatch: '#d4a038', accentSwatch: '#3b2e1d', styleKey: 'round' },
  { id: 'oculos_redondo_rosa', name: 'Redondo Lente Rosa', category: 'oculos', description: 'Lente translúcida rosa fashion.', tier: 'coins', coinPrice: 170, brlPrice: 0, swatch: '#e5b8b0', accentSwatch: '#ec4899', styleKey: 'round' },
  { id: 'oculos_gatinho_preto', name: 'Gatinho Glam Preto', category: 'oculos', description: 'Silhueta angulada super elegante.', tier: 'coins', coinPrice: 195, brlPrice: 0, swatch: '#141418', accentSwatch: '#e5a93c', styleKey: 'cateye' },
  { id: 'oculos_visor_ciano', name: 'Visor Cyberpunk Ciano VIP', category: 'oculos', description: 'Lente panorâmica luminosa futurista.', tier: 'vip', coinPrice: 540, brlPrice: 11.9, swatch: '#111827', accentSwatch: '#22d3ee', styleKey: 'visor' },
  { id: 'oculos_visor_roxo', name: 'Visor Neon Violeta VIP', category: 'oculos', description: 'Brilho neon intenso no escuro.', tier: 'vip', coinPrice: 520, brlPrice: 10.9, swatch: '#1b1128', accentSwatch: '#c084fc', styleKey: 'visor' },
  { id: 'oculos_lente_amarela', name: 'Wayfarer Lente Âmbar', category: 'oculos', description: 'Estilo retro de balada.', tier: 'coins', coinPrice: 145, brlPrice: 0, swatch: '#1c1d24', accentSwatch: '#f59e0b', styleKey: 'wayfarer' },
  { id: 'oculos_diamante_vip', name: 'Aro Ouro Diamante VIP', category: 'oculos', description: 'Armação luxuosa cravejada de brilho.', tier: 'vip', coinPrice: 610, brlPrice: 12.9, swatch: '#e5a93c', accentSwatch: '#eef6ff', styleKey: 'thin_clear' },
];

// ======================== COLARES & CORRENTES ========================
const NECKLACE_ITEMS: CatalogItem[] = [
  { id: 'colar_nenhum', name: 'Sem Colar', category: 'colar', description: 'Pescoço livre.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'none' },
  { id: 'colar_prata_fino', name: 'Corrente Fina Prata', category: 'colar', description: 'Minimalista e versátil para qualquer camisa.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#d6dbe6', accentSwatch: '#ffffff', styleKey: 'chain_thin' },
  { id: 'colar_choker_preta', name: 'Choker Preta Básica', category: 'colar', description: 'Gargantilha justa preta moderna.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#15151a', accentSwatch: '#9ca3af', styleKey: 'choker' },
  { id: 'colar_ouro_fino', name: 'Corrente Fina Ouro', category: 'colar', description: 'Dourado delicado com brilho suave.', tier: 'coins', coinPrice: 140, brlPrice: 0, swatch: '#e5a93c', accentSwatch: '#fff2cc', styleKey: 'chain_thin' },
  { id: 'colar_cuban_prata', name: 'Corrente Cuban Prata', category: 'colar', description: 'Elos grossos estilo hip-hop.', tier: 'coins', coinPrice: 240, brlPrice: 0, swatch: '#cbd5e1', accentSwatch: '#f8fafc', styleKey: 'chain_thick' },
  { id: 'colar_cuban_ouro', name: 'Corrente Ouro Grossa', category: 'colar', description: 'Presença marcante no pescoço.', tier: 'coins', coinPrice: 280, brlPrice: 0, swatch: '#e0a534', accentSwatch: '#fff0b3', styleKey: 'chain_thick' },
  { id: 'colar_perolas', name: 'Colar de Pérolas', category: 'colar', description: 'Clássico elegante de pérolas claras.', tier: 'coins', coinPrice: 210, brlPrice: 0, swatch: '#f5f0e6', accentSwatch: '#ffffff', styleKey: 'pearls' },
  { id: 'colar_cruz_prata', name: 'Pingente Cruz Prata', category: 'colar', description: 'Corrente média com cruz metálica.', tier: 'coins', coinPrice: 220, brlPrice: 0, swatch: '#cbd5e1', accentSwatch: '#94a3b8', styleKey: 'pendant_cross' },
  { id: 'colar_cruz_ouro', name: 'Pingente Cruz Ouro VIP', category: 'colar', description: 'Ouro polido com destaque no peito.', tier: 'vip', coinPrice: 460, brlPrice: 9.9, swatch: '#e5a93c', accentSwatch: '#fff4cc', styleKey: 'pendant_cross' },
  { id: 'colar_choker_ouro', name: 'Gargantilha Ouro VIP', category: 'colar', description: 'Choker rígida dourada de luxo.', tier: 'vip', coinPrice: 440, brlPrice: 8.9, swatch: '#e5a93c', accentSwatch: '#fde68a', styleKey: 'choker' },
  { id: 'colar_ice_vip', name: 'Corrente Cravejada Ice VIP', category: 'colar', description: 'Brilho de diamantes intenso na pista.', tier: 'vip', coinPrice: 680, brlPrice: 13.9, swatch: '#eef6ff', accentSwatch: '#93c5fd', styleKey: 'chain_iced' },
  { id: 'colar_rubi_vip', name: 'Medalhão Rubi Imperial VIP', category: 'colar', description: 'Pingente central vermelho rubi em ouro.', tier: 'vip', coinPrice: 590, brlPrice: 11.9, swatch: '#e5a93c', accentSwatch: '#e11d48', styleKey: 'pendant_gem' },
  { id: 'colar_safira_coins', name: 'Medalhão Safira Azul', category: 'colar', description: 'Pingente azul safira brilhante.', tier: 'coins', coinPrice: 260, brlPrice: 0, swatch: '#cfd6e3', accentSwatch: '#3b82f6', styleKey: 'pendant_gem' },
  { id: 'colar_neon_coins', name: 'Choker Neon Ciano', category: 'colar', description: 'Luz futurista contornando o pescoço.', tier: 'coins', coinPrice: 230, brlPrice: 0, swatch: '#22d3ee', accentSwatch: '#cffafe', styleKey: 'choker' },
];

// ======================== ANÉIS ========================
const RING_ITEMS: CatalogItem[] = [
  { id: 'anel_nenhum', name: 'Sem Anéis', category: 'anel', description: 'Mãos sem acessórios.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'none' },
  { id: 'anel_prata_free', name: 'Anel Prata Simples', category: 'anel', description: 'Aro clássico discreto em prata.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#d4dae4', accentSwatch: '#ffffff', styleKey: 'ring_simple' },
  { id: 'anel_ouro_coins', name: 'Anel Ouro Polido', category: 'anel', description: 'Brilho dourado nas duas mãos.', tier: 'coins', coinPrice: 120, brlPrice: 0, swatch: '#e5a93c', accentSwatch: '#fff0b3', styleKey: 'ring_simple' },
  { id: 'anel_street_preto', name: 'Conjunto Anéis Street Preto', category: 'anel', description: 'Aros foscos em múltiplos dedos.', tier: 'coins', coinPrice: 150, brlPrice: 0, swatch: '#1c1d24', accentSwatch: '#94a3b8', styleKey: 'ring_set' },
  { id: 'anel_ouro_set', name: 'Conjunto Ouro Duplo', category: 'anel', description: 'Combinação dourada nas mãos.', tier: 'coins', coinPrice: 190, brlPrice: 0, swatch: '#e5a93c', accentSwatch: '#fde68a', styleKey: 'ring_set' },
  { id: 'anel_esmeralda_coins', name: 'Anel Pedra Esmeralda', category: 'anel', description: 'Destaque verde brilhante.', tier: 'coins', coinPrice: 210, brlPrice: 0, swatch: '#d4dae4', accentSwatch: '#10b981', styleKey: 'ring_gem' },
  { id: 'anel_safira_coins', name: 'Anel Pedra Safira', category: 'anel', description: 'Pedra azul lapidada em prata.', tier: 'coins', coinPrice: 220, brlPrice: 0, swatch: '#d4dae4', accentSwatch: '#3b82f6', styleKey: 'ring_gem' },
  { id: 'anel_diamante_vip', name: 'Anel Diamante VIP', category: 'anel', description: 'Pedra grande luminosa de camarote.', tier: 'vip', coinPrice: 520, brlPrice: 10.9, swatch: '#eef6ff', accentSwatch: '#bfdbfe', styleKey: 'ring_gem' },
  { id: 'anel_rubi_vip', name: 'Anel Rubi Real VIP', category: 'anel', description: 'Ouro maciço com rubi intenso.', tier: 'vip', coinPrice: 490, brlPrice: 9.9, swatch: '#e5a93c', accentSwatch: '#e11d48', styleKey: 'ring_gem' },
  { id: 'anel_roxo_vip', name: 'Anel Ametista VIP', category: 'anel', description: 'Brilho violeta elegante.', tier: 'vip', coinPrice: 460, brlPrice: 8.9, swatch: '#e5a93c', accentSwatch: '#a855f7', styleKey: 'ring_gem' },
  { id: 'anel_neon_coins', name: 'Anel Neon Ciano', category: 'anel', description: 'Elo luminoso para a pista.', tier: 'coins', coinPrice: 195, brlPrice: 0, swatch: '#22d3ee', accentSwatch: '#cffafe', styleKey: 'ring_simple' },
];

// ======================== ANIMAÇÕES DE SENTAR & DEITAR ========================
const SIT_LIE_ITEMS: CatalogItem[] = [
  { id: 'simple_sentar_cadeira', name: 'Sentar na Cadeira', category: 'simples', description: 'Senta confortavelmente com postura reta.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'sit_chair' },
  { id: 'simple_sentar_banqueta', name: 'Sentar no Bar', category: 'simples', description: 'Postura relaxada alta de banqueta de bar.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'sit_stool' },
  { id: 'simple_sentar_relax', name: 'Sentar Relaxado', category: 'simples', description: 'Senta inclinado para trás curtindo o som.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'sit_relax' },
  { id: 'simple_sentar_vip', name: 'Sentar Pose VIP', category: 'simples', description: 'Sentado com atitude e braço apoiado.', tier: 'coins', coinPrice: 140, brlPrice: 0, styleKey: 'sit_vip' },
  { id: 'simple_sentar_perna', name: 'Sentar Perna Cruzada', category: 'simples', description: 'Pose elegante de camarote.', tier: 'vip', coinPrice: 360, brlPrice: 6.9, styleKey: 'sit_crossed' },
  { id: 'simple_deitar_costas', name: 'Deitar de Costas', category: 'simples', description: 'Deita relaxado olhando para o teto e luzes.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'lie_back' },
  { id: 'simple_deitar_lado', name: 'Deitar de Lado', category: 'simples', description: 'Pose descontraída apoiada de lado.', tier: 'free', coinPrice: 0, brlPrice: 0, styleKey: 'lie_side' },
  { id: 'simple_deitar_esticado', name: 'Deitar Esticado', category: 'simples', description: 'Corpo totalmente estendido no lounge ou pista.', tier: 'coins', coinPrice: 150, brlPrice: 0, styleKey: 'lie_stretch' },
  { id: 'simple_deitar_cabeca', name: 'Deitar Mãos na Cabeça', category: 'simples', description: 'Descansando com braços atrás da nuca.', tier: 'coins', coinPrice: 180, brlPrice: 0, styleKey: 'lie_chill' },
  { id: 'simple_deitar_sereia', name: 'Deitar Sereia VIP', category: 'simples', description: 'Pose deitada charmosa para fotos e lounge.', tier: 'vip', coinPrice: 410, brlPrice: 7.9, styleKey: 'lie_mermaid' },
  { id: 'simple_deitar_drama', name: 'Deitar Drama na Pista VIP', category: 'simples', description: 'Pose teatral deitada no LED.', tier: 'vip', coinPrice: 390, brlPrice: 7.9, styleKey: 'lie_drama' },
  { id: 'simple_deitar_estrela', name: 'Deitar Estrela VIP', category: 'simples', description: 'Braços e pernas abertos aproveitando o som.', tier: 'vip', coinPrice: 430, brlPrice: 8.9, styleKey: 'lie_star' },
];

// ======================== EMOJIS (REAÇÕES NA CABEÇA) ========================
export const EMOJI_ITEMS: CatalogItem[] = [
  // Grátis (8)
  { id: 'emoji_sorriso_free', name: 'Sorriso Feliz', category: 'emoji', description: 'Mostra um sorriso acima do seu avatar.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#fbbf24', styleKey: '😄' },
  { id: 'emoji_risada_free', name: 'Gargalhada', category: 'emoji', description: 'Rindo alto na pista.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#f59e0b', styleKey: '😂' },
  { id: 'emoji_coracao_free', name: 'Coração', category: 'emoji', description: 'Manda carinho para quem você quiser.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#ef4444', styleKey: '❤️' },
  { id: 'emoji_palmas_free', name: 'Palmas', category: 'emoji', description: 'Aplaude o DJ ou os amigos.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#facc15', styleKey: '👏' },
  { id: 'emoji_fogo_free', name: 'Fogo na Pista', category: 'emoji', description: 'Quando a música está pegando fogo.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#f97316', styleKey: '🔥' },
  { id: 'emoji_joia_free', name: 'Jóia', category: 'emoji', description: 'Curtiu o som ou o visual.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#38bdf8', styleKey: '👍' },
  { id: 'emoji_piscada_free', name: 'Piscadinha', category: 'emoji', description: 'Manda um charme discreto.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#fcd34d', styleKey: '😉' },
  { id: 'emoji_musica_free', name: 'Nota Musical', category: 'emoji', description: 'Curtindo a batida.', tier: 'free', coinPrice: 0, brlPrice: 0, swatch: '#a78bfa', styleKey: '🎵' },
  // Com Moedas (14)
  { id: 'emoji_beijo_coins', name: 'Manda Beijo', category: 'emoji', description: 'Envia um beijo carinhoso para alguém.', tier: 'coins', coinPrice: 80, brlPrice: 0, swatch: '#f472b6', styleKey: '😘' },
  { id: 'emoji_oculos_coins', name: 'Estiloso', category: 'emoji', description: 'Atitude total no camarote.', tier: 'coins', coinPrice: 90, brlPrice: 0, swatch: '#60a5fa', styleKey: '😎' },
  { id: 'emoji_apaixonado_coins', name: 'Apaixonado', category: 'emoji', description: 'Olhos de coração para o crush.', tier: 'coins', coinPrice: 110, brlPrice: 0, swatch: '#fb7185', styleKey: '😍' },
  { id: 'emoji_rofl_coins', name: 'Morrendo de Rir', category: 'emoji', description: 'Risada exagerada com a galera.', tier: 'coins', coinPrice: 95, brlPrice: 0, swatch: '#fbbf24', styleKey: '🤣' },
  { id: 'emoji_festa_coins', name: 'Modo Festa', category: 'emoji', description: 'Comemoração com confete.', tier: 'coins', coinPrice: 120, brlPrice: 0, swatch: '#c084fc', styleKey: '🥳' },
  { id: 'emoji_estrela_coins', name: 'Olhos de Estrela', category: 'emoji', description: 'Impressionado com o show.', tier: 'coins', coinPrice: 115, brlPrice: 0, swatch: '#fde047', styleKey: '🤩' },
  { id: 'emoji_brinde_coins', name: 'Brinde no Bar', category: 'emoji', description: 'Saúde para a mesa e amigos.', tier: 'coins', coinPrice: 130, brlPrice: 0, swatch: '#f59e0b', styleKey: '🥂' },
  { id: 'emoji_danca_coins', name: 'Vem Dançar', category: 'emoji', description: 'Chama o pessoal para o centro da pista.', tier: 'coins', coinPrice: 125, brlPrice: 0, swatch: '#f43f5e', styleKey: '💃' },
  { id: 'emoji_diabinho_coins', name: 'Diabinho', category: 'emoji', description: 'Travessura na balada.', tier: 'coins', coinPrice: 140, brlPrice: 0, swatch: '#a855f7', styleKey: '😈' },
  { id: 'emoji_anjo_coins', name: 'Anjinho', category: 'emoji', description: 'Pose inocente depois do drama.', tier: 'coins', coinPrice: 135, brlPrice: 0, swatch: '#bae6fd', styleKey: '😇' },
  { id: 'emoji_lingua_coins', name: 'Zoando', category: 'emoji', description: 'Piscada brincalhona.', tier: 'coins', coinPrice: 85, brlPrice: 0, swatch: '#fbbf24', styleKey: '😜' },
  { id: 'emoji_choque_coins', name: 'Chocado', category: 'emoji', description: 'Reação de surpresa total.', tier: 'coins', coinPrice: 95, brlPrice: 0, swatch: '#38bdf8', styleKey: '😱' },
  { id: 'emoji_bravo_coins', name: 'Revoltado', category: 'emoji', description: 'Quando não curtiu a situação.', tier: 'coins', coinPrice: 100, brlPrice: 0, swatch: '#ef4444', styleKey: '😡' },
  { id: 'emoji_hype_coins', name: 'Mãos pro Alto', category: 'emoji', description: 'Energia máxima na pista.', tier: 'coins', coinPrice: 110, brlPrice: 0, swatch: '#34d399', styleKey: '🙌' },
  // VIP (10)
  { id: 'emoji_coroa_vip', name: 'Coroa Real VIP', category: 'emoji', description: 'Destaque dourado exclusivo de quem manda na pista.', tier: 'vip', coinPrice: 280, brlPrice: 5.9, swatch: '#e5a93c', styleKey: '👑' },
  { id: 'emoji_diamante_vip', name: 'Diamante VIP', category: 'emoji', description: 'Luxo puro brilhando acima do avatar.', tier: 'vip', coinPrice: 320, brlPrice: 6.9, swatch: '#38bdf8', styleKey: '💎' },
  { id: 'emoji_fogos_vip', name: 'Fogos VIP', category: 'emoji', description: 'Show pirotécnico de comemoração.', tier: 'vip', coinPrice: 300, brlPrice: 5.9, swatch: '#f59e0b', styleKey: '🎆' },
  { id: 'emoji_raio_vip', name: 'Raio Dourado VIP', category: 'emoji', description: 'Energia eletrizante no camarote.', tier: 'vip', coinPrice: 260, brlPrice: 4.9, swatch: '#fde047', styleKey: '⚡' },
  { id: 'emoji_trofeu_vip', name: 'Troféu VIP', category: 'emoji', description: 'Melhor look ou dança da noite.', tier: 'vip', coinPrice: 340, brlPrice: 6.9, swatch: '#eab308', styleKey: '🏆' },
  { id: 'emoji_dinheiro_vip', name: 'Chuva de Notas VIP', category: 'emoji', description: 'Estilo patrão do camarote.', tier: 'vip', coinPrice: 380, brlPrice: 7.9, swatch: '#22c55e', styleKey: '💸' },
  { id: 'emoji_beijo_vip', name: 'Marca de Beijo VIP', category: 'emoji', description: 'Beijo glamouroso em destaque.', tier: 'vip', coinPrice: 290, brlPrice: 5.9, swatch: '#e11d48', styleKey: '💋' },
  { id: 'emoji_coracao_fogo_vip', name: 'Coração em Chamas VIP', category: 'emoji', description: 'Paixão intensa na balada.', tier: 'vip', coinPrice: 310, brlPrice: 6.9, swatch: '#f97316', styleKey: '❤️‍🔥' },
  { id: 'emoji_champagne_vip', name: 'Champagne VIP', category: 'emoji', description: 'Estoura a garrafa no palco.', tier: 'vip', coinPrice: 360, brlPrice: 7.9, swatch: '#facc15', styleKey: '🍾' },
  { id: 'emoji_leao_vip', name: 'Rei da Balada VIP', category: 'emoji', description: 'Respeito máximo em todo o clube.', tier: 'vip', coinPrice: 420, brlPrice: 8.9, swatch: '#d97706', styleKey: '🦁' },
];

export const CATALOG_ITEMS: CatalogItem[] = [
  ...TOP_ITEMS,
  ...EXTRA_FREE_CLOTHES,
  ...EXTRA_PAID_CLOTHES,
  ...EXTRA_CLOTHES_V2,
  ...TATTOO_ITEMS,
  ...HAIR_ITEMS,
  ...EXTRA_HAIR_ITEMS,
  ...EXTRA_HAIR_V2,
  ...BOTTOM_ITEMS,
  ...SHOE_ITEMS,
  ...EXTRA_SHOE_ITEMS,
  ...EXTRA_SHOES_V2,
  ...ACCESSORY_ITEMS,
  ...HAT_ITEMS,
  ...GLASSES_ITEMS,
  ...NECKLACE_ITEMS,
  ...RING_ITEMS,
  ...DANCE_ITEMS,
  ...EXTRA_FREE_DANCES,
  ...EXTRA_PAID_DANCES,
  ...SIMPLE_ITEMS,
  ...SIT_LIE_ITEMS,
  ...DUO_ITEMS,
  ...EMOJI_ITEMS,
];

export const CATALOG_BY_ID: Record<string, CatalogItem> = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.id, item])
);

export const FREE_ITEM_IDS = CATALOG_ITEMS.filter((i) => i.tier === 'free').map((i) => i.id);

export const COIN_PACKS: CoinPack[] = [
  {
    id: 'pack_1000',
    name: 'Pacote Bronze',
    coins: 1000,
    brlPrice: 9.9,
    description: '1.000 moedas C$ para roupas e danças.',
  },
  {
    id: 'pack_3000',
    name: 'Pacote Ouro',
    coins: 3000,
    brlPrice: 24.9,
    description: '3.000 moedas C$ + bônus de economia.',
  },
  {
    id: 'pack_vip_pass',
    name: 'Passe VIP Camarote',
    coins: 5000,
    brlPrice: 39.9,
    grantsVip: true,
    description: 'Selo VIP permanente no nome + 5.000 moedas C$.',
  },
  {
    id: 'pack_12000',
    name: 'Pacote Magnata',
    coins: 12000,
    brlPrice: 79.9,
    grantsVip: true,
    description: 'Selo VIP permanente + 12.000 moedas C$ para montar o guarda-roupa completo.',
  },
];

export function createDefaultAvatar(seed = 0, forcedGender?: 'M' | 'F'): AvatarAppearance {
  const isF = forcedGender ? forcedGender === 'F' : seed % 2 === 1;
  return {
    gender: isF ? 'F' : 'M',
    skinColor: SKIN_TONES[(seed * 2) % SKIN_TONES.length].hex,
    faceShape: isF ? 'coracao' : 'oval',
    eyeShape: isF ? 'amendoado' : 'natural',
    eyeColor: EYE_COLORS[seed % EYE_COLORS.length].hex,
    noseShape: 'reto',
    earStyle: isF ? 'argola_ouro' : 'normal',
    mouthStyle: isF ? 'cheio' : 'natural',
    lipColor: isF ? LIP_COLORS[1].hex : LIP_COLORS[0].hex,
    browStyle: isF ? 'arqueada' : 'natural',
    beardStyle: 'nenhuma',
    hairId: isF ? 'hair_longo_free' : 'hair_fade_free',
    hairColor: HAIR_COLORS[seed % 4].hex,
    topId: isF ? 'regata_preta_free' : 'camisa_basica',
    topColor: isF ? '#171920' : '#1c1e28',
    tattooId: 'tattoo_nenhuma',
    bottomId: 'calca_preta_free',
    bottomColor: '#181a21',
    shoeId: 'tenis_basico_free',
    shoeColor: '#e8e7e2',
    accessoryId: 'acc_nenhum',
    hatId: 'bone_nenhum',
    glassesId: 'oculos_nenhum',
    necklaceId: 'colar_nenhum',
    ringId: 'anel_nenhum',
    heightScale: isF ? 0.96 : 1.0,
  };
}
