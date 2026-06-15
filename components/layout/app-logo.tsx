/**
 * MedEase brand logo — a stethoscope-inspired medical icon.
 * Clean monochrome design that works on both light and dark backgrounds.
 */
export function AppLogoIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Stethoscope tubing */}
      <path
        d="M6 4v5a6 6 0 0 0 12 0V4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Earpieces */}
      <circle cx="6" cy="3.5" r="1.5" fill="currentColor" />
      <circle cx="18" cy="3.5" r="1.5" fill="currentColor" />
      {/* Chest piece connector */}
      <path
        d="M12 15v3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Chest piece (diaphragm) */}
      <circle cx="12" cy="20" r="2.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="20" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** Full brand mark: icon + wordmark. */
export function AppLogo({ size = "default" }: { size?: "default" | "large" }) {
  const iconSize = size === "large" ? "h-7 w-7" : "h-5 w-5";
  const boxSize = size === "large" ? "h-11 w-11" : "h-9 w-9";
  const textSize = size === "large" ? "text-xl" : "text-lg";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex ${boxSize} items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm`}
      >
        <AppLogoIcon className={iconSize} />
      </div>
      <span className={`${textSize} font-bold text-foreground tracking-tight`}>
        Med<span className="text-primary">Ease</span>
      </span>
    </div>
  );
}
