import React, { useState } from 'react';
import { Moon, Sun, Sunrise, Sunset, ZoomIn } from 'lucide-react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';
import { PhotoLightbox } from '../book/JournalPhoto';

interface WritingRhythmSpreadProps {
  settled?: boolean;
}

export const WritingRhythmSpread: React.FC<WritingRhythmSpreadProps> = ({
  settled = true,
}) => {
  const { rhythm, assets } = REVIEW_DATA;
  const pipeline = rhythm.pipeline;
  const [activeBarId, setActiveBarId] = useState<string>(pipeline[1]?.id ?? pipeline[0]?.id ?? '');
  const [postcardOpen, setPostcardOpen] = useState(false);

  const activeBar = pipeline.find((b) => b.id === activeBarId) ?? pipeline[0];
  const writingPhotoUrl = resolveAssetUrl(assets.writingPhoto);

  const totalTicks = 24;
  const cx = 110;
  const cy = 110;

  return (
    <div className="spread-inner">
      {/* Left page: Royal blue + gold rhythm clock */}
      <div
        className="book-page book-page-left"
        style={{
          background: 'var(--paper-royal)',
          color: '#f5f3ec',
          padding: '28px 30px 26px',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span className="chapter-pill is-light">{rhythm.chapterLabel}</span>
          <div style={{ marginTop: 18, fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 500, color: 'rgba(245,243,236,0.92)' }}>
            {rhythm.leftLead}
          </div>
          <div style={{ position: 'relative', display: 'inline-block', marginTop: 4, fontFamily: 'var(--font-serif)', fontSize: 38, fontWeight: 700, lineHeight: 1.08, color: '#F3D26B' }}>
            {rhythm.leftHero}
          </div>
          <div style={{ marginTop: 8, fontSize: 12, lineHeight: 1.56, color: 'rgba(245,243,236,0.84)' }}>
            {rhythm.leftDesc}
          </div>
        </div>

        {/* 24-hour radial segmented clock */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '4px 0' }}>
          <svg width="220" height="220" viewBox="0 0 220 220" aria-hidden="true">
            {Array.from({ length: totalTicks }).map((_, i) => {
              const angle = (i / totalTicks) * 360 - 90;
              const isPeak = rhythm.peakHours.includes(i);
              const isSecondary = rhythm.secondaryHours.includes(i);
              const rad = (angle * Math.PI) / 180;
              const r1 = 56;
              const r2 = isPeak ? 74 : isSecondary ? 68 : 66;
              const x1 = cx + Math.cos(rad) * r1;
              const y1 = cy + Math.sin(rad) * r1;
              const x2 = cx + Math.cos(rad) * r2;
              const y2 = cy + Math.sin(rad) * r2;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={settled && isPeak ? 'clock-tick-in' : ''}
                  stroke={isPeak ? '#F3D26B' : isSecondary ? 'rgba(243,210,107,0.55)' : 'rgba(255,255,255,0.22)'}
                  strokeWidth={isPeak ? 9 : 7}
                  strokeLinecap="butt"
                  style={settled && isPeak ? { animationDelay: `${(i % 6) * 75}ms` } : undefined}
                />
              );
            })}
            <circle cx={cx} cy={cy} r="46" fill="rgba(25, 36, 118, 0.42)" />
            <text x={cx} y={cy - 8} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontFamily="Space Mono, monospace" fontSize="9" letterSpacing="1.2">
              {rhythm.clockLabel}
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle" fill="#F3D26B" fontFamily="Anton, sans-serif" fontSize="22" letterSpacing="0.5">
              {rhythm.clockValue}
            </text>
          </svg>

          <span style={{ position: 'absolute', top: 4, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.8)' }}>
            <Moon size={16} />
          </span>
          <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.75)' }}>
            <Sunrise size={16} />
          </span>
          <span style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.8)' }}>
            <Sun size={16} />
          </span>
          <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#F3D26B' }}>
            <Sunset size={16} />
          </span>
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'rgba(255,255,255,0.88)', textAlign: 'center', letterSpacing: '0.03em' }}>
          {rhythm.sideProjects}
        </div>
      </div>

      {/* Right page: Streak + postcard + 5-step pipeline bar chart */}
      <div
        className="book-page book-page-right"
        style={{
          padding: '28px 34px 24px 26px',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 15, color: '#2b2e36' }}>{rhythm.streakLabel}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 98, lineHeight: 0.86, color: 'var(--accent-cobalt)', letterSpacing: '-0.02em' }}>
                {rhythm.streakValue}
              </span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: '#17191e' }}>
                {rhythm.streakUnit}
              </span>
            </div>
            <div style={{ marginTop: 4, fontSize: 11.5, color: 'var(--ink-muted)' }}>{rhythm.streakSub}</div>
          </div>

          <div style={{ position: 'relative', flexShrink: 0, marginRight: -6, marginTop: -6 }}>
            {writingPhotoUrl ? (
              <button
                type="button"
                className={`photo-zoom-trigger ${settled ? 'postcard-drop-in' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPostcardOpen(true);
                }}
                aria-label="放大查看写作明信片"
                title="点击放大查看"
                style={{
                  width: 120,
                  flexShrink: 0,
                  background: '#fffdf7',
                  padding: '6px 6px 8px',
                  borderRadius: 4,
                  boxShadow: '0 10px 22px rgba(0, 0, 0, 0.22)',
                  transform: 'rotate(-6deg)',
                  border: '1px solid rgba(23,25,30,0.08)',
                  animationDelay: settled ? '180ms' : undefined,
                  textAlign: 'left',
                }}
              >
                <div style={{ height: 126, borderRadius: 2, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '6px 7px' }}>
                  <img
                    src={writingPhotoUrl}
                    alt={rhythm.postcardCaption}
                    loading="lazy"
                    draggable={false}
                    decoding="async"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 24%', display: 'block' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,250,238,0.52) 0%, transparent 28%, transparent 62%, rgba(18,28,36,0.78) 100%)' }} />
                  <span style={{ position: 'relative', zIndex: 2, fontFamily: 'var(--font-serif)', fontSize: 8.5, color: '#1b262f', fontWeight: 700 }}>
                    {rhythm.postcardTop}
                  </span>
                  <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', color: '#f8f2e4' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 13.5, letterSpacing: '0.04em', lineHeight: 1 }}>
                      {rhythm.postcardTitle}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 6.5, color: '#F3D26B', marginTop: 2 }}>
                      {rhythm.postcardSub}
                    </div>
                  </div>
                  <span className="journal-photo-zoom-hint" style={{ bottom: 24, zIndex: 3 }} aria-hidden="true">
                    <ZoomIn size={12} />
                  </span>
                </div>
              </button>
            ) : (
              <div
                className={settled ? 'postcard-drop-in' : ''}
                style={{
                  width: 118,
                  height: 136,
                  background: '#fffdf7',
                  padding: 6,
                  borderRadius: 4,
                  boxShadow: '0 10px 22px rgba(0, 0, 0, 0.18)',
                  transform: 'rotate(-6deg)',
                  border: '1px solid rgba(23,25,30,0.08)',
                  animationDelay: settled ? '180ms' : undefined,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    borderRadius: 2,
                    background: 'linear-gradient(160deg, #27346E 0%, #4B5AE4 62%, #E86F6F 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '8px 7px',
                    color: '#f8f2e4',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: 8.5, opacity: 0.85 }}>{rhythm.postcardTop}</span>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, letterSpacing: '0.04em', lineHeight: 1.05 }}>
                      {rhythm.postcardTitle}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 6.5, color: '#F3D26B', marginTop: 4 }}>
                      {rhythm.postcardSub}
                    </div>
                  </div>
                  <div style={{ height: 2, background: 'rgba(255,255,255,0.28)', borderRadius: 2 }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: '#4a4d56' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, background: '#B9BFE9', display: 'inline-block', borderRadius: 2 }} />
            {rhythm.legendAuto}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, background: '#4B5AE4', display: 'inline-block', borderRadius: 2 }} />
            {rhythm.legendHuman}
          </span>
        </div>

        {/* 5-step vertical bar chart */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, height: 152, paddingTop: 10 }}>
          {pipeline.map((step, idx) => {
            const isHuman = step.role === 'human';
            const isActive = activeBarId === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onMouseEnter={() => setActiveBarId(step.id)}
                onClick={() => setActiveBarId(step.id)}
                style={{
                  flex: 1,
                  height: '100%',
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, fontWeight: 700, color: isActive ? '#17191e' : 'transparent', transition: 'color 0.16s ease' }}>
                  {isHuman ? '人' : '流'}
                </span>
                <div
                  className={settled ? 'bar-grow-in' : ''}
                  style={{
                    width: '100%',
                    height: `${step.heightPct}%`,
                    borderRadius: '4px 4px 0 0',
                    background: isHuman ? '#4B5AE4' : '#B9BFE9',
                    opacity: isActive ? 1 : 0.72,
                    transform: isActive ? 'scaleY(1.03)' : 'scaleY(1)',
                    transformOrigin: 'bottom',
                    boxShadow: isActive ? '0 0 0 2px #17191e' : 'none',
                    transition: 'all 0.2s ease',
                    animationDelay: settled ? `${idx * 65}ms` : undefined,
                  }}
                />
                <div
                  style={{
                    width: '100%',
                    borderTop: `2.5px solid ${isActive ? '#17191e' : 'rgba(23,25,30,0.2)'}`,
                    paddingTop: 5,
                    fontSize: 10,
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#17191e' : '#5a5d66',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.shortLabel}
                </div>
              </button>
            );
          })}
        </div>

        {activeBar && (
          <TapedNote
            variant={activeBar.role === 'human' ? 'blue' : 'grid'}
            tapePosition="top-center"
            tapeColor={activeBar.role === 'human' ? '#E5BE54' : '#7B8CE8'}
            rotation={-0.8}
            style={{
              height: 70,
              flexShrink: 0,
              padding: '10px 13px 9px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              marginTop: 6,
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, opacity: 0.88 }}>
              {activeBar.label} · {activeBar.role === 'human' ? rhythm.legendHuman : rhythm.legendAuto}
            </div>
            <div style={{ fontSize: 10.8, lineHeight: 1.44, marginTop: 2 }}>{activeBar.detail}</div>
          </TapedNote>
        )}

        {writingPhotoUrl && (
          <PhotoLightbox
            open={postcardOpen}
            src={writingPhotoUrl}
            alt={rhythm.postcardCaption}
            caption={rhythm.postcardCaption}
            dateLabel={rhythm.postcardDate}
            onClose={() => setPostcardOpen(false)}
          />
        )}
      </div>
    </div>
  );
};
