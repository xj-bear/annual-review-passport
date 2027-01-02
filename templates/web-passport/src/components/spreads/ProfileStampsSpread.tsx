import React, { useState } from 'react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import type { StampItem } from '../../data/schema';
import { TapedNote } from '../book/TapedNote';
import { DroppedSticker } from '../book/DroppedSticker';
import { PhotoLightbox } from '../book/JournalPhoto';
import { ZoomIn } from 'lucide-react';

interface ProfileStampsSpreadProps {
  settled?: boolean;
  hideEdgeSticker?: boolean;
}

export const ProfileStampsSpread: React.FC<ProfileStampsSpreadProps> = ({
  settled = true,
  hideEdgeSticker = false,
}) => {
  const { meta, assets, opening } = REVIEW_DATA;
  const stamps = opening.stamps;
  const [selectedStamp, setSelectedStamp] = useState<StampItem>(stamps[0]);
  const [portraitOpen, setPortraitOpen] = useState(false);

  const portraitUrl = resolveAssetUrl(assets.portraitPhoto);
  const stickerUrl = resolveAssetUrl(assets.stickers?.storybook);

  return (
    <div className="spread-inner">
      {/* Left page: Passport identity profile */}
      <div className="book-page book-page-left" style={{ padding: '28px 28px 22px', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {portraitUrl ? (
              <button
                type="button"
                className="photo-zoom-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  setPortraitOpen(true);
                }}
                aria-label={`放大查看${meta.ownerName}肖像`}
                title="点击放大查看"
                style={{
                  width: 178,
                  height: 214,
                  flexShrink: 0,
                  background: '#f7f4ec',
                  border: 'none',
                  borderRight: '7px solid #e86f6f',
                  borderBottom: '7px solid #e86f6f',
                  padding: 0,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 18px rgba(23, 25, 30, 0.14)',
                }}
              >
                <img
                  src={portraitUrl}
                  alt={opening.portraitCaption}
                  loading="lazy"
                  draggable={false}
                  decoding="async"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center top',
                    display: 'block',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: '10px 6px 5px',
                    background: 'linear-gradient(to top, rgba(23, 25, 30, 0.52), transparent)',
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 8.5,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: '#fdfbf7',
                    pointerEvents: 'none',
                  }}
                >
                  ANNUAL · {meta.year}
                </span>
                <span className="journal-photo-zoom-hint" style={{ bottom: 22 }} aria-hidden="true">
                  <ZoomIn size={12} />
                </span>
              </button>
            ) : (
              <div
                style={{
                  width: 178,
                  height: 214,
                  flexShrink: 0,
                  background: 'linear-gradient(155deg, #27346E 0%, #3C4FA0 100%)',
                  borderRight: '7px solid #e86f6f',
                  borderBottom: '7px solid #e86f6f',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  boxShadow: '0 8px 18px rgba(23, 25, 30, 0.14)',
                  color: '#f4f0e6',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    border: '2px solid rgba(244,240,230,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-serif)',
                    fontSize: 32,
                    fontWeight: 700,
                    background: 'rgba(255,255,255,0.1)',
                  }}
                >
                  {meta.ownerName.slice(0, 1)}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', opacity: 0.85 }}>
                  {meta.ownerEn} · {meta.year}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.1em', opacity: 0.58 }}>
                  {meta.passportNo}
                </div>
              </div>
            )}
          </div>

          {/* Right metrics column */}
          <div style={{ flex: 1, paddingTop: 6, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {opening.identityCards.slice(0, 3).map((cardItem, idx) => (
              <div
                key={cardItem.code}
                style={idx > 0 ? { borderTop: '1px solid rgba(23,25,30,0.14)', paddingTop: 14 } : undefined}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-muted)', letterSpacing: '0.08em' }}>
                  {cardItem.code}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontSize: idx === 0 ? 13 : 12,
                    fontWeight: idx === 2 ? 400 : 700,
                    color: idx === 0 ? '#27346E' : 'var(--ink-dark)',
                    lineHeight: 1.4,
                  }}
                >
                  {cardItem.heading}
                  {cardItem.lines.map((line, i) => (
                    <React.Fragment key={i}>
                      <br />
                      <span style={idx === 1 && i === 0 ? { color: 'var(--accent-cobalt)' } : undefined}>
                        {line}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 58,
              lineHeight: 0.96,
              color: '#3D4CE2',
              letterSpacing: '0.06em',
              textShadow: '3px 3px 0 #E86F6F',
            }}
          >
            {meta.ownerName}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: 'var(--font-serif)',
              fontSize: 12,
              lineHeight: 1.56,
              color: '#383b44',
              maxWidth: 350,
            }}
          >
            “{meta.oneLineSummary}”
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            padding: '10px 12px',
            background: 'rgba(222, 217, 204, 0.5)',
            borderRadius: 4,
            fontFamily: 'var(--font-mono)',
            fontSize: 9.5,
            lineHeight: 1.65,
            letterSpacing: '0.07em',
            color: '#2b2e36',
            wordBreak: 'break-all',
          }}
        >
          {opening.mrzLine1}
          <br />
          {opening.mrzLine2}
        </div>
      </div>

      {/* Right page: 12 stamps */}
      <div className="book-page book-page-right" style={{ padding: '28px 34px 20px 26px', justifyContent: 'space-between' }}>
        <div>
          <span className="chapter-pill">{opening.chapterLabel}</span>
          <h2
            style={{
              margin: '10px 0 4px',
              fontFamily: 'var(--font-display)',
              fontSize: 28,
              letterSpacing: '0.02em',
              color: '#17191e',
            }}
          >
            {opening.stampsTitle}
          </h2>
          <p style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 12, color: 'var(--ink-muted)' }}>
            {opening.stampsSubtitle}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px 8px',
            marginTop: 8,
          }}
        >
          {stamps.map((stamp, idx) => {
            const isActive = selectedStamp.id === stamp.id;
            return (
              <button
                key={stamp.id}
                type="button"
                className={settled ? 'ink-pop-item' : ''}
                onClick={() => setSelectedStamp(stamp)}
                style={{
                  border: `1.8px ${isActive ? 'solid' : 'dashed'} ${isActive ? stamp.color : 'rgba(23,25,30,0.22)'}`,
                  background: isActive ? `${stamp.color}14` : 'rgba(255,255,255,0.28)',
                  borderRadius: '999px',
                  width: 72,
                  height: 72,
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 4,
                  transform: `rotate(${isActive ? 0 : stamp.rotation}deg) scale(${isActive ? 1.07 : 1})`,
                  transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  boxShadow: isActive ? `0 6px 14px ${stamp.color}28` : 'none',
                  animationDelay: settled ? `${idx * 24}ms` : undefined,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 8.5,
                    fontWeight: 700,
                    color: stamp.color,
                    letterSpacing: '0.06em',
                  }}
                >
                  {stamp.tag}
                </span>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: '#1c1f25',
                    marginTop: 2,
                    lineHeight: 1.15,
                    textAlign: 'center',
                  }}
                >
                  {stamp.title}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginTop: 12 }}>
          <TapedNote
            variant="ruled"
            tapePosition="top-center"
            tapeColor={selectedStamp.color}
            rotation={-1.1}
            style={{
              flex: 1,
              height: 86,
              flexShrink: 0,
              padding: '11px 12px 9px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  fontWeight: 700,
                  color: selectedStamp.color,
                  letterSpacing: '0.02em',
                }}
              >
                #{selectedStamp.code} · {selectedStamp.title}
              </span>
            </div>
            <div style={{ fontSize: 10.6, lineHeight: 1.44, color: '#2b2e36' }}>{selectedStamp.detail}</div>
          </TapedNote>

          <div
            className={settled ? 'name-sticker-drop' : ''}
            style={{
              width: 114,
              flexShrink: 0,
              borderRadius: 6,
              background: '#fdfbf7',
              border: '2px solid #fff',
              boxShadow: '0 8px 18px rgba(0, 0, 0, 0.18)',
              overflow: 'hidden',
              transform: 'rotate(-7deg) translateY(4px)',
              textAlign: 'center',
              animationDelay: settled ? '220ms' : undefined,
            }}
          >
            <div style={{ background: '#e05d5c', color: '#fff', padding: '4px 6px 3px' }}>
              <div style={{ fontFamily: 'var(--font-extended)', fontWeight: 800, fontSize: 11, letterSpacing: '0.08em' }}>
                HELLO
              </div>
              <div style={{ fontSize: 7.5, opacity: 0.92 }}>my name is</div>
            </div>
            <div
              style={{
                padding: '9px 6px 8px',
                fontFamily: 'var(--font-hand)',
                fontSize: 21,
                color: '#17191e',
                lineHeight: 1,
              }}
            >
              {meta.ownerName}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 6.5, color: '#4a4e59', fontWeight: 700, paddingBottom: 4 }}>
              CLASS OF {meta.year}
            </div>
          </div>
        </div>
      </div>

      {stickerUrl && (
        <DroppedSticker
          src={stickerUrl}
          alt="初心模切贴纸"
          width={78}
          dropX={-22}
          dropY={-40}
          rotStart={-22}
          rotEnd={-10}
          delayMs={180}
          settled={settled && !hideEdgeSticker}
          style={{ left: -56, top: 248 }}
        />
      )}

      {portraitUrl && (
        <PhotoLightbox
          open={portraitOpen}
          src={portraitUrl}
          alt={opening.portraitCaption}
          caption={opening.portraitCaption}
          dateLabel={opening.portraitDate}
          onClose={() => setPortraitOpen(false)}
        />
      )}
    </div>
  );
};
