export function BusinessSkeleton() {
  return (
    <div className="hb-skel-page" aria-busy="true" aria-label="İşletme sayfası yükleniyor">
      <div className="hb-skel hb-skel-cover" />

      <div className="hb-skel-head">
        <div className="hb-skel hb-skel-avatar" />
        <div className="hb-skel-lines">
          <div className="hb-skel hb-skel-line w-lg" />
          <div className="hb-skel hb-skel-line w-md" />
        </div>
      </div>

      <div className="hb-skel-actions">
        <div className="hb-skel hb-skel-btn" />
        <div className="hb-skel hb-skel-btn" />
      </div>

      <div className="hb-skel hb-skel-card" />
      <div className="hb-skel hb-skel-card" />
      <div className="hb-skel hb-skel-card" />
    </div>
  );
}

export function AnimatedCheck({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      className={`hb-check-svg ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="hb-check-path"
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
