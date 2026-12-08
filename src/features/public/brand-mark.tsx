/** K1 logo key: black plate with the "DR" initials in mono (proposal). */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`k1-logo ${className}`}>
      DR
    </span>
  );
}
