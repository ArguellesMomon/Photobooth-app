/**
 * Filter definitions. Each filter is a CSS `filter` string, applied
 * live via CSS on the preview image (cheap, GPU-accelerated) and
 * reused again to bake the same look into the final exported photo.
 */
export const FILTERS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.35) contrast(1.1) brightness(1.05) saturate(1.2)' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.1)' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.6) contrast(1.15)' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.15) saturate(1.3) hue-rotate(-8deg)' },
  { id: 'cool', label: 'Cool', css: 'saturate(1.2) hue-rotate(15deg) brightness(1.02)' },
  { id: 'grain', label: 'Film Grain', css: 'contrast(1.05) saturate(0.9)', hasGrainOverlay: true },
];

export function getFilterById(id) {
  return FILTERS.find((f) => f.id === id) || FILTERS[0];
}
