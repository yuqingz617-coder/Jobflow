export default function WaveBackground() {
  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="none"
      >
        {/* 第一层 */}
        <path
          d="M0 0h1440v160C1200 120 950 170 700 180S300 160 0 170V0z"
          fill="url(#w1)"
        />
        {/* 第二层 */}
        <path
          d="M0 30c200 40 420 70 700 75s520-22 740 10V0H0z"
          fill="url(#w2)"
        />
        {/* 第三层 */}
        <path
          d="M0 80c220 30 450 55 720 50S1220 65 1440 85V0H0z"
          fill="url(#w3)"
        />
        {/* 第四层 */}
        <path
          d="M0 140c240 20 480 40 720 35s500-25 720 20V0H0z"
          fill="url(#w4)"
        />
        {/* 第五层 — 最淡，过渡到背景 */}
        <path
          d="M0 200c260 14 500 28 740 22s470-18 700 22V0H0z"
          fill="url(#w5)"
        />
        <defs>
          <linearGradient id="w1" x1="720" y1="0" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f5e0a0" stopOpacity="0.5" />
            <stop offset="50%" stopColor="#f5e0a0" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f5e0a0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="w2" x1="720" y1="0" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8e8b8" stopOpacity="0.4" />
            <stop offset="45%" stopColor="#f8e8b8" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#f8e8b8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="w3" x1="720" y1="0" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#faf0d4" stopOpacity="0.35" />
            <stop offset="40%" stopColor="#faf0d4" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#faf0d4" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="w4" x1="720" y1="0" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fcf6e8" stopOpacity="0.25" />
            <stop offset="35%" stopColor="#fcf6e8" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#fcf6e8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="w5" x1="720" y1="0" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fdfaf2" stopOpacity="0.18" />
            <stop offset="30%" stopColor="#fdfaf2" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#fdfaf2" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
