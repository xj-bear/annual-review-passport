import React, { useState } from 'react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';
import { DroppedSticker } from '../book/DroppedSticker';

interface ContextArchiveSpreadProps {
  showProtrudingSticker?: boolean;
  mobileSticker?: boolean;
  settled?: boolean;
}

export const ContextArchiveSpread: React.FC<ContextArchiveSpreadProps> = ({
  showProtrudingSticker = true,
  mobileSticker = false,
  settled = true,
}) => {
  const { system, assets } = REVIEW_DATA;
  const visas = system.visas;
  const [stampedIds, setStampedIds] = useState<string[]>(visas.slice(0, 2).map((v) => v.id));
  const [activeId, setActiveId] = useState<string>(visas[0]?.id ?? '');

  const handleToggleStamp = (id: string) => {
    setActiveId(id);
    setStampedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const activeVisa = visas.find((v) => v.id === activeId) ?? visas[0];
  const isoUrl = resolveAssetUrl(assets.isoArchive);
  const stickerUrl = resolveAssetUrl(assets.stickers?.context);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div className="spread-inner">
        {/* Left page: Mustard yellow */}
        <div
          className="book-page book-page-left"
          style={{
            background: 'var(--paper-mustard)',
            padding: '28px 30px 28px',
            justifyContent: 'space-between',
          }}
        >
          <span className="chapter-pill">{system.chapterLabel}</span>

          <div>
            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: 'var(--font-display)',
                fontSize: 92,
                lineHeight: 0.9,
                color: '#17191e',
                letterSpacing: '-0.02em',
              }}
            >
              {system.heroValue}
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: 'var(--font-serif)',
                fontSize: 19,
                fontWeight: 600,
                lineHeight: 1.38,
                color: '#17191e',
              }}
            >
              {system.heroSubLines[0]}
              <br />
              {system.heroSubLines[1] ?? ''}
            </div>
          </div>

          {isoUrl && (
            <div style={{ display: 'flex', justifyContent: 'center', margin: '0' }}>
              <img
                src={isoUrl}
                alt="等轴测归档文档塔插画"
                loading="lazy"
                draggable={false}
                decoding="async"
                style={{
                  width: 248,
                  height: 'auto',
                  display: 'block',
                  opacity: 0.94,
                }}
              />
            </div>
          )}

          <div
            style={{
              borderTop: '1px solid rgba(23,25,30,0.22)',
              paddingTop: 12,
              fontSize: 12,
              lineHeight: 1.56,
              color: '#1b1e23',
            }}
          >
            <strong>{system.mantra}</strong>
            <div style={{ marginTop: 4, opacity: 0.82 }}>{system.mantraNote}</div>
          </div>
        </div>

        {/* Right page: 2x2 Passport visa stamps */}
        <div
          className="book-page book-page-right"
          style={{
            padding: '28px 34px 24px 26px',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 600, color: '#17191e' }}>
              {system.rightTitle}
            </h2>
            <div style={{ marginTop: 4, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-muted)', letterSpacing: '0.1em' }}>
              {system.rightSub}
            </div>
          </div>

          <div style={{ border: '1.5px dashed rgba(23,25,30,0.18)', borderRadius: 10, padding: 14, background: 'rgba(255,255,255,0.35)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {visas.map((visa, idx) => {
                const isStamped = stampedIds.includes(visa.id);
                const isSelected = activeId === visa.id;
                return (
                  <button
                    key={visa.id}
                    type="button"
                    onClick={() => handleToggleStamp(visa.id)}
                    className={`visa-stamp-card ${settled ? 'ink-pop-item' : ''}`}
                    style={{
                      background: visa.bg,
                      textAlign: 'left',
                      outline: isSelected ? `2px solid ${visa.accent}` : 'none',
                      outlineOffset: 2,
                      minHeight: 112,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      animationDelay: settled ? `${idx * 85}ms` : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: visa.accent, fontWeight: 700, letterSpacing: '0.06em' }}>
                        {visa.stampTop}
                      </span>
                      {isStamped && (
                        <span
                          style={{
                            border: `1.5px solid ${visa.accent}`,
                            color: visa.accent,
                            fontFamily: 'var(--font-mono)',
                            fontSize: 7.5,
                            fontWeight: 700,
                            padding: '1px 4px',
                            borderRadius: 3,
                            transform: 'rotate(-8deg)',
                          }}
                        >
                          ACTIVE
                        </span>
                      )}
                    </div>

                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#17191e', lineHeight: 1.05 }}>
                        {visa.title}
                      </div>
                      <div style={{ fontSize: 10.5, color: '#343844', marginTop: 4 }}>
                        {visa.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {activeVisa && (
            <TapedNote
              variant="grid"
              tapePosition="top-left"
              tapeColor={activeVisa.accent}
              rotation={0.8}
              style={{
                height: 82,
                flexShrink: 0,
                padding: '11px 13px 10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                marginTop: 4,
              }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: activeVisa.accent, fontWeight: 700 }}>
                {activeVisa.title} · {stampedIds.length}/{visas.length} 已盖章激活
              </div>
              <div style={{ fontSize: 10.8, lineHeight: 1.44, color: '#2b2e36', marginTop: 3 }}>
                {activeVisa.detail}
              </div>
            </TapedNote>
          )}
        </div>
      </div>

      {stickerUrl && (
        <DroppedSticker
          src={stickerUrl}
          alt="工具箱纪念贴纸"
          width={mobileSticker ? 68 : 108}
          dropX={mobileSticker ? 10 : 22}
          dropY={-46}
          rotStart={24}
          rotEnd={7}
          delayMs={150}
          settled={showProtrudingSticker || mobileSticker}
          style={mobileSticker ? { right: 12, top: 12 } : { right: -56, top: 204 }}
        />
      )}
    </div>
  );
};
