import React, { useEffect, useState } from 'react';
import { Flag, RotateCcw } from 'lucide-react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { DroppedSticker } from '../book/DroppedSticker';

interface MarathonSpreadProps {
  mobileHalf?: 'left' | 'right';
  settled?: boolean;
}

export const MarathonSpread: React.FC<MarathonSpreadProps> = ({
  mobileHalf,
  settled = true,
}) => {
  const { breakthrough, assets } = REVIEW_DATA;
  const nodes = breakthrough.nodes;
  const [mode, setMode] = useState<'after' | 'before'>('after');
  const [progress, setProgress] = useState(100);
  const [activeNode, setActiveNode] = useState(Math.max(0, nodes.length - 1));
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (!settled || replayKey === 0) {
      setProgress(100);
      setActiveNode(Math.max(0, nodes.length - 1));
      return;
    }
    setProgress(0);
    setActiveNode(0);
    const timers: number[] = [];
    timers.push(window.setTimeout(() => { setProgress(28); setActiveNode(1); }, 320));
    timers.push(window.setTimeout(() => { setProgress(68); setActiveNode(2); }, 720));
    timers.push(window.setTimeout(() => { setProgress(100); setActiveNode(3); }, 1180));
    return () => timers.forEach((t) => clearTimeout(t));
  }, [replayKey, settled, nodes.length]);

  const bib = breakthrough.compare[mode];
  const stickerUrl = resolveAssetUrl(assets.stickers?.workflow);

  return (
    <div className="spread-inner" style={{ position: 'relative' }}>
      {/* Left page */}
      <div
        className="book-page book-page-left"
        style={{
          padding: '28px 30px 146px',
          justifyContent: 'flex-start',
          gap: 18,
        }}
      >
        <span className="chapter-pill">{breakthrough.chapterLabel}</span>

        <div style={{ marginTop: 12 }}>
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              fontFamily: 'var(--font-display)',
              fontSize: 84,
              lineHeight: 0.92,
              color: 'var(--accent-cobalt)',
              letterSpacing: '-0.02em',
            }}
          >
            {breakthrough.heroValue}
          </div>
          <div style={{ marginTop: 8, fontFamily: 'var(--font-serif)', fontSize: 19, color: '#17191e', lineHeight: 1.32 }}>
            {breakthrough.heroSub}
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 54, lineHeight: 0.95, color: 'var(--accent-cobalt)' }}>
              {breakthrough.badgeCode}
            </span>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 14, color: '#252830', lineHeight: 1.38 }}>
              {breakthrough.badgeDescLines[0]}
              <br />
              {breakthrough.badgeDescLines[1] ?? ''}
            </span>
          </div>
        </div>

        <div style={{ marginTop: 4, fontSize: 11.8, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
          {breakthrough.leftFootnote}
        </div>
      </div>

      {/* Right page: Tilted compare bib card */}
      <div
        className="book-page book-page-right"
        style={{
          padding: '28px 34px 146px 26px',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <button
          type="button"
          onClick={() => setMode((m) => (m === 'after' ? 'before' : 'after'))}
          style={{
            width: 312,
            border: 'none',
            padding: 0,
            background: '#faf8f2',
            borderRadius: 10,
            overflow: 'hidden',
            boxShadow: '0 14px 30px rgba(22, 26, 36, 0.14), 0 2px 6px rgba(22, 26, 36, 0.08)',
            transform: mode === 'after' ? 'rotate(-2.4deg)' : 'rotate(2.2deg)',
            transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
            cursor: 'pointer',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              background: mode === 'after' ? 'var(--paper-mint)' : '#F2B8B5',
              padding: '10px 14px',
              fontFamily: 'var(--font-extended)',
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: '0.07em',
              color: '#17191e',
              transition: 'background 0.28s ease',
            }}
          >
            {bib.badge}
          </div>

          <div style={{ padding: '20px 18px 14px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 64, lineHeight: 0.95, color: '#17191e', letterSpacing: '-0.02em' }}>
              {bib.big}
            </div>
            <div style={{ marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', color: '#4a4d56', fontWeight: 700 }}>
              {bib.sub}
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: '1px dashed rgba(23,25,30,0.16)',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              {bib.bullets.map((line) => (
                <div key={line} style={{ fontSize: 11, color: '#2b2e36', lineHeight: 1.45, display: 'flex', gap: 6 }}>
                  <span style={{ color: mode === 'after' ? '#23825D' : '#B94040', fontWeight: 700 }}>•</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: '9px 14px',
              borderTop: '1px solid rgba(23,25,30,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: mode === 'after' ? 'var(--accent-cobalt)' : '#A33A3A',
              fontWeight: 700,
            }}
          >
            <span>{bib.foot}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9.5, opacity: 0.85 }}>
              <RotateCcw size={11} /> 点击对比{mode === 'after' ? '之前' : '之后'}
            </span>
          </div>
        </button>
      </div>

      {/* Cross-spread track */}
      {!mobileHalf ? (
        <div style={{ position: 'absolute', left: 28, right: 40, bottom: 24, zIndex: 12, pointerEvents: 'auto' }}>
          <div
            style={{
              borderTop: '1.5px dashed rgba(23,25,30,0.45)',
              borderBottom: '1.5px dashed rgba(23,25,30,0.45)',
              borderRight: '1.5px dashed rgba(23,25,30,0.45)',
              borderRadius: '0 999px 999px 0',
              height: 66,
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              background: 'rgba(244, 240, 230, 0.78)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: '50.8%',
                width: 24,
                transform: 'translateX(-50%)',
                background:
                  'linear-gradient(to right, transparent 0%, rgba(18,22,32,0.16) 44%, rgba(10,14,22,0.34) 50%, rgba(18,22,32,0.14) 56%, transparent 100%)',
                pointerEvents: 'none',
              }}
              aria-hidden="true"
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: -2,
                height: 4,
                width: `${Math.min(progress, 96)}%`,
                background: 'var(--accent-cobalt)',
                borderRadius: 99,
                transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            <div style={{ width: '49%', paddingLeft: 14, paddingRight: 22, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2 }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 13, fontWeight: 600, color: '#17191e', whiteSpace: 'nowrap' }}>
                {breakthrough.trackPrefix}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--accent-cobalt)', fontWeight: 700, letterSpacing: '0.04em' }}>
                {nodes[activeNode]?.meter} · {nodes[activeNode]?.title}
              </div>
            </div>

            <div style={{ flex: 1, paddingLeft: 24, paddingRight: 40, fontSize: 11.4, color: '#2d313d', lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {nodes[activeNode]?.detail}
            </div>

            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              title="点击重播跑道冲刺"
              style={{ position: 'absolute', right: -2, top: -32, background: 'transparent', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <div className="flag-wave">
                <Flag size={24} fill="#17191e" color="#17191e" />
              </div>
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 7, paddingRight: 18 }}>
            {nodes.map((node, i) => {
              const reached = i <= activeNode;
              return (
                <button
                  key={node.meter}
                  type="button"
                  onClick={() => setActiveNode(i)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    fontWeight: reached ? 700 : 400,
                    color: reached ? 'var(--accent-cobalt)' : '#666a75',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: 99, background: reached ? 'var(--accent-cobalt)' : 'rgba(23,25,30,0.22)' }} />
                  {node.meter} {node.title}
                </button>
              );
            })}
          </div>
        </div>
      ) : mobileHalf === 'left' ? (
        <div style={{ position: 'absolute', left: 24, width: 382, bottom: 24, zIndex: 16, border: '1.5px dashed rgba(23,25,30,0.38)', borderRadius: 12, padding: '12px 14px', background: 'rgba(255, 253, 247, 0.72)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: 'var(--accent-cobalt)', letterSpacing: '0.06em' }}>
            PHASE 1 · {nodes[0]?.meter} → {nodes[1]?.meter}
          </div>
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5, color: '#2b2e36', lineHeight: 1.45 }}>
            <div><strong>{nodes[0]?.title}：</strong>{nodes[0]?.detail}</div>
            <div><strong>{nodes[1]?.title}：</strong>{nodes[1]?.detail}</div>
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', right: 24, width: 382, bottom: 24, zIndex: 16, border: '1.5px dashed rgba(23,25,30,0.38)', borderRadius: 12, padding: '12px 14px', background: 'rgba(255, 253, 247, 0.72)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: 'var(--accent-cobalt)', letterSpacing: '0.06em' }}>
              PHASE 2 · {nodes[2]?.meter} → {nodes[3]?.meter}
            </span>
            <Flag size={16} fill="#17191e" color="#17191e" />
          </div>
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5, color: '#2b2e36', lineHeight: 1.45 }}>
            <div><strong>{nodes[2]?.title}：</strong>{nodes[2]?.detail}</div>
            <div><strong>{nodes[3]?.title}：</strong>{nodes[3]?.detail}</div>
          </div>
        </div>
      )}

      {stickerUrl && (
        <DroppedSticker
          src={stickerUrl}
          alt="提效纪念贴纸"
          width={mobileHalf ? 64 : 78}
          dropX={16}
          dropY={-42}
          rotStart={20}
          rotEnd={9}
          delayMs={240}
          settled={settled && mobileHalf !== 'left'}
          style={mobileHalf ? { right: 16, top: 18 } : { right: 20, top: 20 }}
        />
      )}
    </div>
  );
};
