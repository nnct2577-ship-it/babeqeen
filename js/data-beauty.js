/* ==========================================================================
   BABEQEEN — Photorealistic Muse, Body Morph, Makeup, Hair & Backdrop Data
   Aligned to the 5 reference-matched studio models (assets/models/*.webp)
   ========================================================================== */

window.BABEQEEN_BEAUTY = {
  // 5 Photorealistic Reference Studio Models (600x900 aligned alpha cutouts)
  models: [
    {
      id: 'douyin',
      name: 'Douyin Porcelain Bob',
      ref: 'Ref #03 & #37',
      faceShape: 'heart',
      defaultHair: 'douyin-bob',
      src: 'assets/models/douyin.webp',
      desc: 'Delicate V-line chin, soft air-bang bob & Douyin porcelain features.'
    },
    {
      id: 'hk_glam',
      name: 'HK Glam Waves',
      ref: 'Ref #36 & #34',
      faceShape: 'diamond',
      defaultHair: 'hk-waves',
      src: 'assets/models/hk_glam.webp',
      desc: 'Sculpted cheekbones, sultry almond gaze & voluminous dark Hong Kong waves.'
    },
    {
      id: 'neo_asian',
      name: 'Classical Asian Chignon',
      ref: 'Ref #35 & #41',
      faceShape: 'oval',
      defaultHair: 'neo-chignon',
      src: 'assets/models/neo_asian.webp',
      desc: 'Serene classical oval poise with sleek low heritage chignon.'
    },
    {
      id: 'vintage',
      name: '1950s Old Hollywood',
      ref: 'Ref #40',
      faceShape: 'square',
      defaultHair: 'hollywood-waves',
      src: 'assets/models/vintage.webp',
      desc: 'Defined European cinema bone structure with side-parted retro waves.'
    },
    {
      id: 'doll',
      name: 'Porcelain Doll Long Waves',
      ref: 'Ref #01–#03',
      faceShape: 'round',
      defaultHair: 'mermaid-long',
      src: 'assets/models/doll.webp',
      desc: 'Soft romantic porcelain contour with long cascading raven waves.'
    }
  ],

  // 5 Body Shapes calibrated for zero arm-bending: default Hourglass is 1.00 native HiDPI sharp!
  bodyShapes: [
    {
      id: 'hourglass',
      name: 'Runway Hourglass',
      tag: 'Native HiDPI · Sculpted',
      desc: 'Graceful straight arms, cinched high waist, balanced hips & elongated runway legs.',
      fitNote: 'Celebrated by fitted corsets, bias-cut satin, mermaid gowns, wrap silhouettes, and high-waisted pencil or wide-leg cuts.',
      warp: { sh: 1.00, bust: 1.00, waist: 1.00, hip: 1.00, thigh: 1.00, calf: 1.00 }
    },
    {
      id: 'pear',
      name: 'Graceful Pear',
      tag: 'Slender Upper · Soft Hip',
      desc: 'Delicate sloped shoulders flowing smoothly into softly curved feminine hips.',
      fitNote: 'Harmonized by statement collars, off-shoulder & puff sleeves, A-line skirts, structured tops, and fluid dark wide-leg trousers.',
      warp: { sh: 0.96, bust: 0.97, waist: 0.99, hip: 1.07, thigh: 1.05, calf: 1.01 }
    },
    {
      id: 'inverted',
      name: 'Hanger-Shoulder Editorial',
      tag: 'Crisp Runway Poise',
      desc: 'Crisp right-angle runway shoulders tapering smoothly into sleek narrow hips.',
      fitNote: 'Balanced with V-necks, halter cuts, pleated mini skirts, tiered tulle gowns, wide-leg palazzo pants, and flared denim.',
      warp: { sh: 1.06, bust: 1.04, waist: 1.00, hip: 0.95, thigh: 0.96, calf: 0.98 }
    },
    {
      id: 'rectangle',
      name: 'Porcelain Column',
      tag: 'Ultra-Slender Linear',
      desc: 'Ethereal linear haute-couture proportions with floating minimalist poise.',
      fitNote: 'Enhanced by peplum hems, belted waists, tiered babydolls, asymmetrical draping, and contrast texture layering.',
      warp: { sh: 0.98, bust: 0.98, waist: 1.01, hip: 0.97, thigh: 0.97, calf: 0.98 }
    },
    {
      id: 'apple',
      name: 'Soft Couture Curve',
      tag: 'Luminous & Fluid',
      desc: 'Graceful collarbones with a softly fluid midsection and long slender legs.',
      fitNote: 'Flattered by empire-waist gowns, clean V-necklines, flowing tunics, structured jackets, and sleek skirts that skim smoothly.',
      warp: { sh: 1.02, bust: 1.05, waist: 1.07, hip: 1.05, thigh: 1.02, calf: 1.00 }
    }
  ],

  // 5 Face Contours (linked to Reference Muses + gentle jaw/cheekbone sculpting)
  faceShapes: [
    { id: 'heart',   modelId: 'douyin',    name: 'Douyin V-Line Heart',    desc: 'Ref #37 · Delicate tapered chin & soft cheeks',     cheekScale: 1.00, jawScale: 1.00 },
    { id: 'diamond', modelId: 'hk_glam',   name: 'HK Glam Diamond',        desc: 'Ref #36 · Sculpted cheekbones & sultry jawline',    cheekScale: 1.01, jawScale: 0.98 },
    { id: 'oval',    modelId: 'neo_asian', name: 'Classical Asian Oval',   desc: 'Ref #35 & #41 · Serene balanced porcelain oval',    cheekScale: 1.00, jawScale: 1.00 },
    { id: 'square',  modelId: 'vintage',   name: 'Old Hollywood Sculpted', desc: 'Ref #40 · Defined vintage European jaw & cheek',    cheekScale: 1.00, jawScale: 1.03 },
    { id: 'round',   modelId: 'doll',      name: 'Porcelain Doll Soft',    desc: 'Ref #01–#03 · Youthful delicate rounded contour',   cheekScale: 1.02, jawScale: 1.02 }
  ],

  beautyMarks: [
    { id: 'douyin-duo', name: 'Douyin Cheek & Chin', desc: 'Ref #37 signature delicate moles' },
    { id: 'teardrop', name: 'Under-Eye Tear Mole', desc: 'Romantic Asian beauty accent' },
    { id: 'cheek', name: 'Parisian Cheek Mole', desc: 'Classic cinema beauty mark' },
    { id: 'none', name: 'Clean Porcelain', desc: 'No beauty mark' }
  ],

  // 10 Skin Tones calibrated as photographic studio tonal filters (zero flat wash!)
  skinTones: [
    { id: 'porcelain', name: 'Porcelain Mist',  base: '#FCECE4', tint: '#FFF6F2', tintAlpha: 0.08, bright: 1.04, sat: 0.96, warm: 0.00 },
    { id: 'ivory',     name: 'Ivory Silk',      base: '#F8E3D4', tint: '#FDEEE2', tintAlpha: 0.04, bright: 1.00, sat: 1.00, warm: 0.02 },
    { id: 'petal',     name: 'Rose Alabaster',  base: '#F7DFD8', tint: '#F7C9CE', tintAlpha: 0.14, bright: 1.01, sat: 1.03, warm: -0.02 },
    { id: 'champagne', name: 'Warm Champagne',  base: '#F2D6BC', tint: '#E8BC8E', tintAlpha: 0.18, bright: 0.98, sat: 1.04, warm: 0.05 },
    { id: 'sand',      name: 'Riviera Sand',    base: '#E9C5A4', tint: '#D8A274', tintAlpha: 0.28, bright: 0.95, sat: 1.08, warm: 0.08 },
    { id: 'honey',     name: 'Golden Honey',    base: '#DDB187', tint: '#C98952', tintAlpha: 0.38, bright: 0.91, sat: 1.12, warm: 0.10 },
    { id: 'caramel',   name: 'Spiced Caramel',  base: '#C69066', tint: '#AD6B3E', tintAlpha: 0.48, bright: 0.85, sat: 1.14, warm: 0.12 },
    { id: 'bronze',    name: 'Sunkissed Bronze',base: '#AC734D', tint: '#8F512D', tintAlpha: 0.56, bright: 0.79, sat: 1.14, warm: 0.12 },
    { id: 'mahogany',  name: 'Velvet Mahogany', base: '#8B553A', tint: '#6E3820', tintAlpha: 0.66, bright: 0.72, sat: 1.12, warm: 0.10 },
    { id: 'espresso',  name: 'Deep Espresso',   base: '#623927', tint: '#4E2616', tintAlpha: 0.74, bright: 0.64, sat: 1.08, warm: 0.08 }
  ],

  eyebrows: [
    { id: 'natural-arch', name: 'Parisian Soft Arch', desc: 'Effortless natural lift', arch: 1.8, thick: 2.2, tilt: 0.6 },
    { id: 'straight-k',   name: 'Seoul Straight',     desc: 'Youthful soft horizontal line', arch: 0.4, thick: 2.5, tilt: 0.0 },
    { id: 'high-glam',    name: 'Hong Kong Sculpted', desc: 'Defined editorial peak', arch: 3.2, thick: 2.3, tilt: 1.3 },
    { id: 'feathered',    name: 'Feathered Runway',   desc: 'Brushed-up airy texture', arch: 2.0, thick: 2.8, tilt: 0.8 },
    { id: 'vintage-slim', name: '1950s Old Hollywood',desc: 'Fine curved cinema elegance', arch: 2.9, thick: 1.4, tilt: 1.0 },
    { id: 'willow-asian', name: 'Classical Willow',   desc: 'Delicate tapered Neo-Asian arc', arch: 2.2, thick: 1.5, tilt: 0.5 },
    { id: 'bold-frame',   name: 'Editorial Bold',     desc: 'Structured high-fashion brow', arch: 1.6, thick: 3.2, tilt: 0.4 },
    { id: 'soft-curved',  name: 'Coquette Curve',     desc: 'Sweet rounded softness', arch: 1.5, thick: 2.0, tilt: -0.3 }
  ],

  browColors: [
    { id: 'espresso',   name: 'Espresso',      hex: '#2B201B' },
    { id: 'soft-black', name: 'Ink Black',     hex: '#191717' },
    { id: 'ash-brown',  name: 'Ash Brown',     hex: '#54463D' },
    { id: 'chestnut',   name: 'Warm Chestnut', hex: '#6B4431' },
    { id: 'taupe',      name: 'Taupe Mist',    hex: '#7D6A5A' },
    { id: 'caramel',    name: 'Honey Blonde',  hex: '#9A7856' },
    { id: 'auburn',     name: 'Copper Auburn', hex: '#8A422B' },
    { id: 'silver',     name: 'Platinum Ash',  hex: '#8F8B8A' }
  ],

  eyeShapes: [
    { id: 'almond',          name: 'Classic Almond',     desc: 'Balanced timeless gaze', wing: 2.5, aegyo: 0.25, lift: 0.5 },
    { id: 'douyin-doll',     name: 'Douyin Doe',         desc: 'Large luminous romantic eye', wing: 1.8, aegyo: 0.65, lift: 0.2 },
    { id: 'feline',          name: 'Foxy Siren',         desc: 'Elongated upturned outer corner', wing: 5.5, aegyo: 0.20, lift: 2.2 },
    { id: 'phoenix',         name: 'Classical Phoenix',  desc: 'Refined Neo-Asian swept contour', wing: 4.5, aegyo: 0.30, lift: 1.8 },
    { id: 'vintage-heavy',   name: 'Cinema Sultry',      desc: 'Old Hollywood languid lid', wing: 3.8, aegyo: 0.15, lift: 0.8 },
    { id: 'round-sweet',     name: 'Coquette Sweet',     desc: 'Bright wide innocent sparkle', wing: 1.2, aegyo: 0.55, lift: -0.2 },
    { id: 'editorial-sleek', name: 'Milan Editorial',    desc: 'Poised sleek runway gaze', wing: 4.0, aegyo: 0.10, lift: 1.4 },
    { id: 'hooded-chic',     name: 'Parisian Soft Lid',  desc: 'Chic understated elegance', wing: 2.2, aegyo: 0.20, lift: 0.4 }
  ],

  eyeColors: [
    { id: 'obsidian',    name: 'Obsidian Ink',   outer: '#181414', inner: '#3E302C' },
    { id: 'espresso',    name: 'Velvet Espresso',outer: '#2E1B12', inner: '#764B32' },
    { id: 'chestnut',    name: 'Warm Hazel',     outer: '#5B3B22', inner: '#C4904F' },
    { id: 'amber',       name: 'Honey Amber',    outer: '#7C4F1E', inner: '#E5A946' },
    { id: 'olive',       name: 'Moss Olive',     outer: '#3B4A2E', inner: '#92A868' },
    { id: 'emerald',     name: 'Emerald Jewel',  outer: '#1A4E3E', inner: '#4DB58E' },
    { id: 'sapphire',    name: 'Parisian Blue',  outer: '#1E4072', inner: '#6DA4E0' },
    { id: 'ice-grey',    name: 'Mist Grey',      outer: '#4A5563', inner: '#B2C0D0' },
    { id: 'violet-mist', name: 'Amethyst Haze',  outer: '#4B3A66', inner: '#A48AC9' },
    { id: 'rose-quartz', name: 'Rose Quartz',    outer: '#6E3E4B', inner: '#D08F9E' }
  ],

  eyeshadows: [
    { id: 'none',         name: 'Bare Skin',        color: 'transparent', shimmer: false },
    { id: 'rose-petal',   name: 'Douyin Rose Petal',color: '#D47B84',     shimmer: true },
    { id: 'champagne',    name: 'Champagne Glow',   color: '#D4AA74',     shimmer: true },
    { id: 'taupe-sculpt', name: 'Parisian Taupe',   color: '#8E7161',     shimmer: false },
    { id: 'peach-milk',   name: 'Seoul Apricot',    color: '#DF9476',     shimmer: true },
    { id: 'smoky-hk',     name: 'HK Charcoal Smoke',color: '#463D42',     shimmer: false },
    { id: 'plum-velvet',  name: 'Velvet Plum',      color: '#73445A',     shimmer: true },
    { id: 'terracotta',   name: 'Riviera Bronze',   color: '#B06A46',     shimmer: true }
  ],

  eyelashes: [
    { id: 'natural',       name: 'Natural Wispy',        desc: 'Feathered everyday definition' },
    { id: 'douyin-spikes', name: 'Douyin Manga Spikes',  desc: 'Clustered fairy upper & lower wisps' },
    { id: 'winged-liner',  name: 'Parisian Winged',      desc: 'Crisp cat-eye flick & lifted corners' },
    { id: 'hollywood-vol', name: 'Old Hollywood Volume', desc: 'Plush cinema fan lashes' },
    { id: 'cat-siren',     name: 'Siren Outer Flare',    desc: 'Elongated smoked outer lash lift' },
    { id: 'doll-lower',    name: 'Porcelain Doll Lower', desc: 'Delicate upper curve + defined bottom lashes' },
    { id: 'soft-flutter',  name: 'Coquette Flutter',     desc: 'Airy romantic mid-lid curl' },
    { id: 'couture-drama', name: 'Runway Couture',       desc: 'High-impact editorial lash architecture' }
  ],

  lipShapes: [
    { id: 'classic',        name: 'Classic Cupid',     desc: 'Defined graceful bow',      wScale: 1.00, hScale: 1.00, bow: 1.0 },
    { id: 'plush',          name: 'Plush Full',        desc: 'Sculpted voluminous contour',wScale: 1.07, hScale: 1.24, bow: 1.1 },
    { id: 'rosebud',        name: 'Porcelain Rosebud', desc: 'Delicate petite Asian cut', wScale: 0.88, hScale: 1.06, bow: 1.25 },
    { id: 'heart-pout',     name: 'Douyin Heart Pout', desc: 'Lifted corners & fuller center', wScale: 0.96, hScale: 1.15, bow: 1.35 },
    { id: 'editorial-wide', name: 'Parisian Chic',     desc: 'Poised balanced smile',     wScale: 1.10, hScale: 0.95, bow: 0.85 },
    { id: 'soft-natural',   name: 'Soft Natural',      desc: 'Effortless understated lip',wScale: 0.98, hScale: 0.90, bow: 0.7 }
  ],

  lipFinishes: [
    { id: 'satin',    name: 'Couture Satin', desc: 'Luminous silk sheen' },
    { id: 'matte',    name: 'Velvet Matte',  desc: 'Soft-focus Parisian matte' },
    { id: 'gloss',    name: 'Glass Gloss',   desc: 'Mirror-shine plumping gloss' },
    { id: 'gradient', name: 'Douyin Ombre',  desc: 'Blurred rose-bitten center tint' },
    { id: 'sheer',    name: 'Sheer Balm',    desc: 'Delicate translucent tint' }
  ],

  lipColors: [
    { id: 'rose-tea',       name: 'Rose Milk Tea',    hex: '#C46C72' },
    { id: 'petal-pink',     name: 'Petal Blossom',    hex: '#DB7F90' },
    { id: 'peach-nectar',   name: 'Seoul Apricot',    hex: '#D77A66' },
    { id: 'dried-fig',      name: 'Dried Fig',        hex: '#AD5A60' },
    { id: 'velvet-crimson', name: 'Rouge Dior',       hex: '#A31F2C' },
    { id: 'cinema-ruby',    name: 'Hollywood Ruby',   hex: '#8C1626' },
    { id: 'burgundy-wine',  name: 'Bordeaux Wine',    hex: '#661B2B' },
    { id: 'cinnamon-nude',  name: 'Cashmere Nude',    hex: '#B57B6A' },
    { id: 'caramel-chai',   name: 'Spiced Chai',      hex: '#A4624E' },
    { id: 'cherry-glaze',   name: 'Cherry Glaze',     hex: '#C22D45' },
    { id: 'berry-jam',      name: 'Mulberry Jam',     hex: '#882E4A' },
    { id: 'coral-silk',     name: 'Riviera Coral',    hex: '#D6584D' },
    { id: 'mauve-mist',     name: 'Dusty Mauve',      hex: '#9F6474' },
    { id: 'terracotta-red', name: 'Brick Terracotta', hex: '#A44032' },
    { id: 'soft-bare',      name: 'Bare Ballet',      hex: '#D49A90' },
    { id: 'dark-plum',      name: 'Noir Plum',        hex: '#541D2D' }
  ],

  blushColors: [
    { id: 'none',     name: 'None',          hex: 'transparent' },
    { id: 'petal',    name: 'Soft Petal',    hex: '#E58D98' },
    { id: 'peach',    name: 'Apricot Glow',  hex: '#EA9E80' },
    { id: 'rosewood', name: 'Rosewood',      hex: '#C66D77' },
    { id: 'berry',    name: 'Winter Berry',  hex: '#B2556E' },
    { id: 'sunlit',   name: 'Riviera Bronze',hex: '#C47F5E' }
  ],

  hairColors: [
    { id: 'espresso',         name: 'Natural Espresso', base: '#2D211C', tint: null,      alpha: 0.00 },
    { id: 'ink-black',        name: 'Silk Noir',        base: '#161414', tint: '#121012', alpha: 0.45 },
    { id: 'chestnut',         name: 'Parisian Chestnut',base: '#5A3826', tint: '#8C4E2E', alpha: 0.48 },
    { id: 'mocha-ash',        name: 'Seoul Ash Brown',  base: '#5E5148', tint: '#7A6C62', alpha: 0.42 },
    { id: 'honey-caramel',    name: 'Honey Caramel',    base: '#9A6D44', tint: '#C98F54', alpha: 0.56 },
    { id: 'champagne-blonde', name: 'Champagne Blonde', base: '#D1B58C', tint: '#E6CB9A', alpha: 0.65 },
    { id: 'copper-auburn',    name: 'Venetian Copper',  base: '#9C462A', tint: '#C4522E', alpha: 0.58 },
    { id: 'burgundy-silk',    name: 'Bordeaux Velvet',  base: '#5E1E2B', tint: '#8A2238', alpha: 0.56 },
    { id: 'rose-quartz',      name: 'Sakura Rose',      base: '#CFA0A8', tint: '#E2A2B0', alpha: 0.58 },
    { id: 'midnight-blue',    name: 'Midnight Indigo',  base: '#1E2A44', tint: '#243C72', alpha: 0.55 },
    { id: 'silver-mist',      name: 'Editorial Silver', base: '#9FA4AE', tint: '#C8CEDB', alpha: 0.62 }
  ],

  // Photographic hairstyles mapped to our 5 reference studio hair bases + delicate couture hairpieces!
  hairstyles: [
    { id: 'douyin-bob',       modelId: 'douyin',    ornament: 'none',         name: 'Douyin Air-Bang Bob',       era: 'Seoul / Douyin',   salon: 'Chahong Ardor',      desc: 'Feathered collarbone bob with airy cheek-framing wisps' },
    { id: 'hk-waves',         modelId: 'hk_glam',   ornament: 'none',         name: 'Hong Kong Voluminous Waves',era: 'Modern Glam',      salon: 'Editorial HK',       desc: 'Lush cascading dark waves with sculpted root lift' },
    { id: 'hollywood-waves',  modelId: 'vintage',   ornament: 'none',         name: '1950s Old Hollywood Waves', era: 'Classic European', salon: 'Alexandre de Paris', desc: 'Deep side-parted cinema waves with satin gloss' },
    { id: 'neo-chignon',      modelId: 'neo_asian', ornament: 'floral-pin',   name: 'Neo-Asian Floral Chignon',  era: 'Classic Asian',    salon: 'Heritage Atelier',   desc: 'Sleek low twisted bun accented with delicate blossom pins' },
    { id: 'mermaid-long',     modelId: 'doll',      ornament: 'none',         name: 'Porcelain Doll Long Waves', era: 'Romantic / Gala',  salon: 'Bridal Couture',     desc: 'Long cascading raven S-waves framing a porcelain contour' },
    { id: 'half-up-ribbon',   modelId: 'doll',      ornament: 'satin-bow',    name: 'Coquette Silk Bow Waves',   era: 'Coquette',         salon: 'SHIMA Tokyo',        desc: 'Soft long waves crowned with a trailing ivory silk ribbon bow' },
    { id: 'ballet-bun',       modelId: 'neo_asian', ornament: 'pearl-crown',  name: 'Gala Pearl-Pinned Chignon', era: 'Couture / Gala',   salon: 'Guido Palau',        desc: 'Regal sculpted updo adorned with Akoya pearl pins' },
    { id: 'french-twist',     modelId: 'neo_asian', ornament: 'gold-comb',    name: 'La Dolce Vita Updo',        era: 'Classic European', salon: 'Parisian Salon',     desc: 'Sculpted romantic chignon accented with a gilded botanical comb' },
    { id: 'paris-beret',      modelId: 'douyin',    ornament: 'noir-beret',   name: 'Parisian Beret Bob',        era: 'Rive Gauche',      salon: 'Rive Gauche',        desc: 'Effortless bob topped with a tilted noir wool Parisian beret' },
    { id: 'riviera-headband', modelId: 'vintage',   ornament: 'ivory-band',   name: 'Riviera Satin Headband',    era: 'Old Money',        salon: 'Rome Cinecitta',     desc: 'Vintage bouncy waves paired with an ivory padded satin headband' },
    { id: 'noir-bow-glam',    modelId: 'hk_glam',   ornament: 'noir-bow',     name: 'Velvet Bow Glam Waves',     era: 'Party / Gala',     salon: 'Backstage Milan',    desc: 'Voluminous waves finished with a sculpted black velvet clip' },
    { id: 'jade-hairpin',     modelId: 'neo_asian', ornament: 'jade-pin',     name: 'Celadon Jade Hairpin Bun',  era: 'Neo-Asian',        salon: 'Shanghai Studio',    desc: 'Classical sleek bun pierced with an heirloom celadon jade hairpin' }
  ],

  backdrops: [
    { id: 'atelier',     name: 'Alabaster Atelier', swatch: '#F5EFE6', bg: 'linear-gradient(180deg, #FBF8F3 0%, #EFE8DC 68%, #E4DACB 100%)', c1: '#FBF8F3', c2: '#EFE8DC', c3: '#E4DACB', dark: false },
    { id: 'haussmann',   name: 'Parisian Salon',    swatch: '#EAE4DC', bg: 'linear-gradient(180deg, #F3EFEA 0%, #E5DFD6 70%, #D8CFC2 100%)', c1: '#F3EFEA', c2: '#E5DFD6', c3: '#D8CFC2', dark: false },
    { id: 'porcelain',   name: 'Porcelain Mist',    swatch: '#E7EEF2', bg: 'linear-gradient(180deg, #F4F8FA 0%, #E3ECF1 68%, #D4E0E7 100%)', c1: '#F4F8FA', c2: '#E3ECF1', c3: '#D4E0E7', dark: false },
    { id: 'rose-studio', name: 'Blush Gallery',     swatch: '#F3E6E8', bg: 'linear-gradient(180deg, #FCF6F7 0%, #F2E4E6 70%, #E6D3D6 100%)', c1: '#FCF6F7', c2: '#F2E4E6', c3: '#E6D3D6', dark: false },
    { id: 'kyoto',       name: 'Kyoto Courtyard',   swatch: '#E9ECE4', bg: 'linear-gradient(180deg, #F5F7F1 0%, #E5EAD9 70%, #D5DDC7 100%)', c1: '#F5F7F1', c2: '#E5EAD9', c3: '#D5DDC7', dark: false },
    { id: 'gala-noir',   name: 'Moonlight Gala',    swatch: '#28242C', bg: 'linear-gradient(180deg, #2B2730 0%, #1E1B22 68%, #141217 100%)', c1: '#2B2730', c2: '#1E1B22', c3: '#141217', dark: true }
  ]
};
