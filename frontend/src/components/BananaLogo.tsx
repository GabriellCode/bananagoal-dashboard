interface BananaLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  onClick?: () => void;
}

export function BananaIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M30.5 7.5C29.8 6.8 28.4 7.3 28.2 8.4C27.2 15.1 22.8 22.4 14.9 26.2C11.7 27.7 8.5 28.2 6.5 28.1C5.4 28.1 4.7 29.4 5.5 30.2C9.6 34.1 17.5 34.9 24.4 30.8C32.2 26.1 35.1 16.5 32.6 9.8C32.3 9 31.4 8.2 30.5 7.5Z"
        fill="#FACC15"
        stroke="#141414"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29.4 8.2L31.4 5.5"
        stroke="#141414"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M15.5 28.7C21.6 26.9 27.1 21.5 29.5 14.8"
        stroke="#FFFDF5"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function BananaLogo({ variant = 'dark', compact = false, onClick }: BananaLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#141414]';
  const dotColor = variant === 'light' ? 'text-[#FCE24C]' : 'text-[#141414]';

  const content = (
    <span className="inline-flex items-center gap-2 select-none">
      <BananaIcon className={compact ? 'w-7 h-7' : 'w-8 h-8'} />
      {!compact && (
        <span className={`font-extrabold tracking-tight text-xl leading-none ${textColor}`}>
          BananaGoal<span className={`${dotColor} ml-0.5`}>.</span>
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141414] rounded-lg"
      >
        {content}
      </button>
    );
  }

  return content;
}
