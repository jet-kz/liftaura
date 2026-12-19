/**
 * The site's one highlight idea: a word lifted off the baseline with a
 * hand-drawn upward stroke under it, a nod to the name *Lift*aura.
 * Use sparingly, at most once per screen.
 */
export default function Lifted({ children }: { children: React.ReactNode }) {
  return (
    <span className="lifted">
      <span className="lifted-word">{children}</span>
      <svg className="lifted-mark" viewBox="0 0 120 16" preserveAspectRatio="none" aria-hidden focusable="false">
        <path pathLength={1} d="M3 13 C 30 12, 62 10, 92 6 S 113 3, 117 2" />
      </svg>
    </span>
  );
}
