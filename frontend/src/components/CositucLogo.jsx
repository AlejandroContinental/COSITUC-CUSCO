import React from 'react';

export function CositucLogo({ size = 38, showSubtitle = true, inverted = false }) {
  const strokeColor = inverted ? "#ffffff" : "#1e293b";
  const textColor = inverted ? "#ffffff" : "#0f172a";
  const subColor = inverted ? "#94a3b8" : "#64748b";

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
      <svg width={size} height={size} viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Montaña estilizada y muralla inca lítica */}
        <path d="M10 70 L38 22 L52 42 L66 12 L92 70 Z" stroke={strokeColor} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        {/* Piedras incas / Puerta trapezoidal */}
        <path d="M42 70 L42 50 L58 50 L58 70" fill={strokeColor} />
        <rect x="44" y="38" width="12" height="6" rx="1" fill={strokeColor} />
        <rect x="36" y="45" width="8" height="4" rx="1" fill={strokeColor} />
        <rect x="56" y="45" width="8" height="4" rx="1" fill={strokeColor} />
      </svg>
      <div>
        <div style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          fontSize: size * 0.44,
          letterSpacing: '-0.03em',
          color: textColor,
          lineHeight: 1.1
        }}>
          COSITUC
        </div>
        {showSubtitle && (
          <div style={{
            fontSize: Math.max(9, size * 0.22),
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: subColor,
            lineHeight: 1
          }}>
            Boletos Turísticos del Cusco
          </div>
        )}
      </div>
    </div>
  );
}

export function SiteIllustration({ type, height = 75 }) {
  const stroke = "#475569";
  const fill = "#f8fafc";

  if (type === "sacsayhuaman" || type === "fortaleza") {
    return (
      <svg height={height} viewBox="0 0 180 90" fill="none" style={{ maxWidth: '100%' }}>
        {/* Muralla megalítica en zigzag */}
        <path d="M10 80 L30 50 L50 80 L75 45 L105 80 L135 40 L165 80 Z" stroke={stroke} strokeWidth="3" fill="#f1f5f9" strokeLinejoin="round" />
        {/* Bloques de piedra ciclópeos */}
        <rect x="25" y="55" width="22" height="14" rx="2" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="49" y="52" width="28" height="17" rx="2" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="80" y="48" width="30" height="21" rx="2" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="112" y="45" width="26" height="24" rx="2" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="35" y="70" width="35" height="12" rx="1" stroke={stroke} strokeWidth="2" fill="#e2e8f0" />
        <rect x="75" y="70" width="40" height="12" rx="1" stroke={stroke} strokeWidth="2" fill="#e2e8f0" />
      </svg>
    );
  }

  if (type === "ollantaytambo" || type === "andenes") {
    return (
      <svg height={height} viewBox="0 0 180 90" fill="none" style={{ maxWidth: '100%' }}>
        {/* Terrazas escalonadas / Templo del Sol */}
        <path d="M20 82 L160 82" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        <path d="M35 68 L145 68 L140 82 L40 82 Z" stroke={stroke} strokeWidth="2.5" fill="#f1f5f9" />
        <path d="M50 54 L130 54 L125 68 L55 68 Z" stroke={stroke} strokeWidth="2.5" fill="#f8fafc" />
        <path d="M65 40 L115 40 L110 54 L70 54 Z" stroke={stroke} strokeWidth="2.5" fill="#ffffff" />
        {/* 6 monolitos superiores */}
        <rect x="74" y="24" width="7" height="16" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="83" y="24" width="7" height="16" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="92" y="24" width="7" height="16" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <rect x="101" y="24" width="7" height="16" stroke={stroke} strokeWidth="2" fill="#ffffff" />
      </svg>
    );
  }

  if (type === "moray" || type === "circulos") {
    return (
      <svg height={height} viewBox="0 0 180 90" fill="none" style={{ maxWidth: '100%' }}>
        {/* Terrazas circulares concéntricas */}
        <ellipse cx="90" cy="48" rx="75" ry="32" stroke={stroke} strokeWidth="2.5" fill="#f1f5f9" />
        <ellipse cx="90" cy="49" rx="55" ry="23" stroke={stroke} strokeWidth="2" fill="#ffffff" />
        <ellipse cx="90" cy="50" rx="36" ry="15" stroke={stroke} strokeWidth="2" fill="#f8fafc" />
        <ellipse cx="90" cy="51" rx="18" ry="7" stroke={stroke} strokeWidth="2" fill="#e2e8f0" />
      </svg>
    );
  }

  // Pisac / montaña
  return (
    <svg height={height} viewBox="0 0 180 90" fill="none" style={{ maxWidth: '100%' }}>
      {/* Montaña y andenería colgada */}
      <path d="M15 82 L55 35 L85 55 L130 25 L165 82 Z" stroke={stroke} strokeWidth="2.5" fill="#f8fafc" strokeLinejoin="round" />
      <path d="M115 45 L145 45 L140 55 L110 55 Z" stroke={stroke} strokeWidth="2" fill="#ffffff" />
      <path d="M100 57 L155 57 L150 67 L95 67 Z" stroke={stroke} strokeWidth="2" fill="#f1f5f9" />
      <path d="M85 69 L165 69" stroke={stroke} strokeWidth="2" />
      <rect x="122" y="32" width="10" height="10" stroke={stroke} strokeWidth="2" fill="#ffffff" />
    </svg>
  );
}
