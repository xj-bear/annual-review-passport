import React, { useState } from 'react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';
import { JournalPhoto } from '../book/JournalPhoto';

interface KnowledgeBaseSpreadProps {
  showWing?: boolean;
  flapMode?: 'interactive' | 'closed-static' | 'hidden';
  wingOpen?: boolean;
  onToggleWing?: () => void;
}

export const KnowledgeBaseSpread: React.FC<KnowledgeBaseSpreadProps> = ({
  showWing = true,
  flapMode,
  wingOpen = true,
  onToggleWing,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const { origin, assets } = REVIEW_DATA;
  const resolvedFlapMode = flapMode ?? (showWing ? 'interactive' : 'hidden');
  const originPhotoUrl = resolveAssetUrl(assets.originPhoto);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div className="spread-inner">
        {/* Left page: Coral origin page */}
        <div
          className="book-page book-page-left"
          style={{
            background: 'var(--paper-coral)',
            padding: '28px 30px 30px',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <span className="chapter-pill">{origin.chapterLabel}</span>

          <div
            style={{
              position: 'absolute',
              right: 22,
              top: 34,
              zIndex: 10,
            }}
          >
            {originPhotoUrl ? (
              <JournalPhoto
                src={originPhotoUrl}
                alt={origin.photoCaption}
                caption={origin.photoCaption}
                dateLabel={origin.photoDate}
                width={126}
                aspectRatio="1 / 1"
                rotation={4.5}
                tapeColor="#F1CA54"
              />
            ) : (
              <div
                style={{
                  width: 118,
                  padding: '10px 8px 12px',
                  background: '#fffdf7',
                  borderRadius: 4,
                  transform: 'rotate(4.5deg)',
                  boxShadow: '0 8px 20px rgba(23,25,30,0.18)',
                  textAlign: 'center',
                }}
              >
                <span
                  className="washi-tape washi-tape--top-center"
                  style={{ ['--tape-color' as string]: '#F1CA54', top: -8, width: 42, height: 12 }}
                  aria-hidden="true"
                />
                <div
                  style={{
                    height: 82,
                    borderRadius: 2,
                    background: '#f4f0e6',
                    border: '1.5px dashed rgba(23,25,30,0.22)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: '#27346E' }}>
                    {origin.badges[0]}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: '#5a5d66' }}>
                    {origin.photoDate}
                  </span>
                </div>
                <div style={{ marginTop: 6, fontSize: 10, fontWeight: 700, color: '#17191e' }}>
                  {origin.photoCaption}
                </div>
              </div>
            )}
          </div>

          <div style={{ marginTop: 6 }}>
            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: 'var(--font-display)',
                fontSize: 152,
                lineHeight: 0.84,
                color: '#17191e',
                letterSpacing: '-0.02em',
              }}
            >
              {origin.heroNumber}
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: 'var(--font-serif)',
                fontSize: 25,
                fontWeight: 600,
                lineHeight: 1.3,
                color: '#17191e',
              }}
            >
              {origin.heroHeadlineLines[0]}
              <br />
              {origin.heroHeadlineLines[1] ?? ''}
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(23, 25, 30, 0.25)',
              paddingTop: 14,
              fontSize: 12.2,
              lineHeight: 1.62,
              color: 'rgba(23, 25, 30, 0.88)',
            }}
          >
            {origin.originSummary}
          </div>
        </div>

        {/* Right page: Transition & pivot notes */}
        <div
          className="book-page book-page-right"
          style={{
            background: 'var(--paper-coral)',
            padding: '28px 34px 28px 28px',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em', color: 'rgba(23,25,30,0.72)', fontWeight: 700 }}>
            {origin.rightKicker}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 42, color: 'rgba(23,25,30,0.46)' }}>
                {origin.yearFrom}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: '#17191e' }}>→</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 58, lineHeight: 0.96, color: '#17191e' }}>
                {origin.yearTo}
              </span>
            </div>

            <div style={{ marginTop: 10, borderTop: '1px solid rgba(23,25,30,0.28)', paddingTop: 12 }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 600, color: '#17191e', marginBottom: 6 }}>
                {origin.rightHeading}
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.62, color: 'rgba(23,25,30,0.86)' }}>
                {origin.rightBody}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
            {origin.pivotNotes.map((item) => {
              const isGood = item.tone === 'good';
              return (
                <TapedNote
                  key={item.phase}
                  variant={isGood ? 'dark' : 'kraft'}
                  tapePosition={isGood ? 'top-center' : 'top-left'}
                  tapeColor={isGood ? '#E6BA47' : '#F4F0E6'}
                  rotation={isGood ? 0.9 : -1.1}
                  style={{ padding: '12px 14px 11px' }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: isGood ? '#F1CA54' : '#7A2222',
                      marginBottom: 4,
                    }}
                  >
                    {item.phase}
                  </div>
                  <div style={{ fontSize: 11.4, lineHeight: 1.5 }}>{item.note}</div>
                </TapedNote>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleWing}
            style={{
              alignSelf: 'flex-start',
              background: 'rgba(23,25,30,0.12)',
              border: '1px solid rgba(23,25,30,0.28)',
              borderRadius: 999,
              padding: '5px 12px',
              fontSize: 11,
              fontWeight: 600,
              color: '#17191e',
              cursor: 'pointer',
            }}
          >
            {wingOpen ? '合上右侧 3D 折页 ◂' : '翻开实践清单 ▸'}
          </button>
        </div>
      </div>

      {/* Physical 3D Double-Sided Fold-out Flap */}
      {resolvedFlapMode !== 'hidden' && (
        <div className="trifold-flap-perspective" aria-label={wingOpen ? '收起实践清单 3D 折页' : '展开实践清单 3D 折页'}>
          <div
            className={`trifold-flap ${resolvedFlapMode === 'interactive' && wingOpen ? 'is-open' : ''}`}
            onClick={resolvedFlapMode === 'interactive' ? onToggleWing : undefined}
            role={resolvedFlapMode === 'interactive' ? 'button' : undefined}
            tabIndex={resolvedFlapMode === 'interactive' ? 0 : undefined}
            onKeyDown={(e) => {
              if (resolvedFlapMode === 'interactive' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onToggleWing?.();
              }
            }}
            style={resolvedFlapMode === 'closed-static' ? { pointerEvents: 'none', transition: 'none' } : undefined}
          >
            <div className="trifold-flap-face trifold-flap-front">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.16em', color: 'rgba(244,240,230,0.58)' }}>
                {origin.yearFrom} – {origin.yearTo}
              </div>

              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, lineHeight: 0.9, color: '#E86F6F', letterSpacing: '0.02em' }}>
                  {origin.flapTitleLines[0]}
                  <br />
                  {origin.flapTitleLines[1] ?? ''}
                </div>
                <div style={{ marginTop: 14, fontFamily: 'var(--font-serif)', fontSize: 13.5, fontWeight: 600, lineHeight: 1.5, color: '#f4f0e6' }}>
                  {origin.flapSubtitleLines[0]}
                  <br />
                  {origin.flapSubtitleLines[1] ?? ''}
                </div>
              </div>

              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: '#E86F6F', letterSpacing: '0.08em' }}>
                OPEN ME →
              </div>
            </div>

            <div className="trifold-flap-face trifold-flap-back">
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: '#555', letterSpacing: '0.08em' }}>
                  {origin.flapHeader}
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 700, color: '#17191e', marginTop: 4 }}>
                  {origin.flapHeading}
                </div>
                <div style={{ height: 1, background: 'rgba(23,25,30,0.12)', margin: '8px 0 10px' }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {origin.steps.map((item, idx) => {
                    const active = idx === activeStep;
                    return (
                      <div
                        key={item.step}
                        onMouseEnter={(e) => {
                          e.stopPropagation();
                          setActiveStep(idx);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStep(idx);
                        }}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: active ? '#17191e' : 'rgba(23,25,30,0.04)',
                          color: active ? '#f4f0e6' : '#17191e',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, opacity: 0.72 }}>
                            {item.step}
                          </span>
                          <div style={{ display: 'flex', gap: 2 }}>
                            {[1, 2, 3, 4].map((lv) => (
                              <span
                                key={lv}
                                style={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: 1,
                                  background:
                                    lv <= item.level
                                      ? active
                                        ? '#E86F6F'
                                        : '#17191e'
                                      : active
                                        ? 'rgba(255,255,255,0.18)'
                                        : 'rgba(23,25,30,0.14)',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, marginTop: 3 }}>{item.title}</div>
                        {active && (
                          <div style={{ fontSize: 10.5, lineHeight: 1.45, marginTop: 3, color: 'rgba(244,240,230,0.84)' }}>
                            {item.desc}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(23,25,30,0.12)',
                  paddingTop: 8,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 8.5,
                  color: '#4a4d56',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  LESS
                  <span style={{ display: 'inline-flex', gap: 1.5 }}>
                    {['rgba(23,25,30,0.15)', 'rgba(23,25,30,0.38)', 'rgba(23,25,30,0.65)', '#17191e'].map((c, i) => (
                      <span key={i} style={{ width: 6, height: 6, background: c }} />
                    ))}
                  </span>
                  MORE
                </span>
                <span>{origin.flapFooterTag}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
