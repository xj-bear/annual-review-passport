import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { REVIEW_DATA } from '../../data/reviewData';

interface BlessingLotDrawerProps {
  compact?: boolean;
}

function buildShuffledDeck(length: number, avoidFirst?: number): number[] {
  const deck = Array.from({ length }, (_, i) => i);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (avoidFirst !== undefined && deck.length > 1 && deck[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (deck.length - 1));
    [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
  }
  return deck;
}

export const BlessingLotDrawer: React.FC<BlessingLotDrawerProps> = ({ compact = false }) => {
  const fortunes = REVIEW_DATA.backCover.eggFortunes;
  const nextYear = REVIEW_DATA.meta.nextYear || '2027';
  const [shaking, setShaking] = useState(false);
  const [drawnIdx, setDrawnIdx] = useState<number | null>(null);
  const [drawCount, setDrawCount] = useState(0);
  const timerRef = useRef<number | null>(null);
  const deckRef = useRef<number[]>([]);
  const lastDrawnRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  if (!fortunes || fortunes.length === 0) return null;

  const handleDrawLot = () => {
    if (shaking) return;
    setShaking(true);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (deckRef.current.length === 0) {
        deckRef.current = buildShuffledDeck(fortunes.length, lastDrawnRef.current);
      }
      const next = deckRef.current.shift()!;
      lastDrawnRef.current = next;
      setDrawnIdx(next);
      setDrawCount((c) => c + 1);
      setShaking(false);
      timerRef.current = null;
    }, 620);
  };

  const currentFortune = drawnIdx !== null ? fortunes[drawnIdx] : null;
  const lotNum = drawnIdx !== null ? String(drawnIdx + 1).padStart(2, '0') : '01';
  const remainingCount = deckRef.current.length;

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? 10 : 12,
        padding: compact ? '4px 0' : '6px 0',
      }}
    >
      <button
        type="button"
        onClick={handleDrawLot}
        className={`lot-tube-btn ${shaking ? 'is-shaking' : ''}`}
        aria-label={currentFortune ? '再摇一签' : `摇签筒抽取 ${nextYear} 祝福签`}
        style={{
          border: 'none',
          background: 'transparent',
          padding: 0,
          cursor: shaking ? 'wait' : 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <svg
          width={currentFortune ? (compact ? 116 : 128) : compact ? 168 : 188}
          height={currentFortune ? (compact ? 110 : 122) : compact ? 156 : 174}
          viewBox="0 0 180 170"
          style={{ overflow: 'visible', transition: 'all 0.28s ease' }}
        >
          <defs>
            <linearGradient id="lotTubeGradTpl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c1d13" />
              <stop offset="28%" stopColor="#b83b24" />
              <stop offset="68%" stopColor="#9c2918" />
              <stop offset="100%" stopColor="#5e140c" />
            </linearGradient>
            <linearGradient id="lotRimGoldTpl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#b88424" />
              <stop offset="45%" stopColor="#f6d88a" />
              <stop offset="100%" stopColor="#9e6d18" />
            </linearGradient>
            <linearGradient id="lotStickGradTpl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7e7c0" />
              <stop offset="100%" stopColor="#d8b574" />
            </linearGradient>
          </defs>

          <g className={shaking ? 'lot-stick-jump' : ''}>
            <rect x="64" y="24" width="12" height="58" rx="4" transform="rotate(-14 70 53)" fill="url(#lotStickGradTpl)" stroke="#9e6d18" strokeWidth="1" />
            <rect x="64" y="24" width="12" height="14" rx="3" transform="rotate(-14 70 53)" fill="#b83b24" />
            <rect x="78" y="14" width="13" height="68" rx="4" transform="rotate(-5 84 48)" fill="url(#lotStickGradTpl)" stroke="#9e6d18" strokeWidth="1" />
            <rect x="78" y="14" width="13" height="15" rx="3" transform="rotate(-5 84 48)" fill="#d66939" />
            <rect x="94" y="18" width="13" height="64" rx="4" transform="rotate(6 100 50)" fill="url(#lotStickGradTpl)" stroke="#9e6d18" strokeWidth="1" />
            <rect x="94" y="18" width="13" height="14" rx="3" transform="rotate(6 100 50)" fill="#b83b24" />
            <rect x="108" y="28" width="12" height="54" rx="4" transform="rotate(15 114 55)" fill="url(#lotStickGradTpl)" stroke="#9e6d18" strokeWidth="1" />
            <rect x="108" y="28" width="12" height="13" rx="3" transform="rotate(15 114 55)" fill="#27346e" />
          </g>

          <ellipse cx="90" cy="154" rx="46" ry="8" fill="rgba(78, 42, 16, 0.22)" />
          <path d="M52 68 L128 68 L120 148 Q90 158 60 148 Z" fill="url(#lotTubeGradTpl)" stroke="#5e140c" strokeWidth="1.5" />
          <ellipse cx="90" cy="68" rx="38" ry="9" fill="#4f120b" stroke="url(#lotRimGoldTpl)" strokeWidth="4" />
          <path d="M55 82 Q90 92 125 82" fill="none" stroke="url(#lotRimGoldTpl)" strokeWidth="3.2" />
          <path d="M58 134 Q90 144 122 134" fill="none" stroke="url(#lotRimGoldTpl)" strokeWidth="3.2" />
          <circle cx="90" cy="111" r="19" fill="#fff7e2" stroke="url(#lotRimGoldTpl)" strokeWidth="2.4" />
          <text x="90" y="117" textAnchor="middle" fill="#9e2d1a" fontFamily="Noto Serif SC, serif" fontSize="22" fontWeight="900">
            签
          </text>
          <text x="90" y="102" textAnchor="middle" fill="#b88424" fontFamily="Space Mono, monospace" fontSize="5.4" fontWeight="700" letterSpacing="0.1em">
            {nextYear}
          </text>
        </svg>
      </button>

      {currentFortune ? (
        <div
          key={`${drawnIdx}-${drawCount}`}
          className="ink-pop-item"
          style={{
            width: '100%',
            background: 'linear-gradient(165deg, #fffdf4 0%, #f9ebd0 100%)',
            borderRadius: 12,
            border: '1.5px solid #c99738',
            boxShadow: 'inset 0 0 0 3px #fffdf4, inset 0 0 0 4px rgba(184, 59, 36, 0.25), 0 10px 22px rgba(118, 52, 22, 0.16)',
            padding: compact ? '12px 14px 10px' : '14px 16px 12px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span
              style={{
                background: 'linear-gradient(135deg, #c6432a 0%, #982515 100%)',
                color: '#fff2cf',
                fontFamily: 'var(--font-serif)',
                fontSize: 10.5,
                fontWeight: 700,
                padding: '2px 9px',
                borderRadius: 999,
                letterSpacing: '0.06em',
              }}
            >
              第 {lotNum} 签 · {currentFortune.tag}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.6, color: '#8f6218', fontWeight: 700 }}>
              本轮余 {remainingCount}/{fortunes.length}
            </span>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: compact ? 12.6 : 13.4,
              lineHeight: 1.6,
              color: '#17191e',
              fontWeight: 600,
            }}
          >
            “{currentFortune.text}”
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', maxWidth: 260 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 700, color: '#8e2716' }}>
            {shaking ? '正在摇签中…' : `点一下签筒，摇出你的 ${nextYear} 祝福签`}
          </div>
          <div style={{ fontSize: 10.8, color: '#6b573b', marginTop: 4, lineHeight: 1.5 }}>
            内藏 <strong>{fortunes.length} 支</strong> 年度特别签，洗牌不重复抽完一整轮。
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleDrawLot}
        disabled={shaking}
        style={{
          border: 'none',
          borderRadius: 999,
          background: 'linear-gradient(135deg, #c6432a 0%, #982515 100%)',
          color: '#fff2cf',
          padding: '8px 18px',
          fontSize: 12,
          fontWeight: 700,
          cursor: shaking ? 'wait' : 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          boxShadow: '0 6px 14px rgba(152, 37, 21, 0.28)',
        }}
      >
        {shaking ? <RefreshCw size={13} className="spin-icon" /> : <Sparkles size={13} />}
        <span>{shaking ? '签筒摇动中…' : currentFortune ? '再摇一签' : REVIEW_DATA.backCover.eggButtonHint || '摇一摇抽新年签'}</span>
      </button>
    </div>
  );
};
