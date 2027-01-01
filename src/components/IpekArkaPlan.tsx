import './IpekArkaPlan.css';

export function IpekArkaPlan() {
  return (
    <div className="hb-silk-bg" aria-hidden="true">
      <svg
        className="hb-silk-svg"
        viewBox="0 0 1280 920"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="hb-silk-g1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6E4332" stopOpacity="0.36" />
            <stop offset="50%" stopColor="#ECBC9F" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#241713" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hb-silk-g2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C58B6E" stopOpacity="0.24" />
            <stop offset="50%" stopColor="#5A3427" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#150F0D" stopOpacity="0" />
          </linearGradient>
          <filter id="hb-silk-blur" x="-20%" y="-30%" width="140%" height="160%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Saten dalga bandı 1 */}
        <path
          className="hb-silk-wave hb-silk-wave--1"
          d="M-160 320 C180 240, 420 420, 640 340 C860 260, 1080 400, 1440 310 L1440 520 C1080 600, 860 460, 640 540 C420 620, 180 480, -160 560 Z"
          fill="url(#hb-silk-g1)"
          filter="url(#hb-silk-blur)"
        />

        {/* Saten dalga bandı 2 */}
        <path
          className="hb-silk-wave hb-silk-wave--2"
          d="M-160 520 C160 440, 400 620, 640 530 C880 440, 1100 580, 1440 500 L1440 720 C1100 800, 880 660, 640 750 C400 840, 160 680, -160 760 Z"
          fill="url(#hb-silk-g2)"
          filter="url(#hb-silk-blur)"
        />

        {/* Gül altın ipek kontur çizgisi 1 */}
        <path
          className="hb-silk-line hb-silk-line--1"
          d="M-120 280 C220 200, 460 380, 700 300 C940 220, 1140 360, 1420 270"
          stroke="rgba(236,188,159,0.22)"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Gül altın ipek kontur çizgisi 2 */}
        <path
          className="hb-silk-line hb-silk-line--2"
          d="M-120 460 C240 380, 480 540, 720 460 C960 380, 1160 500, 1420 430"
          stroke="rgba(236,188,159,0.10)"
          strokeWidth="0.8"
          fill="none"
        />

        {/* Gül altın ipek kontur çizgisi 3 */}
        <path
          className="hb-silk-line hb-silk-line--3"
          d="M-120 640 C200 560, 440 720, 680 640 C920 560, 1120 680, 1420 610"
          stroke="rgba(236,188,159,0.16)"
          strokeWidth="1"
          fill="none"
        />
      </svg>

      <div className="hb-silk-vignette" />
    </div>
  );
}
