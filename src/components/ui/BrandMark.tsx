export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M18 3L5 8.2V17.4C5 25.3 10.6 31.7 18 33.8C25.4 31.7 31 25.3 31 17.4V8.2L18 3Z"
        fill="#183B29"
      />
      <path
        d="M24.2 11.4C17.8 11.4 12.6 15.8 12.6 22.1C12.6 23.1 12.8 24 12.8 24C12.8 24 13.7 24.2 14.7 24.2C21 24.2 25.4 19 25.4 12.6C25.4 11.9 24.9 11.4 24.2 11.4Z"
        fill="#DDE8C9"
      />
      <path
        d="M12.8 24L19.8 17"
        stroke="#183B29"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
