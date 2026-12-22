/** Brand icons: 1.75 px stroke, rounded, outline only, 24 px grid. */
type P = { className?: string; title?: string };

function Svg({ className = "h-6 w-6", title, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

export const HardwareIcon = (p: P) => (
  <Svg {...p}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
    <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
  </Svg>
);
export const SoftwareIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M3 8.5h18M8.5 12.5 6.5 14.5l2 2M15.5 12.5l2 2-2 2M13 12l-2 5" />
  </Svg>
);
export const AiIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <circle cx="5" cy="6" r="1.75" />
    <circle cx="19" cy="6" r="1.75" />
    <circle cx="5" cy="18" r="1.75" />
    <circle cx="19" cy="18" r="1.75" />
    <path d="m6.4 7.2 3.3 2.9M17.6 7.2l-3.3 2.9M6.4 16.8l3.3-2.9M17.6 16.8l-3.3-2.9" />
  </Svg>
);
export const ResearchIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 3h6M10 3v6.5L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L14 9.5V3" />
    <path d="M7.5 15h9" />
  </Svg>
);
export const LockIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" />
  </Svg>
);
export const RadarIcon = (p: P) => (
  <Svg {...p}>
    <path d="M3 19a9 9 0 0 1 18 0M6.5 19a5.5 5.5 0 0 1 11 0M10 19a2 2 0 0 1 4 0" />
    <path d="M12 19 17.5 11" />
    <path d="M3 19h18" />
  </Svg>
);
export const SeatIcon = (p: P) => (
  <Svg {...p}>
    <path d="M7 4h10v8H7zM5 12h14v3H5zM7 15v5M17 15v5" />
  </Svg>
);
export const EyeIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 3a9 9 0 1 1 0 18H4.5A1.5 1.5 0 0 1 3 19.5V12a9 9 0 0 1 9-9Z" />
    <path d="M3 12c4.5-6 13.5-6 18 0-4.5 6-13.5 6-18 0Z" />
    <circle cx="12" cy="12" r="2" />
  </Svg>
);
export const MailIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </Svg>
);
export const ArrowRight = (p: P) => (
  <Svg {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);
export const ArrowLeft = (p: P) => (
  <Svg {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Svg>
);
export const DownloadIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Svg>
);
export const SunIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </Svg>
);
export const MoonIcon = (p: P) => (
  <Svg {...p}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
  </Svg>
);

export const projectIcons = {
  hardware: HardwareIcon,
  software: SoftwareIcon,
  ai: AiIcon,
  research: ResearchIcon,
};
export const productIcons = { lock: LockIcon, radar: RadarIcon, seat: SeatIcon, eye: EyeIcon };
