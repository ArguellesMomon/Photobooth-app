import './StickerPackTabs.css';

/**
 * StickerPackTabs
 * Small tab row for switching between sticker packs (cute, meme,
 * seasonal, etc.).
 */
function StickerPackTabs({ packs, activePackId, onSelectPack }) {
  return (
    <div className="sticker-pack-tabs" role="tablist" aria-label="Sticker packs">
      {packs.map((pack) => (
        <button
          key={pack.id}
          role="tab"
          aria-selected={activePackId === pack.id}
          className={activePackId === pack.id ? 'active' : ''}
          onClick={() => onSelectPack(pack.id)}
        >
          {pack.label}
        </button>
      ))}
    </div>
  );
}

export default StickerPackTabs;
