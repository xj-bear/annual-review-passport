import React, { useState } from 'react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { DroppedSticker } from '../book/DroppedSticker';

interface ExitSummarySpreadProps {
  settled?: boolean;
  mobileSticker?: boolean;
}

export const ExitSummarySpread: React.FC<ExitSummarySpreadProps> = ({
  settled = true,
  mobileSticker = false,
}) => {
  const { summary, assets } = REVIEW_DATA;
  const [inkThud, setInkThud] = useState(false);
  const [waxThud, setWaxThud] = useState(false);
  const stickerUrl = resolveAssetUrl(assets.stickers?.workflow);

  const triggerInk = () => {
    setInkThud(false);
    window.setTimeout(() => setInkThud(true), 10);
  };

  const triggerWax = () => {
    setWaxThud(false);
    window.setTimeout(() => setWaxThud(true), 10);
  };

  return (
    <div className="spread-inner">
      {/* Left page: Year by the numbers */}
      <div className="book-page book-page-left" style={{ padding: '28px 30px 26px', justifyContent: 'space-between' }}>
        <div>
          <span className="chapter-pill">{summary.chapterLabel}</span>
          <h2 style={{ margin: '16px 0 0', fontFamily: 'var(--font-serif)', fontSize: 28, lineHeight: 1.18, color: '#17191e' }}>
            {summary.leftHeadingLines[0]}
            <br />
            {summary.leftHeadingLines[1] ?? ''}
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 10 }}>
          {summary.metrics.map((m, idx) => (
            <div
              key={m.pill}
              className={settled ? 'metric-fade-in' : ''}
              style={{
                borderTop: '1px solid rgba(23,25,30,0.2)',
                borderBottom: idx === summary.metrics.length - 1 ? '1px solid rgba(23,25,30,0.2)' : 'none',
                padding: '18px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                animationDelay: settled ? `${idx * 90}ms` : undefined,
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, lineHeight: 0.94, color: '#17191e', letterSpacing: '-0.01em' }}>
                  {m.value}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 5 }}>{m.sub}</div>
              </div>

              <span
                style={{
                  background: m.bg,
                  color: m.fg,
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                }}
              >
                {m.pill}
              </span>
            </div>
          ))}
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-muted)', letterSpacing: '0.06em' }}>
          {summary.leftFooter}
        </div>
      </div>

      {/* Right page: Giant coral headline + stamps */}
      <div className="book-page book-page-right" style={{ padding: '34px 36px 28px 28px', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 64, lineHeight: 1.02, color: '#D55353', letterSpacing: '0.01em' }}>
            {summary.headlineLines[0]}
            <br />
            {summary.headlineLines[1] ?? ''}
          </h2>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid rgba(23,25,30,0.18)',
              fontFamily: 'var(--font-serif)',
              fontSize: 15,
              lineHeight: 1.75,
              color: '#262932',
            }}
          >
            “{summary.closingQuote}”
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12 }}>
          <button
            type="button"
            onClick={triggerInk}
            className={inkThud ? 'is-thudding' : settled ? 'stamp-drop-in' : ''}
            style={
              {
                '--stamp-rot': '-6deg',
                background: 'transparent',
                border: '2.6px solid #17191e',
                borderRadius: 6,
                padding: '9px 14px',
                cursor: 'pointer',
                transform: 'rotate(-6deg)',
                boxShadow: 'inset 0 0 0 1px rgba(23,25,30,0.2)',
                textAlign: 'center',
                animationDelay: settled && !inkThud ? '260ms' : undefined,
              } as React.CSSProperties
            }
            title="点击盖章"
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.12em', color: '#17191e' }}>
              {summary.exitStampTop}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, lineHeight: 1, color: '#17191e', margin: '2px 0', letterSpacing: '0.04em' }}>
              {summary.exitStampMain}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.14em', color: '#17191e', fontWeight: 700 }}>
              {summary.exitStampSub}
            </div>
          </button>

          <button
            type="button"
            onClick={triggerWax}
            className={waxThud ? 'is-thudding' : ''}
            style={
              {
                '--stamp-rot': '4deg',
                width: 96,
                height: 96,
                border: 'none',
                borderRadius: '50%',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                background: 'radial-gradient(circle at 32% 28%, #f7dfa0 0%, #d4a63a 52%, #8e6916 100%)',
                boxShadow: '0 8px 20px rgba(98, 72, 16, 0.36), inset 0 2px 6px rgba(255,255,255,0.65), inset 0 -4px 8px rgba(74, 52, 8, 0.4)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transform: 'rotate(4deg)',
                outline: '4px dotted rgba(212, 166, 58, 0.9)',
                outlineOffset: -2,
              } as React.CSSProperties
            }
            title={`点击点亮 ${summary.waxStampMain} 封蜡章`}
          >
            <span
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
                animation: 'goldShimmer 4.5s ease-in-out infinite',
                pointerEvents: 'none',
              }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, fontWeight: 700, color: '#3b2b08', letterSpacing: '0.1em' }}>
              {summary.waxStampTop}
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, lineHeight: 0.95, color: '#2b1e04', marginTop: 2 }}>
              {summary.waxStampMain}
            </span>
          </button>
        </div>
      </div>

      {stickerUrl && (
        <DroppedSticker
          src={stickerUrl}
          alt="年度纪念贴纸"
          width={mobileSticker ? 66 : 78}
          dropX={20}
          dropY={-48}
          rotStart={22}
          rotEnd={12}
          delayMs={320}
          settled={settled}
          style={mobileSticker ? { right: 16, top: 24 } : { right: -26, top: 34 }}
        />
      )}
    </div>
  );
};
