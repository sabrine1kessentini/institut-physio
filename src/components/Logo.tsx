/**
 * Logo provisoire du centre.
 * TODO : remplacer par le vrai logo. Le plus simple : déposer le fichier
 * dans /public (ex. /public/logo.svg) et remplacer <LogoMark /> par
 * <Image src="/logo.svg" alt="" width={44} height={44} />.
 */
export function LogoMark({ className = "h-11 w-11", light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="15" fill={light ? "#1d4a50" : "#0b2e33"} />
      <path
        d="M17 37V13h8.5a7.5 7.5 0 0 1 0 15H17"
        fill="none"
        stroke="#8ee3c8"
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34.5" cy="34.5" r="4" fill="#ff6b4a" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark light={light} />
      <span
        className={`font-display text-[1.15rem] leading-tight font-bold tracking-tight ${light ? "text-cream" : "text-ink"}`}
      >
        Centre Institut Physio
      </span>
    </span>
  );
}
