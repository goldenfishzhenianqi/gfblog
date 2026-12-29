type IconProps = {
  className?: string;
};

const shared = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

export function SunIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" />
    </svg>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.8 8.8 0 1 0 10.8 10.8Z" />
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.2 4.2" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <path d="M3 12h17M14 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <path d="M21 12H4M10 6l-6 6 6 6" />
    </svg>
  );
}

export function RssIcon({ className }: IconProps) {
  return (
    <svg className={className} {...shared}>
      <circle cx="6" cy="18" r="1.2" fill="currentColor" stroke="none" />
      <path d="M4.8 11.2a8 8 0 0 1 8 8M4.8 6.4a12.8 12.8 0 0 1 12.8 12.8" />
    </svg>
  );
}
