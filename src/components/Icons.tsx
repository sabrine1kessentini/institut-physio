import type { SVGProps } from "react";
import type { IconName } from "@/lib/services";

type P = SVGProps<SVGSVGElement>;

const base = (props: P) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export const ArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = (p: P) => (
  <svg {...base(p)}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Phone = (p: P) => (
  <svg {...base(p)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
);
export const Clock = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Pin = (p: P) => (
  <svg {...base(p)}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const Check = (p: P) => (
  <svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const Calendar = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);
export const Menu = (p: P) => (
  <svg {...base(p)}><path d="M4 8h16M4 16h16" /></svg>
);
export const Close = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const Plus = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
);
export const Sparkle = (p: P) => (
  <svg {...base(p)}><path d="M12 3c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z" /></svg>
);
export const Heart = (p: P) => (
  <svg {...base(p)}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" /></svg>
);
export const Shield = (p: P) => (
  <svg {...base(p)}><path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const Target = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></svg>
);
export const Chat = (p: P) => (
  <svg {...base(p)}><path d="M4 18.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7.5L4 18.5Z" /><path d="M8 9h8M8 12.5h5" /></svg>
);

export const Star = (p: P) => (
  <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2.8 14.7 8.6l6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7L12 2.8Z" />
  </svg>
);

export const Whatsapp = (p: P) => (
  <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);

export const Instagram = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></svg>
);
export const Facebook = (p: P) => (
  <svg {...base(p)}><path d="M14 21v-7.5h2.6l.4-3H14V8.8c0-.9.3-1.5 1.5-1.5H17V4.6A20 20 0 0 0 14.8 4.5c-2.2 0-3.8 1.4-3.8 3.9v2.1H8.5v3H11V21" /></svg>
);

/* ---------- Icônes des soins ---------- */
const serviceIcons: Record<IconName, (p: P) => React.ReactElement> = {
  bone: (p) => (
    <svg {...base(p)}><path d="M8.5 15.5 15.5 8.5M7 13a2.5 2.5 0 1 0-1.8 4.3A2.5 2.5 0 1 0 11 18.8M17 11a2.5 2.5 0 1 0 1.8-4.3A2.5 2.5 0 1 0 13 5.2" /></svg>
  ),
  spine: (p) => (
    <svg {...base(p)}><rect x="9" y="2.5" width="6" height="3.5" rx="1.5" /><rect x="8.5" y="8" width="7" height="3.5" rx="1.5" /><rect x="8.5" y="13.5" width="7" height="3.5" rx="1.5" /><rect x="9" y="19" width="6" height="2.5" rx="1.2" /></svg>
  ),
  run: (p) => (
    <svg {...base(p)}><circle cx="15" cy="4.5" r="2" /><path d="m7 21 3.5-6 3 2.5V22M6 11l3.5-3.5L14 9l2.5 3.5H20M10.5 15 13 9.5" /></svg>
  ),
  scalpel: (p) => (
    <svg {...base(p)}><path d="M3 21 14 10l3 3c-3 4-7.5 6.5-14 8ZM14 10l5.5-5.5a2 2 0 0 1 2.8 2.8L17 13" /></svg>
  ),
  hand: (p) => (
    <svg {...base(p)}><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5v-6a1.5 1.5 0 0 1 3 0V11M14 11V6.5a1.5 1.5 0 0 1 3 0v7.5a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2l-2.5-3a1.6 1.6 0 0 1 2.3-2.2L8 15.5V12" /></svg>
  ),
  brain: (p) => (
    <svg {...base(p)}><path d="M12 5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 7.5a3.2 3.2 0 0 0 .4 5.5A3.5 3.5 0 0 0 9 18.5a3 3 0 0 0 3 2V5ZM12 5a3 3 0 0 1 5.6-1.2A3 3 0 0 1 20 7.5a3.2 3.2 0 0 1-.4 5.5 3.5 3.5 0 0 1-4.6 5.5 3 3 0 0 1-3 2" /></svg>
  ),
  baby: (p) => (
    <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M9 10.5h.01M15 10.5h.01M9.5 14.5a3.5 3.5 0 0 0 5 0M12 3.5c-1.5 1.5-1 3 .5 3" /></svg>
  ),
  lotus: (p) => (
    <svg {...base(p)}><path d="M12 20c-4 0-8-2-9-6 3 0 6 1 9 6Zm0 0c4 0 8-2 9-6-3 0-6 1-9 6Zm0 0c-3-3-3.5-8 0-13 3.5 5 3 10 0 13Z" /></svg>
  ),
  wave: (p) => (
    <svg {...base(p)}><path d="M2 12h3l2-5 3 10 3-12 3 10 2-3h4" /></svg>
  ),
  drop: (p) => (
    <svg {...base(p)}><path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></svg>
  ),
};

export function ServiceIcon({ name, ...p }: P & { name: IconName }) {
  const I = serviceIcons[name];
  return <I {...p} />;
}
