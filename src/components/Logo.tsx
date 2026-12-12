/** Wordmark glyph: a plain dial with a burgundy hand. */
export function LogoMark({ size = 36 }: { size?: number; spinning?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 text-ink">
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={32 + 22 * Math.sin(a)} y1={32 - 22 * Math.cos(a)} x2={32 + 25 * Math.sin(a)} y2={32 - 25 * Math.cos(a)} stroke="currentColor" strokeWidth={i % 3 === 0 ? 2 : 1} />;
      })}
      <line x1="32" y1="32" x2="45" y2="17" stroke="#790b13" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="4" fill="currentColor" />
    </svg>
  );
}
