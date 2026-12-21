import React from 'react';

const iconProps = (className = 'icon') => ({
  className,
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
});

export const LogoIcon = () => (
  <svg
    className="logo-mark"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3L3 8l9 5 9-5-9-5z" />
    <path d="M3 16l9 5 9-5" />
    <path d="M3 12l9 5 9-5" />
  </svg>
);

export const GridIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

export const NetworkIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="9" y="3" width="6" height="5" rx="1" />
    <rect x="2" y="16" width="6" height="5" rx="1" />
    <rect x="16" y="16" width="6" height="5" rx="1" />
    <path d="M12 8v4M5 16v-2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
  </svg>
);

export const SendIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

export const HistoryIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const TerminalIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);

export const LockIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const PhoneIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="6" y="2" width="12" height="20" rx="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </svg>
);

export const AntennaIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M12 12v9" />
    <path d="M9 21h6" />
    <circle cx="12" cy="10" r="2" />
    <path d="M7.5 5.5a6.5 6.5 0 0 1 9 0" />
    <path d="M4.5 2.5a10.5 10.5 0 0 1 15 0" />
  </svg>
);

export const InfoIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="11" x2="12" y2="16" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

export const ArrowRightIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const RefreshIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
    <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M3 21v-5h5" />
  </svg>
);

export const UploadIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M12 16V4" />
    <path d="M7 9l5-5 5 5" />
    <path d="M4 20h16" />
  </svg>
);

export const RotateCcwIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const TrashIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M4 7h16" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
    <path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
  </svg>
);

export const ChevronDownIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const PanelLeftCloseIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    <path d="M15 10l-2 2 2 2" />
  </svg>
);

export const PanelLeftOpenIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    <path d="M13 10l2 2-2 2" />
  </svg>
);
