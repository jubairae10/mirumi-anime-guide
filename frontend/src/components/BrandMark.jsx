export default function BrandMark({ compact = false }) {
  return (
    <span className="brand-mark" aria-label="MIRUMI">
      <span className="brand-glyph" aria-hidden="true">
        <span className="brand-glyph-core" />
        <span className="brand-glyph-orbit orbit-a" />
        <span className="brand-glyph-orbit orbit-b" />
      </span>
      {!compact && (
        <span className="brand-word-wrap">
          <span className="brand-word">MIRUMI</span>
          <span className="brand-tagline">ANIME, INTELLIGENTLY</span>
        </span>
      )}
    </span>
  )
}
