export function ToastIcon({ name }: { name: string }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (name) {
    case 'check':
      return (
        <svg {...common}>
          <path d="M4 10.5l3.8 3.8L16 6" />
        </svg>
      )
    case 'warning':
      return (
        <svg {...common}>
          <path d="M10 3.5l8 14H2l8-14z" />
          <path d="M10 8.5v3.2" />
          <circle cx="10" cy="14.4" r="0.15" fill="currentColor" />
        </svg>
      )
    case 'cross':
      return (
        <svg {...common}>
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      )
    case 'info':
    default:
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="7.5" />
          <path d="M10 9.2v4.6" />
          <circle cx="10" cy="6.4" r="0.15" fill="currentColor" />
        </svg>
      )
  }
}
