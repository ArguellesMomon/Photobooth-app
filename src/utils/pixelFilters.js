/**
 * Manual pixel-level implementations of the CSS filter functions we use.
 *
 * Why this exists: the canvas 2D `ctx.filter` property (which the app
 * used to rely on) is unsupported or silently a no-op in a bunch of
 * real-world environments — older Safari, many Android/embedded
 * WebViews, PWA/kiosk contexts, etc. The property can be *set* without
 * throwing, so nothing errors — it just quietly never changes a pixel,
 * which is exactly what "I press a filter and nothing happens" looks
 * like. Doing the math ourselves on the raw pixel buffer works
 * identically everywhere, since it doesn't depend on that API at all.
 *
 * Formulas mirror the CSS Filter Effects spec so results match the
 * FilterPicker swatch previews (which use the regular, well-supported
 * CSS `filter` on a plain element).
 */

function clamp(value) {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

const FILTER_FN_REGEX = /([a-z-]+)\(([^)]+)\)/g;

/** Parses a CSS filter string like "sepia(0.35) contrast(1.1)" into a list of {name, amount}. */
function parseFilterString(css) {
  const ops = [];
  if (!css || css === 'none') return ops;

  let match;
  FILTER_FN_REGEX.lastIndex = 0;
  while ((match = FILTER_FN_REGEX.exec(css)) !== null) {
    const name = match[1];
    const rawValue = match[2].trim();
    const amount = parseFloat(rawValue);
    ops.push({ name, amount });
  }
  return ops;
}

function applyGrayscale(data, amount) {
  const a = clamp01(amount);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    data[i] = r + (gray - r) * a;
    data[i + 1] = g + (gray - g) * a;
    data[i + 2] = b + (gray - b) * a;
  }
}

function applySepia(data, amount) {
  const a = clamp01(amount);
  const m = [
    0.393 + 0.607 * (1 - a), 0.769 - 0.769 * (1 - a), 0.189 - 0.189 * (1 - a),
    0.349 - 0.349 * (1 - a), 0.686 + 0.314 * (1 - a), 0.168 - 0.168 * (1 - a),
    0.272 - 0.272 * (1 - a), 0.534 - 0.534 * (1 - a), 0.131 + 0.869 * (1 - a),
  ];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    data[i] = clamp(r * m[0] + g * m[1] + b * m[2]);
    data[i + 1] = clamp(r * m[3] + g * m[4] + b * m[5]);
    data[i + 2] = clamp(r * m[6] + g * m[7] + b * m[8]);
  }
}

function applySaturate(data, amount) {
  const lumR = 0.2126, lumG = 0.7152, lumB = 0.0722;
  const m = [
    lumR + (1 - lumR) * amount, lumG - lumG * amount, lumB - lumB * amount,
    lumR - lumR * amount, lumG + (1 - lumG) * amount, lumB - lumB * amount,
    lumR - lumR * amount, lumG - lumG * amount, lumB + (1 - lumB) * amount,
  ];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    data[i] = clamp(r * m[0] + g * m[1] + b * m[2]);
    data[i + 1] = clamp(r * m[3] + g * m[4] + b * m[5]);
    data[i + 2] = clamp(r * m[6] + g * m[7] + b * m[8]);
  }
}

function applyContrast(data, amount) {
  const intercept = 128 * (1 - amount);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(data[i] * amount + intercept);
    data[i + 1] = clamp(data[i + 1] * amount + intercept);
    data[i + 2] = clamp(data[i + 2] * amount + intercept);
  }
}

function applyBrightness(data, amount) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(data[i] * amount);
    data[i + 1] = clamp(data[i + 1] * amount);
    data[i + 2] = clamp(data[i + 2] * amount);
  }
}

function applyHueRotate(data, degrees) {
  const a = (degrees * Math.PI) / 180;
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const m = [
    0.213 + cosA * 0.787 - sinA * 0.213, 0.715 - cosA * 0.715 - sinA * 0.715, 0.072 - cosA * 0.072 + sinA * 0.928,
    0.213 - cosA * 0.213 + sinA * 0.143, 0.715 + cosA * 0.285 + sinA * 0.140, 0.072 - cosA * 0.072 - sinA * 0.283,
    0.213 - cosA * 0.213 - sinA * 0.787, 0.715 - cosA * 0.715 + sinA * 0.715, 0.072 + cosA * 0.928 + sinA * 0.072,
  ];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    data[i] = clamp(r * m[0] + g * m[1] + b * m[2]);
    data[i + 1] = clamp(r * m[3] + g * m[4] + b * m[5]);
    data[i + 2] = clamp(r * m[6] + g * m[7] + b * m[8]);
  }
}

const APPLIERS = {
  grayscale: applyGrayscale,
  sepia: applySepia,
  saturate: applySaturate,
  contrast: applyContrast,
  brightness: applyBrightness,
  'hue-rotate': applyHueRotate,
};

/**
 * Applies a CSS-filter-like string (e.g. "sepia(0.35) contrast(1.1)")
 * directly to an ImageData's pixel buffer, in order, in place.
 */
export function applyCssFilterToImageData(imageData, css) {
  const ops = parseFilterString(css);
  for (const { name, amount } of ops) {
    const applier = APPLIERS[name];
    if (applier) applier(imageData.data, amount);
  }
  return imageData;
}