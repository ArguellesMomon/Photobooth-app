/**
 * Filter definitions. Each filter is a CSS `filter` string, applied
 * live via CSS on the preview image (cheap, GPU-accelerated) and
 * reused again to bake the same look into the final exported photo.
 */
export const FILTERS = [
  // ─────────────────────────
  // NATURAL
  // ─────────────────────────
  {
    id: 'none',
    label: 'Original',
    css: 'none',
  },
  {
    id: 'soft',
    label: 'Soft',
    css: 'brightness(1.08) contrast(0.96) saturate(0.95)',
  },
  {
    id: 'pop',
    label: 'Pop',
    css: 'saturate(1.35) contrast(1.08)',
  },

  // ─────────────────────────
  // WARM
  // ─────────────────────────
  {
    id: 'golden',
    label: 'Golden',
    css: 'sepia(0.18) saturate(1.35) brightness(1.05) hue-rotate(-12deg)',
  },
  {
    id: 'honey',
    label: 'Honey',
    css: 'sepia(0.28) saturate(1.25) brightness(1.03)',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    css: 'sepia(0.2) saturate(1.45) hue-rotate(-20deg)',
  },

  // ─────────────────────────
  // FILM
  // ─────────────────────────
  {
    id: 'vintage',
    label: 'Vintage',
    css: 'sepia(0.35) contrast(1.1) brightness(1.05) saturate(1.15)',
  },
  {
    id: 'retro',
    label: 'Retro',
    css: 'sepia(0.25) contrast(1.05) saturate(1.1)',
  },
  {
    id: 'instant',
    label: 'Instant',
    css: 'brightness(1.08) contrast(0.95) sepia(0.12) saturate(1.18)',
  },
  {
    id: 'film35',
    label: '35mm',
    css: 'contrast(1.08) saturate(0.95) sepia(0.08)',
    hasGrainOverlay: true,
  },

  // ─────────────────────────
  // COOL
  // ─────────────────────────
  {
    id: 'cool',
    label: 'Cool',
    css: 'saturate(1.2) hue-rotate(15deg) brightness(1.03)',
  },
  {
    id: 'evergreen',
    label: 'Evergreen',
    css: 'saturate(1.18) hue-rotate(18deg) contrast(1.05)',
  },

  // ─────────────────────────
  // DRAMATIC
  // ─────────────────────────
  {
    id: 'cine',
    label: 'Cine',
    css: 'contrast(1.25) saturate(0.9) brightness(0.95)',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    css: 'brightness(0.88) contrast(1.3) saturate(0.82)',
  },

  // ─────────────────────────
  // MONOCHROME
  // ─────────────────────────
  {
    id: 'noir',
    label: 'Noir',
    css: 'grayscale(1) contrast(1.18)',
  },
  {
    id: 'classic',
    label: 'Classic',
    css: 'grayscale(1) contrast(1.32) brightness(1.02)',
  },
];

export function getFilterById(id) {
  return FILTERS.find((f) => f.id === id) || FILTERS[0];
}
