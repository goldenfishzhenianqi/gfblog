type FishMarkProps = {
  className?: string;
};

export function FishMark({ className }: FishMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 34 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 12c3.9-5.4 10.9-6.4 16.6-2.5l7.8-5-2 7.5 2 7.5-7.8-5C13.4 18.4 6.4 17.4 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="9.1" cy="10.6" r="1.1" fill="currentColor" />
      <path
        d="M14.1 9.5c1.3 1.6 1.4 3.4.2 5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
