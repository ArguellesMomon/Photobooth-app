/**
 * Sticker packs. Each sticker is an emoji character — this avoids
 * needing external image assets while still giving a fun, sticker-heavy
 * feel. Categorized into packs per the plan (cute, meme, seasonal).
 */
export const STICKER_PACKS = [
  {
    id: 'cute',
    label: 'Cute',
    stickers: ['🥰', '💖', '🌸', '✨', '🎀', '🧸', '🍓', '☁️'],
  },
  {
    id: 'meme',
    label: 'Meme',
    stickers: ['😭', '💀', '🔥', '😳', '👀', '🤡', '💯', '🗿'],
  },
  {
    id: 'seasonal',
    label: 'Seasonal',
    stickers: ['🎄', '🎃', '🌻', '❄️', '🎆', '🌈', '☀️', '🍁'],
  },
];
