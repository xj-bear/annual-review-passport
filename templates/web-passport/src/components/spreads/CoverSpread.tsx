import React, { useState } from 'react';
import { REVIEW_DATA } from '../../data/reviewData';

interface CoverSpreadProps {
  onOpen: () => void;
}

const EMBLEM_ROWS = [
  '00000111111111111000',
  '00011111111111111100',
  '00111111111111111110',
  '00111111111111111110',
  '00111111111111111000',
  '00111111111111000000',
  '00011111111000000000',
  '00000000000000000000',
  '00000000011111111000',
  '00000011111111111100',
  '00011111111111111110',
  '00111111111111111110',
  '00111111111111111110',
  '00111111111111111100',
  '00011111111111111000',
];

export const CoverSpread: React.FC<CoverSpreadProps> = ({ onOpen }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });
  const { ownerName, year } = REVIEW_DATA.meta;
  const { kicker, titleLines, tagline } = REVIEW_DATA.cover;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
  };

  return (
    <div
      onClick={onOpen}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      role="button"
      tabIndex={0}
      aria-label={`点击翻开${ownerName}的 ${year} 年总结`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className="leather-cover"
      style={{
        cursor: 'pointer',
        transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 0.5s ease' : 'transform 0.1s ease-out',
        padding: '30px 30px 28px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div className="leather-grain-overlay" />
      <div className="leather-spine-groove" />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.09) 0%, transparent 48%)`,
          transition: 'background 0.15s ease-out',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.16em',
            color: 'rgba(219, 227, 240, 0.72)',
          }}
        >
          {kicker}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.12em',
            color: 'rgba(219, 227, 240, 0.8)',
          }}
        >
          {year}
        </span>
      </div>

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginTop: -8 }}>
        <h1
          className="foil-text"
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: 44,
            lineHeight: 1.06,
            letterSpacing: '0.06em',
          }}
        >
          {titleLines[0]}
          <br />
          {titleLines[1] ?? ''}
        </h1>
        <p
          style={{
            position: 'relative',
            display: 'inline-block',
            margin: '10px 0 0',
            fontFamily: 'var(--font-serif)',
            fontSize: 12.5,
            color: 'rgba(219, 227, 240, 0.88)',
            letterSpacing: '0.04em',
          }}
        >
          {tagline}
        </p>
      </div>

      <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
        <svg width="220" height="166" viewBox="0 0 200 150" aria-hidden="true">
          <defs>
            <linearGradient id="foilDotGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9aa8c4" />
              <stop offset="45%" stopColor="#f2f6fd" />
              <stop offset="70%" stopColor="#c5d0e4" />
              <stop offset="100%" stopColor="#8595b5" />
            </linearGradient>
          </defs>
          {EMBLEM_ROWS.map((row, r) =>
            row.split('').map((cell, c) =>
              cell === '1' ? (
                <circle
                  key={`${r}-${c}`}
                  cx={c * 10 + 5}
                  cy={r * 10 + 5}
                  r={3.7}
                  fill="url(#foilDotGrad)"
                  opacity={0.78 + ((r + c) % 3) * 0.08}
                />
              ) : null
            )
          )}
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            padding: '4px 16px',
            borderRadius: 999,
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            letterSpacing: '0.24em',
            color: 'rgba(229, 236, 248, 0.94)',
            fontWeight: 700,
          }}
        >
          {ownerName}
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 11,
            color: 'rgba(219, 227, 240, 0.56)',
            letterSpacing: '0.08em',
          }}
        >
          点击封面翻开 →
        </div>
      </div>
    </div>
  );
};
