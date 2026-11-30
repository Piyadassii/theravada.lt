interface TheravadaLogoProps {
  className?: string;
  variant?: 'bodhi-palm' | 'lotus-sutta';
}

export function TheravadaLogo({
  className = 'h-8 w-8',
  variant = 'lotus-sutta',
}: TheravadaLogoProps) {
  if (variant === 'lotus-sutta') {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <circle
          cx="20"
          cy="20"
          r="18.25"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1"
        />
        <path
          d="M7.5 27.5C7.5 22.8 11.8 20.5 20 23.2C28.2 20.5 32.5 22.8 32.5 27.5"
          stroke="var(--wine)"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 30.8C12.8 28.4 16.8 28.8 20 31.2C23.2 28.8 27.2 28.4 31.5 30.8"
          stroke="var(--wine)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.7"
        />
        <path
          d="M20 20.8C16.2 19.6 13.2 16.4 12.8 12.2C16.4 12.8 18.9 15.6 20 20.8Z"
          fill="var(--wine)"
          fillOpacity="0.22"
          stroke="var(--wine)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M20 20.8C23.8 19.6 26.8 16.4 27.2 12.2C23.6 12.8 21.1 15.6 20 20.8Z"
          fill="var(--wine)"
          fillOpacity="0.22"
          stroke="var(--wine)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M20 7.2C22.4 10.6 23.2 15.4 20 20.8C16.8 15.4 17.6 10.6 20 7.2Z"
          fill="#C28538"
          className="dark:fill-[#E0A85C]"
        />
        <path
          d="M20 7.2C22.4 10.6 23.2 15.4 20 20.8C16.8 15.4 17.6 10.6 20 7.2Z"
          stroke="var(--wine)"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Option 2: Palm-Leaf Manuscript (Ola) & Bodhi Leaf
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle outer halo */}
      <circle
        cx="20"
        cy="20"
        r="18.25"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1"
      />

      {/* Bodhi Leaf (Ficus religiosa) with characteristic tapered tip */}
      <path
        d="M20 5.4C20.5 7.4 21.5 9.1 23.8 10.9C26.5 13 27.9 15.6 27.3 18.4C26.8 20.9 24.4 22.3 21.6 22.1C20.9 22 20.4 21.7 20 21.3C19.6 21.7 19.1 22 18.4 22.1C15.6 22.3 13.2 20.9 12.7 18.4C12.1 15.6 13.5 13 16.2 10.9C18.5 9.1 19.5 7.4 20 5.4Z"
        fill="var(--wine)"
        fillOpacity="0.18"
        stroke="var(--wine)"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Bodhi leaf central midrib & veins in warm saffron/gold */}
      <path
        d="M20 9.2V23.8"
        stroke="#C28538"
        className="dark:stroke-[#E0A85C]"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M20 15.2L16.3 13.5M20 18.2L15.6 16.6M20 15.2L23.7 13.5M20 18.2L24.4 16.6"
        stroke="#C28538"
        className="dark:stroke-[#E0A85C]"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Primary Palm-Leaf Manuscript (Ola / Tipiṭaka folio) */}
      <rect
        x="6.5"
        y="24.8"
        width="27"
        height="6.2"
        rx="2.6"
        fill="var(--paper)"
        stroke="var(--wine)"
        strokeWidth="1.55"
      />

      {/* Traditional twin binding cord holes */}
      <circle
        cx="13.2"
        cy="27.9"
        r="1.25"
        fill="#C28538"
        className="dark:fill-[#E0A85C]"
      />
      <circle
        cx="26.8"
        cy="27.9"
        r="1.25"
        fill="#C28538"
        className="dark:fill-[#E0A85C]"
      />

      {/* Subtle inscribed text line between binding holes */}
      <path
        d="M16.5 27.9H23.5"
        stroke="var(--wine)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />

      {/* Stacked palm leaves underneath */}
      <path
        d="M8.5 33.4H31.5"
        stroke="var(--wine)"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M10.5 35.6H29.5"
        stroke="var(--wine)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.42"
      />
    </svg>
  );
}
