'use client'

// Purely decorative — a magnifier sweeps down a stylized ledger page, echoing
// the product's own traceability interaction, while a few dollar marks drift
// upward and fade. Respects prefers-reduced-motion via the global override.
export function TaxLedgerAnimation() {
  const lineWidths = [70, 55, 62, 48, 66, 40]
  return (
    <div className="relative mx-auto flex h-80 w-full max-w-[220px] items-center justify-center">
      <svg viewBox="0 0 200 260" className="h-full w-full overflow-visible">
        {/* page */}
        <rect x="20" y="15" width="160" height="230" rx="8" fill="#FFFFFF" stroke="#EFEDE8" strokeWidth="2" />
        <rect x="20" y="15" width="160" height="34" rx="8" fill="#E7ECF3" />
        <circle cx="38" cy="32" r="6" fill="#1F3A5F" />
        <rect x="52" y="27" width="60" height="4" rx="2" fill="#1F3A5F" opacity="0.5" />
        <rect x="52" y="35" width="40" height="4" rx="2" fill="#1F3A5F" opacity="0.3" />

        {/* ledger lines */}
        {lineWidths.map((w, i) => (
          <rect key={i} x="38" y={70 + i * 30} width={w} height="7" rx="3" fill="#EFEDE8" />
        ))}

        {/* scanning group: highlight + magnifier, animated together */}
        <g className="anim-scan">
          <rect x="34" y="66" width="90" height="15" rx="4" fill="#6552A3" opacity="0.16" />
          <g transform="translate(132, 62)">
            <circle cx="0" cy="0" r="11" fill="none" stroke="#6552A3" strokeWidth="3" />
            <line x1="8" y1="8" x2="16" y2="16" stroke="#6552A3" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* floating currency marks */}
        <text x="152" y="150" className="anim-float-1" fill="#2F6B4F" fontSize="16" fontWeight="600">$</text>
        <text x="30" y="190" className="anim-float-2" fill="#2F6B4F" fontSize="13" fontWeight="600">$</text>
        <text x="160" y="210" className="anim-float-3" fill="#2F6B4F" fontSize="14" fontWeight="600">$</text>
      </svg>
    </div>
  )
}
