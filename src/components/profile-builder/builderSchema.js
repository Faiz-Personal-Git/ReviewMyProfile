// Shared schema, 7 templates, 29 palettes + custom colors, 18 fonts, 9 CTA positions,
// Light/Dark mode, actions, and strictly existing Blinq Creator sections.

export const BUILDER_TEMPLATES = [
  { id: "classic", name: "Classic", description: "Banner, centered portrait & stacked links" },
  { id: "business-card", name: "Business Card", description: "Elevated split card header" },
  { id: "minimal", name: "Minimal Card", description: "Centered tinted editorial card" },
  { id: "icon-grid", name: "Icon Grid Card", description: "Bold app-icon tile grid" },
  { id: "blinq-pro", name: "Blinq Pro", description: "Dark cover card with split glass identity" },
  { id: "blinq-classic", name: "Blinq Classic", description: "Full backdrop glow with frosted cards" },
  { id: "curtain-call", name: "Curtain Call", description: "Animated stage curtain reveal" },
  { id: "bento-grid", name: "Bento Studio", description: "Modern rounded bento identity & stat tiles" },
  { id: "glass-luxe", name: "Glass Luxe", description: "Aurora mesh backdrop with frosted glass cards" },
  { id: "editorial", name: "Editorial Serif", description: "Magazine-cover portrait with bold hairline layout" },
  { id: "spotlight", name: "Spotlight", description: "Glowing halo portrait with oversized hero title" },
  { id: "gradient-wave", name: "Gradient Wave", description: "Rich sweeping wave hero into floating cards" },
  { id: "obsidian-gold", name: "Obsidian Gold", description: "Matte black & brushed champagne-gold VIP look" },
  { id: "neo-brutal", name: "Neo Pop", description: "Bold ink borders & hard offset creator shadows" },
  { id: "paper-luxe", name: "Paper & Ink", description: "Double-framed ivory stationery luxury feel" },
  { id: "cyber-glow", name: "Cyber Neon", description: "Glowing grid studio with dual neon edge halos" },
  { id: "arch-gallery", name: "Arch Gallery", description: "Tall arched portrait portal on soft tonal canvas" },
  { id: "split-banner", name: "Split Studio", description: "Angled color banner with sharp square portrait" },
  { id: "cinema-iris", name: "Cinema Iris", description: "Animated spotlight iris reveal from center" },
  { id: "silk-shimmer", name: "Silk Shimmer", description: "Animated metallic sheen sweeping across hero" },
  { id: "origami-fold", name: "Origami Fold", description: "3D unfolding hero & cascading card entrance" },
  { id: "polaroid-float", name: "Polaroid Studio", description: "Floating instant-photo frame with warm vibe" },
  { id: "ticket", name: "Ticket", description: "Notched cinema-ticket rows on rich solid canvas" },
  { id: "mesh-poster", name: "Mesh Poster", description: "Full-bleed photo with woven halftone mesh overlay" },
  { id: "stitched-card", name: "Stitched Card", description: "Dark photo hero with dashed stitched wireframe cards" },
  { id: "hairline-mono", name: "Hairline Mono", description: "Crisp flat wireframe outlines with zero shadow" },
  { id: "petal-pill", name: "Petal Pill", description: "Soft pastel botanical canvas with full-pill rows" },
  { id: "aqua-glass", name: "Aqua Glass", description: "Glossy 3D frosted pillowed glass cards & buttons" },
  { id: "double-frame", name: "Double Frame", description: "Matte dark canvas with double inset white borders" },
  { id: "bronze-luxe", name: "Bronze Luxe", description: "Dark bronze frame with champagne-gold CTA bars" },
  { id: "scallop-offset", name: "Scallop Offset", description: "Scalloped curtain banner with hard-offset pills" },
  { id: "aurora-drift", name: "Aurora Drift", description: "Live drifting ambient gradient backdrop & frosted cards" },
  { id: "magnetic-lift", name: "Magnetic Lift", description: "Tactile 3D spring hover & press lift on every card" },
  { id: "gradient-shimmer", name: "Gradient Shimmer", description: "Animated metallic light sweep across hero & buttons" },
];

export const HEADER_STYLES = [
  { id: "curtain", name: "Curtain Call", hint: "Scalloped edge" },
  { id: "wave", name: "Smooth Wave", hint: "Curved wave" },
  { id: "double-wave", name: "Double Wave", hint: "Layered crest" },
  { id: "rounded", name: "Soft Arch", hint: "Rounded dip" },
  { id: "dome", name: "Upward Dome", hint: "Rising curve" },
  { id: "diagonal-left", name: "Diagonal Left", hint: "Modern slant" },
  { id: "diagonal-right", name: "Diagonal Right", hint: "Reverse slant" },
  { id: "chevron", name: "Chevron V-Cut", hint: "Centered peak" },
  { id: "zigzag", name: "Zig-Zag", hint: "Geometric edge" },
  { id: "cloud", name: "Cloud Puff", hint: "Soft bubbly" },
  { id: "mountain", name: "Mountain Peaks", hint: "Editorial ridge" },
  { id: "notch", name: "Notch Dip", hint: "Card-slot cut" },
  { id: "fade", name: "Soft Fade", hint: "Gradient blend" },
  { id: "flat", name: "Clean Straight", hint: "Sharp edge" },
];

export const FONT_PAIRINGS = [
  { id: "inter", name: "Inter", subtitle: "modern neutral", heading: "'Inter', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif" },
  { id: "poppins", name: "Poppins + Inter", subtitle: "friendly bold", heading: "'Poppins', 'Inter', sans-serif", body: "'Inter', sans-serif" },
  { id: "playfair", name: "Playfair + Inter", subtitle: "editorial serif", heading: "'Playfair Display', Georgia, serif", body: "'Inter', sans-serif" },
  { id: "space-grotesk", name: "Space Grotesk + Inter", subtitle: "tech geometric", heading: "'Space Grotesk', 'Inter', sans-serif", body: "'Inter', sans-serif" },
  { id: "dm-sans", name: "DM Sans + Inter", subtitle: "minimal sleek", heading: "'DM Sans', 'Inter', sans-serif", body: "'Inter', sans-serif" },
  { id: "cormorant", name: "Cormorant + Montserrat", subtitle: "luxury fashion", heading: "'Cormorant Garamond', Georgia, serif", body: "'Montserrat', sans-serif" },
  { id: "outfit", name: "Outfit + Work Sans", subtitle: "creator studio", heading: "'Outfit', 'Work Sans', sans-serif", body: "'Work Sans', sans-serif" },
  { id: "fredoka", name: "Fredoka + Nunito", subtitle: "playful rounded", heading: "'Fredoka', 'Nunito', sans-serif", body: "'Nunito', sans-serif" },
  { id: "jakarta", name: "Plus Jakarta Sans", subtitle: "clean signature", heading: "'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { id: "archivo", name: "Archivo + Inter", subtitle: "sharp studio", heading: "'Archivo', 'Inter', sans-serif", body: "'Inter', sans-serif" },
  { id: "bebas", name: "Bebas Neue + Inter", subtitle: "bold headline", heading: "'Bebas Neue', Impact, sans-serif", body: "'Inter', sans-serif" },
  { id: "cinzel", name: "Cinzel + Josefin", subtitle: "classic prestige", heading: "'Cinzel', Georgia, serif", body: "'Josefin Sans', sans-serif" },
  { id: "oswald", name: "Oswald + Inter", subtitle: "condensed impact", heading: "'Oswald', sans-serif", body: "'Inter', sans-serif" },
  { id: "ibm-mono", name: "IBM Plex Mono", subtitle: "developer mono", heading: "'IBM Plex Mono', monospace", body: "'IBM Plex Mono', monospace" },
  { id: "manrope", name: "Manrope + Inter", subtitle: "modern crisp", heading: "'Manrope', 'Inter', sans-serif", body: "'Inter', sans-serif" },
  { id: "newsreader", name: "Newsreader + Inter", subtitle: "literary serif", heading: "'Newsreader', Georgia, serif", body: "'Inter', sans-serif" },
  { id: "fraunces", name: "Fraunces + Inter", subtitle: "warm expressive", heading: "'Fraunces', Georgia, serif", body: "'Inter', sans-serif" },
  { id: "bricolage", name: "Bricolage Grotesque", subtitle: "creative funky", heading: "'Bricolage Grotesque', 'Inter', sans-serif", body: "'Inter', sans-serif" },
];

export function getFontPairing(id) {
  return FONT_PAIRINGS.find((f) => f.id === id) || FONT_PAIRINGS[8];
}

export const CORNER_STYLES = [
  { id: "sharp", label: "Sharp", card: "4px", btn: "4px" },
  { id: "subtle", label: "Subtle", card: "10px", btn: "8px" },
  { id: "rounded", label: "Rounded", card: "16px", btn: "12px" },
  { id: "soft", label: "Soft", card: "22px", btn: "16px" },
  { id: "pill", label: "Pill", card: "24px", btn: "999px" },
];

export function getCornerStyle(id) {
  return CORNER_STYLES.find((c) => c.id === id) || CORNER_STYLES[2];
}

export const CTA_POSITIONS = [
  { id: "stacked", label: "Stacked" },
  { id: "side-by-side", label: "Side by side" },
  { id: "center", label: "Center" },
  { id: "bottom-tab", label: "Bottom Tab Bar" },
  { id: "dock", label: "Floating Dock" },
  { id: "top-right", label: "Top Right" },
  { id: "top-left", label: "Top Left" },
  { id: "float-right", label: "Float Right" },
  { id: "float-left", label: "Float Left" },
  { id: "bottom-fab", label: "Bottom FAB" },
];

export const MAIN_LINKS_LAYOUTS = [
  { id: "rows", label: "Rows" },
  { id: "cards", label: "Cards" },
  { id: "compact", label: "Compact" },
];

export const SOCIAL_LAYOUTS = [
  { id: "circles", label: "Circles" },
  { id: "tiles", label: "Tiles" },
  { id: "grid", label: "Icon grid" },
];

export const SOCIAL_ICON_STYLES = [
  { id: "brand", label: "Brand Colors" },
  { id: "mono", label: "Monochrome" },
  { id: "glass", label: "Soft Glass" },
  { id: "gold", label: "Gold Luxury" },
];

export const AVATAR_SHAPES = [
  { id: "circle", label: "Circle" },
  { id: "squircle", label: "Squircle" },
  { id: "square", label: "Square" },
  { id: "arch", label: "Arch" },
  { id: "hex", label: "Hex" },
  { id: "octagon", label: "Octagon" },
  { id: "diamond", label: "Diamond" },
  { id: "pill-tall", label: "Portrait" },
  { id: "blob", label: "Organic" },
  { id: "notch-card", label: "Bevel" },
];

export const AVATAR_RINGS = [
  { id: "solid", label: "Solid" },
  { id: "gradient", label: "Gradient" },
  { id: "story", label: "Story" },
  { id: "gold", label: "Gold" },
  { id: "silver", label: "Platinum" },
  { id: "double", label: "Double" },
  { id: "dashed", label: "Dashed" },
  { id: "neon", label: "Neon" },
  { id: "pulse", label: "Pulse" },
  { id: "none", label: "None" },
];

export const COVER_PATTERNS = [
  { id: "none", label: "Clean" },
  { id: "dots", label: "Dots" },
  { id: "grid", label: "Grid" },
  { id: "diagonal", label: "Lines" },
  { id: "grain", label: "Grain" },
];

export const COVER_HEIGHTS = [
  { id: "compact", label: "Compact" },
  { id: "balanced", label: "Balanced" },
  { id: "hero", label: "Tall Hero" },
];

export const CARD_SURFACES = [
  { id: "default", label: "Template" },
  { id: "flat", label: "Flat" },
  { id: "shadow", label: "Shadow" },
  { id: "glass", label: "Glass" },
  { id: "outline", label: "Outline" },
  { id: "offset", label: "Offset" },
];

export const BUTTON_STYLES = [
  { id: "filled", label: "Filled" },
  { id: "tint", label: "Soft Tint" },
  { id: "outline", label: "Outline" },
];

export const WALLPAPER_MODES = [
  { id: "none", label: "Clean" },
  { id: "mesh", label: "Mesh Glow" },
  { id: "blur-cover", label: "Blur Cover" },
  { id: "grain", label: "Grain" },
  { id: "grid-glow", label: "Grid Glow" },
];

export const PAGE_LAYOUT_MODES = [
  { id: "stack", label: "Vertical Stack" },
  { id: "bento-2col", label: "Bento 2-Col" },
];

export const VIBE_PRESETS = [
  {
    id: "pearl-champagne",
    name: "Pearl & Champagne",
    hint: "Ivory · Soft gold serif",
    swatch: ["#f8f5ef", "#c9a86a"],
    patch: {
      template: "paper-luxe",
      paletteId: "champagne-silk",
      mode: "light",
      fontPairing: "cormorant",
      headerStyle: "fade",
      corners: "soft",
      avatarShape: "circle",
      avatarRing: "gold",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "none",
      layoutMode: "stack",
    },
  },
  {
    id: "blush-atelier",
    name: "Blush Atelier",
    hint: "Rose milk · Graceful",
    swatch: ["#fdf4f6", "#881337"],
    patch: {
      template: "classic",
      paletteId: "rose-night",
      mode: "light",
      fontPairing: "playfair",
      headerStyle: "wave",
      corners: "soft",
      avatarShape: "circle",
      avatarRing: "double",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "mesh",
      layoutMode: "stack",
    },
  },
  {
    id: "sage-linen",
    name: "Sage Linen",
    hint: "Botanical · Calm luxury",
    swatch: ["#f2f8f5", "#0f5c4a"],
    patch: {
      template: "minimal",
      paletteId: "sage-grove",
      mode: "light",
      fontPairing: "newsreader",
      headerStyle: "rounded",
      corners: "soft",
      avatarShape: "arch",
      avatarRing: "solid",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "none",
      layoutMode: "stack",
    },
  },
  {
    id: "cloud-porcelain",
    name: "Cloud Porcelain",
    hint: "Apple-clean · Airy",
    swatch: ["#f7f7f8", "#18181b"],
    patch: {
      template: "minimal",
      paletteId: "porcelain-ink",
      mode: "light",
      fontPairing: "inter",
      headerStyle: "fade",
      corners: "soft",
      avatarShape: "squircle",
      avatarRing: "none",
      coverPattern: "none",
      coverHeight: "compact",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "none",
      layoutMode: "stack",
    },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    hint: "Warm honey · Espresso",
    swatch: ["#f9f5ee", "#d4af37"],
    patch: {
      template: "magnetic-lift",
      paletteId: "espresso",
      mode: "light",
      fontPairing: "jakarta",
      headerStyle: "double-wave",
      corners: "soft",
      avatarShape: "circle",
      avatarRing: "gold",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "mesh",
      layoutMode: "stack",
    },
  },
  {
    id: "lavender-mist",
    name: "Lavender Mist",
    hint: "Soft lilac · Dreamy",
    swatch: ["#f6f4ff", "#3b2fa8"],
    patch: {
      template: "petal-pill",
      paletteId: "royal-plum",
      mode: "light",
      fontPairing: "dm-sans",
      headerStyle: "wave",
      corners: "pill",
      avatarShape: "circle",
      avatarRing: "double",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "glass",
      buttonStyle: "filled",
      wallpaperMode: "mesh",
      layoutMode: "stack",
    },
  },
  {
    id: "coastal-mist",
    name: "Coastal Mist",
    hint: "Sky frost · Serene",
    swatch: ["#f2f6fa", "#3b5f82"],
    patch: {
      template: "business-card",
      paletteId: "wedgwood",
      mode: "light",
      fontPairing: "manrope",
      headerStyle: "rounded",
      corners: "soft",
      avatarShape: "squircle",
      avatarRing: "silver",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "shadow",
      buttonStyle: "filled",
      wallpaperMode: "none",
      layoutMode: "stack",
    },
  },
  {
    id: "velvet-noir",
    name: "Velvet Noir",
    hint: "Matte black · Pure gold",
    swatch: ["#111110", "#d4af37"],
    patch: {
      template: "obsidian-gold",
      paletteId: "obsidian-gold",
      mode: "dark",
      fontPairing: "cormorant",
      headerStyle: "fade",
      corners: "rounded",
      avatarShape: "circle",
      avatarRing: "gold",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "glass",
      buttonStyle: "filled",
      wallpaperMode: "none",
      layoutMode: "stack",
    },
  },
  {
    id: "midnight-sapphire",
    name: "Midnight Sapphire",
    hint: "Deep navy · Champagne",
    swatch: ["#0b192c", "#d4a853"],
    patch: {
      template: "aurora-drift",
      paletteId: "midnight-navy",
      mode: "dark",
      fontPairing: "jakarta",
      headerStyle: "fade",
      corners: "soft",
      avatarShape: "circle",
      avatarRing: "silver",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "glass",
      buttonStyle: "filled",
      wallpaperMode: "mesh",
      layoutMode: "stack",
    },
  },
  {
    id: "rosewood-dusk",
    name: "Rosewood Dusk",
    hint: "Muted wine · Soft blush",
    swatch: ["#2d1022", "#e8b4c4"],
    patch: {
      template: "gradient-shimmer",
      paletteId: "imperial-velvet",
      mode: "dark",
      fontPairing: "playfair",
      headerStyle: "double-wave",
      corners: "soft",
      avatarShape: "circle",
      avatarRing: "gold",
      coverPattern: "none",
      coverHeight: "balanced",
      cardSurface: "glass",
      buttonStyle: "filled",
      wallpaperMode: "mesh",
      layoutMode: "stack",
    },
  },
];

export const PALETTE_GROUPS = [
  { id: "luxury", label: "Luxury & editorial" },
  { id: "cool", label: "Cool tones" },
  { id: "warm", label: "Warm tones" },
  { id: "neutral", label: "Neutrals & dark" },
  { id: "signature", label: "Signature" },
];

// Full 49 curated rich palettes (includes Luxury & Editorial + Signature tones)
export const COLOR_PALETTES = [
  // Luxury & editorial (10)
  { id: "obsidian-gold", group: "luxury", name: "Obsidian Gold", primary: "#111110", accent: "#d4af37", tint: "#f5ebd0", bg: "#faf8f3", darkBg: "#0b0b0a", legacyHex: "#252b29" },
  { id: "champagne-silk", group: "luxury", name: "Champagne Silk", primary: "#5c4a2e", accent: "#d6b87c", tint: "#f4ead5", bg: "#fbf8f1", darkBg: "#17130d", legacyHex: "#252b29" },
  { id: "emerald-vault", group: "luxury", name: "Emerald Vault", primary: "#073b32", accent: "#c5a55d", tint: "#dceee8", bg: "#f2f8f5", darkBg: "#061613", legacyHex: "#32765a" },
  { id: "midnight-navy", group: "luxury", name: "Midnight Navy", primary: "#0b192c", accent: "#d4a853", tint: "#e3eaf3", bg: "#f3f6fa", darkBg: "#060e1a", legacyHex: "#425f93" },
  { id: "burgundy-reserve", group: "luxury", name: "Burgundy Reserve", primary: "#4a0e17", accent: "#d89b82", tint: "#f5e3e5", bg: "#fbf4f5", darkBg: "#1a070b", legacyHex: "#a3423b" },
  { id: "imperial-velvet", group: "luxury", name: "Imperial Velvet", primary: "#2d1022", accent: "#c08497", tint: "#f2e4ec", bg: "#faf4f7", darkBg: "#160911", legacyHex: "#252b29" },
  { id: "raw-travertine", group: "luxury", name: "Raw Travertine", primary: "#3f372c", accent: "#b69d78", tint: "#efe8dc", bg: "#f8f5ef", darkBg: "#161310", legacyHex: "#252b29" },
  { id: "copper-atelier", group: "luxury", name: "Copper Atelier", primary: "#4a2518", accent: "#c87d55", tint: "#f5e5dc", bg: "#fbf5f1", darkBg: "#180d09", legacyHex: "#a3423b" },
  { id: "nordic-slate", group: "luxury", name: "Nordic Slate", primary: "#1e293b", accent: "#94a3b8", tint: "#e6ecf2", bg: "#f4f6f9", darkBg: "#0b1018", legacyHex: "#425f93" },
  { id: "porcelain-ink", group: "luxury", name: "Porcelain Ink", primary: "#18181b", accent: "#a1a1aa", tint: "#ececef", bg: "#f7f7f8", darkBg: "#09090b", legacyHex: "#252b29" },

  // Cool tones (12)
  { id: "alpine-pine", group: "cool", name: "Alpine Pine", primary: "#0f3d33", accent: "#10b981", tint: "#d9f0e9", bg: "#f2f8f6", darkBg: "#081713", legacyHex: "#32765a" },
  { id: "aegean-teal", group: "cool", name: "Aegean Teal", primary: "#0d5563", accent: "#14b8a6", tint: "#d7eff2", bg: "#f1f8f9", darkBg: "#07181c", legacyHex: "#425f93" },
  { id: "royal-cobalt", group: "cool", name: "Royal Cobalt", primary: "#16337d", accent: "#3b82f6", tint: "#dfe7fc", bg: "#f2f5fe", darkBg: "#081126", legacyHex: "#425f93" },
  { id: "moss", group: "cool", name: "Moss", primary: "#1b5e3c", accent: "#4ade80", tint: "#d9f7e5", bg: "#f2fbf5", darkBg: "#0d1a13", legacyHex: "#32765a" },
  { id: "emerald-hall", group: "cool", name: "Emerald Hall", primary: "#0f5c4a", accent: "#2dd4bf", tint: "#d8f5ee", bg: "#f1faf8", darkBg: "#0c1917", legacyHex: "#32765a" },
  { id: "sage-grove", group: "cool", name: "Sage Grove", primary: "#1d6f5b", accent: "#34d399", tint: "#dcf7ef", bg: "#f2faf7", darkBg: "#0d1b18", legacyHex: "#788879" },
  { id: "deep-sea", group: "cool", name: "Deep Sea", primary: "#0b6e8a", accent: "#22d3ee", tint: "#d8f3fa", bg: "#f1f9fc", darkBg: "#09181e", legacyHex: "#425f93" },
  { id: "deep-ocean", group: "cool", name: "Deep Ocean", primary: "#155e95", accent: "#38bdf8", tint: "#dceffe", bg: "#f2f8fe", darkBg: "#0a1622", legacyHex: "#425f93" },
  { id: "electric-blue", group: "cool", name: "Electric Blue", primary: "#1d4ed8", accent: "#60a5fa", tint: "#e0ecff", bg: "#f3f7ff", darkBg: "#0b1224", legacyHex: "#425f93" },
  { id: "sapphire", group: "cool", name: "Sapphire", primary: "#253e96", accent: "#818cf8", tint: "#e4e9fe", bg: "#f4f6ff", darkBg: "#0c1124", legacyHex: "#425f93" },
  { id: "deep-indigo", group: "cool", name: "Deep Indigo", primary: "#3b2fa8", accent: "#a78bfa", tint: "#ebe6fe", bg: "#f6f4ff", darkBg: "#120e24", legacyHex: "#425f93" },
  { id: "ultra-violet", group: "cool", name: "Ultra Violet", primary: "#6d28d9", accent: "#e879f9", tint: "#f4e5fe", bg: "#faf4ff", darkBg: "#180d24", legacyHex: "#252b29" },

  // Warm tones (8)
  { id: "fig", group: "warm", name: "Fig", primary: "#701a4a", accent: "#f472b6", tint: "#fbe5f1", bg: "#fdf4f9", darkBg: "#1e0c16", legacyHex: "#a3423b" },
  { id: "hot-pink", group: "warm", name: "Hot Pink", primary: "#9d174d", accent: "#fb7185", tint: "#fde6ee", bg: "#fef4f7", darkBg: "#210b13", legacyHex: "#a3423b" },
  { id: "rose-night", group: "warm", name: "Rose Night", primary: "#881337", accent: "#f43f5e", tint: "#fce7ec", bg: "#fdf4f6", darkBg: "#1f0b10", legacyHex: "#a3423b" },
  { id: "bordeaux", group: "warm", name: "Bordeaux", primary: "#6f1d1b", accent: "#d97757", tint: "#f9e7e4", bg: "#fcf5f3", darkBg: "#1c0d0c", legacyHex: "#a3423b" },
  { id: "signal-red", group: "warm", name: "Signal Red", primary: "#b91c1c", accent: "#f87171", tint: "#fde8e8", bg: "#fef4f4", darkBg: "#210d0d", legacyHex: "#a3423b" },
  { id: "tangerine", group: "warm", name: "Tangerine Pop", primary: "#b45309", accent: "#fb923c", tint: "#ffedd5", bg: "#fff7ed", darkBg: "#211206", legacyHex: "#a3423b" },
  { id: "clay", group: "warm", name: "Clay", primary: "#8a4b2a", accent: "#e09f74", tint: "#f7ebe2", bg: "#fbf6f2", darkBg: "#1c120b", legacyHex: "#a3423b" },
  { id: "deep-amber", group: "warm", name: "Deep Amber", primary: "#a16207", accent: "#facc15", tint: "#fef3c7", bg: "#fdf9eb", darkBg: "#1d1707", legacyHex: "#a3423b" },
  { id: "terracotta-luxe", group: "warm", name: "Terracotta Luxe", primary: "#7c3221", accent: "#d97757", tint: "#f7e5de", bg: "#fbf4f1", darkBg: "#1e0e09", legacyHex: "#a3423b" },
  { id: "saffron-royal", group: "warm", name: "Saffron Royal", primary: "#8f3f00", accent: "#f59e0b", tint: "#fcefd6", bg: "#fcf7ec", darkBg: "#1f1204", legacyHex: "#a3423b" },
  { id: "velvet-rose", group: "warm", name: "Velvet Rose", primary: "#6b1d34", accent: "#e11d64", tint: "#f8e2e9", bg: "#fcf3f6", darkBg: "#1d090f", legacyHex: "#a3423b" },

  // Neutrals & dark (7)
  { id: "hi-vis", group: "neutral", name: "Hi-Vis", primary: "#18181b", accent: "#eab308", tint: "#fef08a", bg: "#fef9e6", darkBg: "#141208", legacyHex: "#252b29" },
  { id: "acid-lime", group: "neutral", name: "Acid Lime", primary: "#1c2414", accent: "#84cc16", tint: "#e6f5c7", bg: "#f4f9e8", darkBg: "#10170a", legacyHex: "#32765a" },
  { id: "concrete", group: "neutral", name: "Concrete", primary: "#1f2937", accent: "#60a5fa", tint: "#e5e7eb", bg: "#f3f4f6", darkBg: "#0f1216", legacyHex: "#252b29" },
  { id: "espresso", group: "neutral", name: "Espresso", primary: "#29221a", accent: "#eab308", tint: "#f5ead6", bg: "#f9f5ee", darkBg: "#15120e", legacyHex: "#252b29" },
  { id: "graphite-night", group: "neutral", name: "Graphite Night", primary: "#334155", accent: "#93c5fd", tint: "#e2e8f0", bg: "#f1f5f9", darkBg: "#0e1014", legacyHex: "#252b29" },
  { id: "ebony", group: "neutral", name: "Ebony", primary: "#1c1917", accent: "#fca5a5", tint: "#f5e9e7", bg: "#f7f3f2", darkBg: "#121010", legacyHex: "#252b29" },
  { id: "plum-ink", group: "neutral", name: "Plum Ink", primary: "#2e1a36", accent: "#e879f9", tint: "#f2e7f7", bg: "#f8f4fa", darkBg: "#160d1a", legacyHex: "#252b29" },
  { id: "titanium-dark", group: "neutral", name: "Titanium Dark", primary: "#27272a", accent: "#d4af37", tint: "#ecece9", bg: "#f6f6f4", darkBg: "#0d0d0f", legacyHex: "#252b29" },
  { id: "smoked-walnut", group: "neutral", name: "Smoked Walnut", primary: "#3b261a", accent: "#c59d6f", tint: "#efe4db", bg: "#f9f4f0", darkBg: "#160f0b", legacyHex: "#252b29" },

  // Signature (5)
  { id: "racing-green", group: "signature", name: "Racing Green", primary: "#114b34", accent: "#22c55e", tint: "#dcf3e6", bg: "#f2f9f5", darkBg: "#091812", legacyHex: "#32765a" },
  { id: "wedgwood", group: "signature", name: "Wedgwood Blue", primary: "#3b5f82", accent: "#60a5fa", tint: "#e3edf7", bg: "#f2f6fa", darkBg: "#0e161f", legacyHex: "#425f93" },
  { id: "oxford", group: "signature", name: "Oxford Blue", primary: "#14274e", accent: "#60a5fa", tint: "#e1e8f5", bg: "#f2f5fa", darkBg: "#0a1120", legacyHex: "#425f93" },
  { id: "royal-plum", group: "signature", name: "Royal Plum", primary: "#52227a", accent: "#c084fc", tint: "#f0e6fa", bg: "#f7f2fc", darkBg: "#150c1f", legacyHex: "#252b29" },
  { id: "pillar-red", group: "signature", name: "Pillar-Box Red", primary: "#991b1b", accent: "#ef4444", tint: "#fde7e7", bg: "#fcf3f3", darkBg: "#1d0b0b", legacyHex: "#a3423b" },
  { id: "heritage-green", group: "signature", name: "Heritage Green", primary: "#0d3b2e", accent: "#c9a24b", tint: "#dfeee7", bg: "#f2f7f4", darkBg: "#071510", legacyHex: "#32765a" },
  { id: "amethyst-noir", group: "signature", name: "Amethyst Noir", primary: "#2a1242", accent: "#b794f4", tint: "#eee6f9", bg: "#f7f3fc", darkBg: "#12081c", legacyHex: "#252b29" },
];

export function getPaletteById(id) {
  return COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES.find((p) => p.id === "espresso") || COLOR_PALETTES[0];
}

function isLightColor(hex = "#ffffff") {
  const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "ffffff";
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.56;
}

/**
 * Resolves final active CSS colors considering Palette + Light/Dark Mode + Custom Colors overrides.
 */
export function resolveActivePalette(config = {}) {
  const base = getPaletteById(config.paletteId);
  const mode = config.mode === "dark" ? "dark" : "light";
  const custom = config.customColors && typeof config.customColors === "object" ? config.customColors : {};

  const primary = custom.primary || (mode === "dark" ? base.accent : base.primary);
  const accent = custom.accent || base.accent;
  const bg = custom.background || (mode === "dark" ? base.darkBg : base.bg);
  const card = mode === "dark" ? "rgba(255, 255, 255, 0.07)" : "#fffdf8";
  const cardBorder = mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(25, 22, 16, 0.08)";
  const ink = custom.text || (mode === "dark" ? "#f7f5f0" : "#1e1d1a");
  const muted = mode === "dark" ? "rgba(247, 245, 240, 0.68)" : "#6b6559";
  const tint = mode === "dark" ? "rgba(255, 255, 255, 0.1)" : base.tint;
  const textOnPrimary = custom.ctaText || (isLightColor(primary) ? "#161614" : "#ffffff");

  return {
    ...base,
    mode,
    primary,
    accent,
    bg,
    card,
    cardBorder,
    ink,
    muted,
    tint,
    textOnPrimary,
  };
}

export const ACTION_TYPES = {
  phone: { label: "Phone", placeholder: "+91 98765 43210", color: "#16a34a" },
  whatsapp: { label: "WhatsApp", placeholder: "+91 98765 43210", color: "#22c55e" },
  email: { label: "Email", placeholder: "hello@blinq.in", color: "#dc2626" },
  website: { label: "Website", placeholder: "https://yourwebsite.com", color: "#2563eb" },
  instagram: { label: "Instagram", placeholder: "https://instagram.com/handle", color: "#e1306c" },
  youtube: { label: "YouTube", placeholder: "https://youtube.com/@handle", color: "#ef4444" },
  linkedin: { label: "LinkedIn", placeholder: "https://linkedin.com/in/handle", color: "#0a66c2" },
  facebook: { label: "Facebook", placeholder: "https://facebook.com/page", color: "#1877f2" },
  pinterest: { label: "Pinterest", placeholder: "https://pinterest.com/handle", color: "#e60023" },
  x: { label: "X / Twitter", placeholder: "https://x.com/handle", color: "#111827" },
  tiktok: { label: "TikTok", placeholder: "https://tiktok.com/@handle", color: "#111827" },
  threads: { label: "Threads", placeholder: "https://threads.net/@handle", color: "#111827" },
  snapchat: { label: "Snapchat", placeholder: "https://snapchat.com/add/handle", color: "#ca8a04" },
  spotify: { label: "Spotify", placeholder: "https://open.spotify.com/...", color: "#16a34a" },
  appleMusic: { label: "Apple Music", placeholder: "https://music.apple.com/...", color: "#e11d48" },
  github: { label: "GitHub", placeholder: "https://github.com/handle", color: "#1f2937" },
  custom: { label: "Custom link", placeholder: "https://...", color: "#1e1d1a" },
};

export const ACTION_TYPE_OPTIONS = Object.entries(ACTION_TYPES).map(([key, meta]) => ({
  key,
  label: meta.label,
}));

export function safeBuilderUrl(value) {
  try {
    const input = String(value || "").trim();
    if (!input) return "";
    const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;
    const url = new URL(candidate);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function getActionHref(action) {
  const val = String(action?.value || "").trim();
  if (!val) return "";
  if (action.type === "phone") {
    const clean = val.replace(/[^\d+]/g, "");
    return clean ? `tel:${clean}` : "";
  }
  if (action.type === "whatsapp") {
    const digits = val.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}` : "";
  }
  if (action.type === "email") {
    return val.includes("@") ? `mailto:${val}` : "";
  }
  if (/^https?:\/\//i.test(val)) return safeBuilderUrl(val);
  const handle = val.replace(/^@/, "");
  const bases = {
    instagram: `https://instagram.com/${handle}`,
    youtube: `https://youtube.com/@${handle}`,
    linkedin: `https://linkedin.com/in/${handle}`,
    facebook: `https://facebook.com/${handle}`,
    pinterest: `https://pinterest.com/${handle}`,
    x: `https://x.com/${handle}`,
    tiktok: `https://tiktok.com/@${handle}`,
    threads: `https://threads.net/@${handle}`,
    snapchat: `https://www.snapchat.com/add/${handle}`,
    github: `https://github.com/${handle}`,
  };
  return safeBuilderUrl(bases[action.type] || val);
}

export function detectActionType(platform = "") {
  const key = String(platform || "").trim().toLowerCase().replace(/[^a-z]/g, "");
  if (key.includes("insta")) return "instagram";
  if (key.includes("you")) return "youtube";
  if (key.includes("link")) return "linkedin";
  if (key.includes("face")) return "facebook";
  if (key.includes("pin")) return "pinterest";
  if (key === "x" || key.includes("twit")) return "x";
  if (key.includes("tik")) return "tiktok";
  if (key.includes("thread")) return "threads";
  if (key.includes("snap")) return "snapchat";
  if (key.includes("spot")) return "spotify";
  if (key.includes("apple")) return "appleMusic";
  if (key.includes("git")) return "github";
  if (key.includes("whats")) return "whatsapp";
  if (key.includes("phone") || key.includes("call")) return "phone";
  if (key.includes("mail")) return "email";
  if (key.includes("web")) return "website";
  return "custom";
}

export const BLOCK_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "about", label: "About" },
  { id: "media", label: "Media" },
];

export const COMMON_BLOCK_TYPES = [
  "about",
  "upiPayment",
  "wifiShare",
  "catalogue",
  "booking",
  "rateCard",
  "socialPosts",
  "videos",
  "gallery",
  "faq",
  "testimonials",
  "languages",
];

// Common + dashboard-specific sections (Professional intentionally keeps its own flow).
export const BLOCK_REGISTRY = {
  about: {
    type: "about",
    title: "About",
    subtitle: "Bio & short story",
    category: "about",
    tint: "#e8f3fe",
    color: "#2563eb",
    variants: [
      { id: "compact", label: "Compact" },
      { id: "full", label: "Full" },
      { id: "card", label: "Card" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },
  socialPosts: {
    type: "socialPosts",
    title: "Social posts feed",
    subtitle: "Recent posts, reels & videos",
    category: "media",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  gallery: {
    type: "gallery",
    title: "Photo gallery",
    subtitle: "Visual showcase grid",
    category: "media",
    tint: "#fcebe6",
    color: "#b45309",
    variants: [
      { id: "grid", label: "Grid" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  videos: {
    type: "videos",
    title: "Videos",
    subtitle: "Embed YouTube, Shorts & Vimeo",
    category: "media",
    tint: "#fee2e2",
    color: "#dc2626",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  faq: {
    type: "faq",
    title: "FAQs",
    subtitle: "Common questions & answers",
    category: "about",
    tint: "#f2edfe",
    color: "#7c3aed",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  testimonials: {
    type: "testimonials",
    title: "Testimonials",
    subtitle: "Quotes from clients & partners",
    category: "about",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  languages: {
    type: "languages",
    title: "Profile languages",
    subtitle: "Languages you speak or use",
    category: "about",
    tint: "#e8f3fe",
    color: "#1d4ed8",
    variants: [
      { id: "chips", label: "Chips" },
      { id: "list", label: "List" },
      { id: "grid", label: "Grid" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },

  // ── Pet Safety Tag ───────────────────────────────────────
  petDetails: {
    type: "petDetails",
    title: "Pet details",
    subtitle: "Type, breed, age & gender",
    category: "safety",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "grid", label: "Grid" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      petType: "",
      breed: "",
      ageOrDateOfBirth: "",
      gender: "",
    },
  },
  petHealth: {
    type: "petHealth",
    title: "Health & medical",
    subtitle: "Conditions, allergies & vaccines",
    category: "safety",
    tint: "#fde8e8",
    color: "#b91c1c",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      medicalConditions: "",
      allergies: "",
      vaccinationInformation: "",
    },
  },
  petNotes: {
    type: "petNotes",
    title: "Care & additional notes",
    subtitle: "Feeding or handling instructions",
    category: "safety",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },

  // ── Family Safety Tag ────────────────────────────────────
  familyMedical: {
    type: "familyMedical",
    title: "Medical & blood group",
    subtitle: "Blood group, allergies & meds",
    category: "safety",
    tint: "#fde8e8",
    color: "#b91c1c",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      bloodGroup: "",
      medicalConditions: "",
      allergies: "",
      currentMedications: "",
      importantMedicalInformation: "",
    },
  },
  familyNotes: {
    type: "familyNotes",
    title: "Emergency notes",
    subtitle: "Extra instructions for helpers",
    category: "safety",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },

  // ── Luggage Safety Tag ───────────────────────────────────
  luggageDetails: {
    type: "luggageDetails",
    title: "Luggage details",
    subtitle: "Bag type, color & brand",
    category: "safety",
    tint: "#dbeafe",
    color: "#1d4ed8",
    variants: [
      { id: "grid", label: "Grid" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      luggageType: "",
      luggageColor: "",
      luggageBrand: "",
    },
  },
  luggageIdentification: {
    type: "luggageIdentification",
    title: "Identification marks",
    subtitle: "Stickers, tags or unique marks",
    category: "safety",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },
  luggageNotes: {
    type: "luggageNotes",
    title: "Additional notes",
    subtitle: "Return or travel instructions",
    category: "safety",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },

  // ── Vehicle Safety Tag ───────────────────────────────────
  vehicleDetails: {
    type: "vehicleDetails",
    title: "Vehicle details",
    subtitle: "Type, brand, model & color",
    category: "safety",
    tint: "#dbeafe",
    color: "#1d4ed8",
    variants: [
      { id: "grid", label: "Grid" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      vehicleType: "",
      vehicleBrand: "",
      vehicleModel: "",
      vehicleColor: "",
    },
  },
  vehicleNotes: {
    type: "vehicleNotes",
    title: "Parking & additional notes",
    subtitle: "Towing or emergency message",
    category: "safety",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },

  // ── Business Profile (My Profile) ────────────────────────
  experience: {
    type: "experience",
    title: "Work experience",
    subtitle: "Roles & career milestones",
    category: "career",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  education: {
    type: "education",
    title: "Education",
    subtitle: "Degrees & qualifications",
    category: "career",
    tint: "#dbeafe",
    color: "#1d4ed8",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  certifications: {
    type: "certifications",
    title: "Certifications",
    subtitle: "Licenses & verified credentials",
    category: "career",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  medicalInfo: {
    type: "medicalInfo",
    title: "Medical information",
    subtitle: "Optional public emergency info",
    category: "career",
    tint: "#fde8e8",
    color: "#b91c1c",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: { text: "" },
  },

  // ── Professional Common Sections ─────────────────────────
  skills: {
    type: "skills",
    title: "Skills & expertise",
    subtitle: "Key skills & core competencies",
    category: "career",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "chips", label: "Chips" },
      { id: "list", label: "List" },
      { id: "grid", label: "Grid" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  portfolio: {
    type: "portfolio",
    title: "Portfolio & projects",
    subtitle: "Featured work & case studies",
    category: "career",
    tint: "#f2edfe",
    color: "#7c3aed",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  services: {
    type: "services",
    title: "Services list",
    subtitle: "Offerings & booking links",
    category: "career",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  files: {
    type: "files",
    title: "Drive & file links",
    subtitle: "PDFs, resumes & brochures",
    category: "career",
    tint: "#e8f3fe",
    color: "#2563eb",
    variants: [
      { id: "card", label: "Card" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  serviceAreas: {
    type: "serviceAreas",
    title: "Service areas",
    subtitle: "Cities, radius or remote coverage",
    category: "career",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "chips", label: "Chips" },
      { id: "list", label: "List" },
      { id: "grid", label: "Grid" },
      { id: "button", label: "Button" },
    ],
    defaultData: { items: [] },
  },
  locationMap: {
    type: "locationMap",
    title: "Map & directions",
    subtitle: "Embedded map, link & directions",
    category: "career",
    tint: "#dbeafe",
    color: "#1d4ed8",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      mapUrl: "",
      mapEmbed: "",
      directionsUrl: "",
    },
  },

  // ── High-Impact Utility Features (Free) ──────────────────
  upiPayment: {
    type: "upiPayment",
    title: "UPI Payment",
    subtitle: "Scan QR or pay via GPay / PhonePe",
    category: "about",
    tint: "#e6f5ee",
    color: "#0b7b55",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      upiId: "",
      payeeName: "",
      amount: "",
      note: "",
    },
  },
  wifiShare: {
    type: "wifiShare",
    title: "Smart Wi-Fi Share",
    subtitle: "Instant QR connect for guests",
    category: "about",
    tint: "#e8f3fe",
    color: "#2563eb",
    variants: [
      { id: "card", label: "Card" },
      { id: "compact", label: "Compact" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      networkName: "",
      password: "",
      security: "WPA",
      hidden: false,
    },
  },
  catalogue: {
    type: "catalogue",
    title: "Catalogue & Menu",
    subtitle: "Items with WhatsApp order cart",
    category: "media",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "card", label: "Cards" },
      { id: "list", label: "List" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      whatsappNumber: "",
      currency: "₹",
      pdfUrl: "",
      items: [],
    },
  },
  booking: {
    type: "booking",
    title: "Book Appointment",
    subtitle: "Time slots, .ics & WhatsApp confirm",
    category: "about",
    tint: "#f2edfe",
    color: "#7c3aed",
    variants: [
      { id: "card", label: "Card" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      serviceLabel: "Consultation",
      durationMinutes: 30,
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      timeSlots: ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "04:00 PM", "06:00 PM"],
      whatsappNumber: "",
      confirmationNote: "",
    },
  },
  rateCard: {
    type: "rateCard",
    title: "Collab & Rate Card",
    subtitle: "Brand packages & deal enquiry form",
    category: "about",
    tint: "#fef0b8",
    color: "#92400e",
    variants: [
      { id: "card", label: "Card" },
      { id: "button", label: "Button" },
    ],
    defaultData: {
      currency: "₹",
      intro: "Open for brand sponsorships, UGC, reels & shoutouts.",
      showForm: true,
      packages: [
        {
          id: "rc-reel",
          name: "1 Instagram Reel",
          price: "15000",
          deliverables: "1 Reel + Story link + 30-day usage",
          turnaround: "5 days",
        },
      ],
    },
  },
};

export const EXTRA_DISPLAY_VARIANTS = [
  { id: "accordion", label: "Accordion" },
  { id: "carousel", label: "Carousel" },
  { id: "timeline", label: "Timeline" },
  { id: "bento", label: "Bento" },
  { id: "table", label: "Table" },
  { id: "highlight", label: "Highlight" },
  { id: "quote", label: "Quote" },
  { id: "sheet", label: "Sheet" },
];

export function getBlockVariants(def) {
  const base = Array.isArray(def?.variants) ? def.variants : [];
  const seen = new Set(base.map((v) => v.id));
  const merged = [...base];
  for (const extra of EXTRA_DISPLAY_VARIANTS) {
    if (!seen.has(extra.id)) {
      merged.push(extra);
      seen.add(extra.id);
    }
  }
  return merged;
}

Object.values(BLOCK_REGISTRY).forEach((def) => {
  def.variants = getBlockVariants(def);
});

export const PICKABLE_BLOCK_TYPES = COMMON_BLOCK_TYPES;

export const PICKABLE_BLOCKS_BY_TYPE = {
  creator: COMMON_BLOCK_TYPES,
  social: COMMON_BLOCK_TYPES,
  business: [
    "experience",
    "education",
    "certifications",
    "medicalInfo",
    ...COMMON_BLOCK_TYPES,
  ],
  professional: [
    "experience",
    "education",
    "skills",
    "portfolio",
    "certifications",
    "services",
    "files",
    "serviceAreas",
    "locationMap",
    ...COMMON_BLOCK_TYPES,
  ],
  pet: ["petDetails", "petHealth", "petNotes", ...COMMON_BLOCK_TYPES],
  family: ["familyMedical", "familyNotes", ...COMMON_BLOCK_TYPES],
  luggage: [
    "luggageDetails",
    "luggageIdentification",
    "luggageNotes",
    ...COMMON_BLOCK_TYPES,
  ],
  vehicle: ["vehicleDetails", "vehicleNotes", ...COMMON_BLOCK_TYPES],
};

export function getPickableBlocksForType(profileType = "creator") {
  return PICKABLE_BLOCKS_BY_TYPE[profileType] || PICKABLE_BLOCK_TYPES;
}

export function getCategoriesForType(profileType = "creator") {
  const types = getPickableBlocksForType(profileType);
  const present = new Set(types.map((t) => BLOCK_REGISTRY[t]?.category).filter(Boolean));
  const ordered = [
    { id: "all", label: "All" },
    ...(present.has("safety")
      ? [
          {
            id: "safety",
            label:
              profileType === "pet"
                ? "Pet"
                : profileType === "family"
                  ? "Family"
                  : profileType === "luggage"
                    ? "Luggage"
                    : profileType === "vehicle"
                      ? "Vehicle"
                      : "Safety",
          },
        ]
      : []),
    ...(present.has("career")
      ? [
          {
            id: "career",
            label: profileType === "professional" ? "Professional" : "Business",
          },
        ]
      : []),
    ...(present.has("about") ? [{ id: "about", label: "About" }] : []),
    ...(present.has("media") ? [{ id: "media", label: "Media" }] : []),
  ];
  return ordered;
}

let uidCounter = 1;
export function makeBuilderId(prefix = "blk") {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter.toString(36)}`;
}

export function createBlock(type, overrideData = null) {
  const def = BLOCK_REGISTRY[type] || BLOCK_REGISTRY.about;
  return {
    id: makeBuilderId("blk"),
    type: def.type,
    title: def.title,
    variant: def.variants[0].id,
    visible: true,
    data: overrideData
      ? structuredClone(overrideData)
      : structuredClone(def.defaultData),
  };
}

function normalizeLanguageItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (typeof item === "string" ? item : item?.language || ""))
    .filter(Boolean);
}

export function normalizeBuilderConfig(profile = {}) {
  const existing = profile?.builderConfig;
  if (existing && typeof existing === "object" && !Array.isArray(existing)) {
    const validBlocks = (Array.isArray(existing.blocks) ? existing.blocks : []).filter(
      (b) => b && (BLOCK_REGISTRY[b.type] || String(b.type || "").startsWith("cat-"))
    );
    return {
      template: BUILDER_TEMPLATES.some((t) => t.id === existing.template)
        ? existing.template
        : "classic",
      headerStyle: HEADER_STYLES.some((s) => s.id === existing.headerStyle)
        ? existing.headerStyle
        : "curtain",
      paletteId: COLOR_PALETTES.some((p) => p.id === existing.paletteId)
        ? existing.paletteId
        : "espresso",
      mode: existing.mode === "dark" ? "dark" : "light",
      customColors:
        existing.customColors && typeof existing.customColors === "object"
          ? existing.customColors
          : {},
      fontPairing: FONT_PAIRINGS.some((f) => f.id === existing.fontPairing)
        ? existing.fontPairing
        : "jakarta",
      corners: CORNER_STYLES.some((c) => c.id === existing.corners)
        ? existing.corners
        : "rounded",
      coverTint:
        typeof existing.coverTint === "number"
          ? Math.max(0, Math.min(0.75, existing.coverTint))
          : 0.3,
      ctaPosition: CTA_POSITIONS.some((c) => c.id === existing.ctaPosition)
        ? existing.ctaPosition
        : "side-by-side",
      mainLinksLayout: MAIN_LINKS_LAYOUTS.some((l) => l.id === existing.mainLinksLayout)
        ? existing.mainLinksLayout
        : "rows",
      socialLayout: SOCIAL_LAYOUTS.some((l) => l.id === existing.socialLayout)
        ? existing.socialLayout
        : "circles",
      showCover: existing.showCover !== false,
      uiLanguageToggle: existing.uiLanguageToggle === true,
      defaultUiLanguage: ["en", "hi", "mr", "gu", "ta"].includes(existing.defaultUiLanguage)
        ? existing.defaultUiLanguage
        : "en",
      showVerified: existing.showVerified === true,
      companyBadge: String(existing.companyBadge || "").slice(0, 60),
      statusBadgeText: String(existing.statusBadgeText || "").slice(0, 60),
      avatarShape: AVATAR_SHAPES.some((s) => s.id === existing.avatarShape) ? existing.avatarShape : "circle",
      avatarRing: AVATAR_RINGS.some((r) => r.id === existing.avatarRing) ? existing.avatarRing : "solid",
      coverPattern: COVER_PATTERNS.some((p) => p.id === existing.coverPattern) ? existing.coverPattern : "none",
      coverHeight: COVER_HEIGHTS.some((h) => h.id === existing.coverHeight) ? existing.coverHeight : "balanced",
      cardSurface: CARD_SURFACES.some((c) => c.id === existing.cardSurface) ? existing.cardSurface : "default",
      buttonStyle: BUTTON_STYLES.some((b) => b.id === existing.buttonStyle) ? existing.buttonStyle : "filled",
      stickyQuickBar: existing.stickyQuickBar === true,
      showDesktopQr: existing.showDesktopQr !== false,
      wallpaperMode: WALLPAPER_MODES.some((w) => w.id === existing.wallpaperMode) ? existing.wallpaperMode : "none",
      layoutMode: PAGE_LAYOUT_MODES.some((l) => l.id === existing.layoutMode) ? existing.layoutMode : "stack",
      socialIconStyle: SOCIAL_ICON_STYLES.some((s) => s.id === existing.socialIconStyle) ? existing.socialIconStyle : "brand",
      announcementText: String(existing.announcementText || "").slice(0, 120),
      announcementUrl: String(existing.announcementUrl || "").slice(0, 300),
      googleRating: String(existing.googleRating || "").slice(0, 10),
      googleReviewCount: String(existing.googleReviewCount || "").slice(0, 20),
      googleReviewUrl: String(existing.googleReviewUrl || "").slice(0, 300),
      showExchangeButton: existing.showExchangeButton !== false,
      voiceGreetingUrl: String(existing.voiceGreetingUrl || "").slice(0, 400),
      voiceGreetingLabel: String(existing.voiceGreetingLabel || "").slice(0, 40),
      trustStats: Array.isArray(existing.trustStats)
        ? existing.trustStats.slice(0, 3).map((s) => ({
            value: String(s?.value || "").slice(0, 20),
            label: String(s?.label || "").slice(0, 24),
          }))
        : [],
      actions: Array.isArray(existing.actions) ? existing.actions : [],
      blocks: validBlocks,
    };
  }

  const actions = [];
  if (profile.contactPhone) {
    actions.push({
      id: "act-phone",
      type: "phone",
      label: "Phone",
      value: profile.contactPhone,
      visible: true,
      placement: "main",
    });
  }
  const emailVal = profile.collaborationEmail || profile.contactEmail || "";
  if (emailVal) {
    actions.push({
      id: "act-email",
      type: "email",
      label: "Email",
      value: emailVal,
      visible: true,
      placement: "main",
    });
  }
  if (profile.website) {
    actions.push({
      id: "act-web",
      type: "website",
      label: "Website",
      value: profile.website,
      visible: true,
      placement: "main",
    });
  }
  if (profile.creatorHandle) {
    const type = detectActionType(profile.creatorPlatform || "Instagram");
    actions.push({
      id: "act-handle",
      type,
      label: profile.creatorPlatform || "Instagram",
      value: profile.creatorHandle,
      visible: true,
      placement: "main",
    });
  }
  if (profile.appleMusicUrl) {
    actions.push({
      id: "act-apple",
      type: "appleMusic",
      label: "Apple Music",
      value: profile.appleMusicUrl,
      visible: true,
      placement: "social",
    });
  }
  (Array.isArray(profile.socialLinks) ? profile.socialLinks : []).forEach((item, idx) => {
    if (!item?.url && !item?.platform) return;
    actions.push({
      id: `act-soc-${idx}`,
      type: detectActionType(item.platform),
      label: item.platform || "Social",
      value: item.url || "",
      visible: true,
      placement: idx < 2 ? "main" : "social",
    });
  });
  (Array.isArray(profile.customLinks) ? profile.customLinks : []).forEach((item, idx) => {
    if (!item?.url && !item?.label) return;
    actions.push({
      id: `act-cust-${idx}`,
      type: "custom",
      label: item.label || "Link",
      value: item.url || "",
      visible: true,
      placement: "main",
    });
  });

  const blocks = [];
  if (profile.bio) {
    blocks.push({
      id: "blk-about",
      type: "about",
      title: "About",
      variant: "compact",
      visible: true,
      data: { text: profile.bio },
    });
  }
  if (Array.isArray(profile.socialPosts) && profile.socialPosts.length) {
    blocks.push({
      id: "blk-socialPosts",
      type: "socialPosts",
      title: "Social posts feed",
      variant: "card",
      visible: true,
      data: { items: profile.socialPosts },
    });
  }
  if (Array.isArray(profile.gallery) && profile.gallery.length) {
    blocks.push({
      id: "blk-gallery",
      type: "gallery",
      title: "Photo gallery",
      variant: "grid",
      visible: true,
      data: { items: profile.gallery },
    });
  }
  if (Array.isArray(profile.faqs) && profile.faqs.length) {
    blocks.push({
      id: "blk-faq",
      type: "faq",
      title: "FAQs",
      variant: "card",
      visible: true,
      data: { items: profile.faqs },
    });
  }
  if (Array.isArray(profile.testimonials) && profile.testimonials.length) {
    blocks.push({
      id: "blk-testimonials",
      type: "testimonials",
      title: "Testimonials",
      variant: "card",
      visible: true,
      data: { items: profile.testimonials },
    });
  }
  const langs = normalizeLanguageItems(profile.languages);
  if (langs.length) {
    blocks.push({
      id: "blk-languages",
      type: "languages",
      title: "Profile languages",
      variant: "chips",
      visible: true,
      data: { items: langs.map((language) => ({ language })) },
    });
  }
  if (Array.isArray(profile.experience) && profile.experience.length) {
    blocks.push({
      id: "blk-experience",
      type: "experience",
      title: "Work experience",
      variant: "card",
      visible: true,
      data: { items: profile.experience },
    });
  }
  if (Array.isArray(profile.education) && profile.education.length) {
    blocks.push({
      id: "blk-education",
      type: "education",
      title: "Education",
      variant: "card",
      visible: true,
      data: { items: profile.education },
    });
  }
  if (Array.isArray(profile.certifications) && profile.certifications.length) {
    blocks.push({
      id: "blk-certifications",
      type: "certifications",
      title: "Certifications",
      variant: "card",
      visible: true,
      data: { items: profile.certifications },
    });
  }
  if (profile.medicalInfo) {
    blocks.push({
      id: "blk-medicalInfo",
      type: "medicalInfo",
      title: "Medical information",
      variant: "card",
      visible: true,
      data: { text: profile.medicalInfo },
    });
  }
  if (Array.isArray(profile.skills) && profile.skills.length) {
    blocks.push({
      id: "blk-skills",
      type: "skills",
      title: "Skills & expertise",
      variant: "chips",
      visible: true,
      data: {
        items: profile.skills
          .map((s) => (typeof s === "string" ? { name: s } : s))
          .filter((s) => s?.name),
      },
    });
  }
  if (Array.isArray(profile.portfolio) && profile.portfolio.length) {
    blocks.push({
      id: "blk-portfolio",
      type: "portfolio",
      title: "Portfolio & projects",
      variant: "card",
      visible: true,
      data: { items: profile.portfolio },
    });
  }
  if (Array.isArray(profile.services) && profile.services.length) {
    blocks.push({
      id: "blk-services",
      type: "services",
      title: "Services list",
      variant: "card",
      visible: true,
      data: { items: profile.services },
    });
  }
  if (Array.isArray(profile.files) && profile.files.length) {
    blocks.push({
      id: "blk-files",
      type: "files",
      title: "Drive & file links",
      variant: "card",
      visible: true,
      data: { items: profile.files },
    });
  }
  if (Array.isArray(profile.serviceAreas) && profile.serviceAreas.length) {
    blocks.push({
      id: "blk-serviceAreas",
      type: "serviceAreas",
      title: "Service areas",
      variant: "chips",
      visible: true,
      data: {
        items: profile.serviceAreas.filter(Boolean).map((area) =>
          typeof area === "string" ? { name: area } : area
        ),
      },
    });
  }
  if (profile.mapUrl || profile.mapEmbed || profile.directionsUrl) {
    blocks.push({
      id: "blk-locationMap",
      type: "locationMap",
      title: "Map & directions",
      variant: "card",
      visible: true,
      data: {
        mapUrl: profile.mapUrl || "",
        mapEmbed: profile.mapEmbed || "",
        directionsUrl: profile.directionsUrl || "",
      },
    });
  }

  return {
    template: "classic",
    headerStyle: "curtain",
    paletteId: "espresso",
    mode: "light",
    customColors: {},
    fontPairing: "jakarta",
    corners: "rounded",
    coverTint: 0.3,
    ctaPosition: "side-by-side",
    mainLinksLayout: "rows",
    socialLayout: "circles",
    showCover: true,
    uiLanguageToggle: false,
    defaultUiLanguage: "en",
    actions,
    blocks,
  };
}

export function syncBuilderIntoProfile(profile, config) {
  const palette = getPaletteById(config.paletteId);
  const aboutBlock = config.blocks.find((b) => b.type === "about");
  const postsBlock = config.blocks.find((b) => b.type === "socialPosts");
  const galleryBlock = config.blocks.find((b) => b.type === "gallery");
  const faqBlock = config.blocks.find((b) => b.type === "faq");
  const testimonialsBlock = config.blocks.find((b) => b.type === "testimonials");
  const languagesBlock = config.blocks.find((b) => b.type === "languages");
  const experienceBlock = config.blocks.find((b) => b.type === "experience");
  const educationBlock = config.blocks.find((b) => b.type === "education");
  const certificationsBlock = config.blocks.find((b) => b.type === "certifications");
  const medicalInfoBlock = config.blocks.find((b) => b.type === "medicalInfo");
  const skillsBlock = config.blocks.find((b) => b.type === "skills");
  const portfolioBlock = config.blocks.find((b) => b.type === "portfolio");
  const servicesBlock = config.blocks.find((b) => b.type === "services");
  const filesBlock = config.blocks.find((b) => b.type === "files");
  const serviceAreasBlock = config.blocks.find((b) => b.type === "serviceAreas");
  const locationMapBlock = config.blocks.find((b) => b.type === "locationMap");

  const nextSocialLinks = [];
  const nextCustomLinks = [];
  let website = profile.website || "";
  let collaborationEmail = profile.collaborationEmail || "";
  let contactPhone = profile.contactPhone || "";

  config.actions.forEach((act) => {
    if (!act.value) return;
    if (act.type === "phone" && !contactPhone) contactPhone = act.value;
    else if (act.type === "email" && !collaborationEmail) collaborationEmail = act.value;
    else if (act.type === "website" && !website) website = act.value;
    else if (act.type === "custom") {
      nextCustomLinks.push({ label: act.label || "Link", url: act.value });
    } else if (!["phone", "whatsapp", "email", "website", "appleMusic"].includes(act.type)) {
      nextSocialLinks.push({
        platform: ACTION_TYPES[act.type]?.label || act.label || "Social",
        url: getActionHref(act) || act.value,
      });
    }
  });

  return {
    ...profile,
    themeColor: palette.legacyHex,
    builderConfig: config,
    ...(aboutBlock?.data?.text !== undefined ? { bio: aboutBlock.data.text } : {}),
    ...(postsBlock?.data?.items ? { socialPosts: postsBlock.data.items } : {}),
    ...(galleryBlock?.data?.items ? { gallery: galleryBlock.data.items } : {}),
    ...(faqBlock?.data?.items ? { faqs: faqBlock.data.items } : {}),
    ...(testimonialsBlock?.data?.items ? { testimonials: testimonialsBlock.data.items } : {}),
    ...(languagesBlock?.data?.items ? { languages: languagesBlock.data.items } : {}),
    ...(experienceBlock?.data?.items ? { experience: experienceBlock.data.items } : {}),
    ...(educationBlock?.data?.items ? { education: educationBlock.data.items } : {}),
    ...(certificationsBlock?.data?.items
      ? { certifications: certificationsBlock.data.items }
      : {}),
    ...(medicalInfoBlock?.data?.text !== undefined
      ? { medicalInfo: medicalInfoBlock.data.text }
      : {}),
    ...(skillsBlock?.data?.items
      ? {
          skills: skillsBlock.data.items
            .map((s) => (typeof s === "string" ? { name: s } : s))
            .filter((s) => String(s?.name || "").trim()),
        }
      : {}),
    ...(portfolioBlock?.data?.items ? { portfolio: portfolioBlock.data.items } : {}),
    ...(servicesBlock?.data?.items ? { services: servicesBlock.data.items } : {}),
    ...(filesBlock?.data?.items ? { files: filesBlock.data.items } : {}),
    ...(serviceAreasBlock?.data?.items
      ? {
          serviceAreas: serviceAreasBlock.data.items
            .map((a) => (typeof a === "string" ? a : a?.name || ""))
            .map((s) => String(s).trim())
            .filter(Boolean),
        }
      : {}),
    ...(locationMapBlock?.data
      ? {
          mapUrl: locationMapBlock.data.mapUrl || "",
          mapEmbed: locationMapBlock.data.mapEmbed || "",
          directionsUrl: locationMapBlock.data.directionsUrl || "",
        }
      : {}),
    ...(website ? { website } : {}),
    ...(collaborationEmail ? { collaborationEmail } : {}),
    ...(contactPhone ? { contactPhone } : {}),
    socialLinks: nextSocialLinks,
    customLinks: nextCustomLinks,
  };
}
