import React, { useState } from 'react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';
import { JournalPhoto } from '../book/JournalPhoto';

export const PlaybookSpread: React.FC = () => {
  const { life, assets } = REVIEW_DATA;
  const advisors = life.advisors;
  const [roleId, setRoleId] = useState<string>(advisors[0]?.id ?? '');
  const role = advisors.find((r) => r.id === roleId) ?? advisors[0];
  const lifePhotoUrl = resolveAssetUrl(assets.lifePhoto);

  return (
    <div className="spread-inner">
      {/* Left page: Charcoal vibe */}
      <div
        className="book-page book-page-left"
        style={{
          background: 'var(--paper-charcoal)',
          color: '#f4f0e6',
          padding: '28px 28px 24px',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span className="chapter-pill is-gold">{life.chapterLabel}</span>
          <h2 style={{ margin: '12px 0 6px', fontFamily: 'var(--font-serif)', fontSize: 26, lineHeight: 1.18, color: '#f4f0e6' }}>
            {life.leftHeading}
          </h2>
          <p style={{ margin: 0, fontSize: 11.5, color: 'rgba(244,240,230,0.72)', lineHeight: 1.5 }}>
            {life.leftDesc}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {advisors.map((r) => {
            const active = r.id === roleId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleId(r.id)}
                style={{
                  border: active ? '1px solid #F1CA54' : '1px solid rgba(255,255,255,0.2)',
                  background: active ? '#F1CA54' : 'rgba(255,255,255,0.06)',
                  color: active ? '#17191e' : '#f4f0e6',
                  borderRadius: 999,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.16s ease',
                }}
              >
                {r.name}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 6 }}>
          {role?.rows.map((st) => (
            <div
              key={st.code}
              style={{
                position: 'relative',
                background: 'rgba(255,255,255,0.06)',
                borderLeft: `3.5px solid ${st.color}`,
                borderRadius: '0 8px 8px 0',
                padding: '8px 12px',
                height: 60,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: st.color }}>
                  {st.code} {st.en}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#ffffff' }}>{st.label}</span>
              </div>
              <div style={{ fontSize: 10.8, lineHeight: 1.4, color: 'rgba(244,240,230,0.86)', marginTop: 2 }}>
                {st.text}
              </div>
            </div>
          ))}
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'rgba(244,240,230,0.56)', lineHeight: 1.48 }}>
          {life.leftFootnote}
        </div>
      </div>

      {/* Right page: 4 happy things */}
      <div
        className="book-page book-page-right"
        style={{
          padding: '28px 34px 26px 26px',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#2B7A5B', fontWeight: 700, letterSpacing: '0.1em' }}>
              {life.rightKicker}
            </div>
            <h2 style={{ margin: '6px 0 0', fontFamily: 'var(--font-display)', fontSize: 34, lineHeight: 1.06, color: '#17191e' }}>
              {life.rightHeadingLines[0]}
              <br />
              {life.rightHeadingLines[1] ?? ''}
            </h2>
          </div>

          <div style={{ position: 'relative', flexShrink: 0, marginTop: -6, marginRight: -4 }}>
            {lifePhotoUrl ? (
              <JournalPhoto
                src={lifePhotoUrl}
                alt={life.photoCaption}
                caption={life.photoCaption}
                dateLabel={life.photoDate}
                width={98}
                aspectRatio="1 / 1"
                rotation={4.5}
                tapeColor="#84CFAF"
              />
            ) : (
              <div
                style={{
                  width: 96,
                  padding: '8px 6px 10px',
                  background: '#fffdf7',
                  borderRadius: 4,
                  transform: 'rotate(4.5deg)',
                  boxShadow: '0 8px 18px rgba(23,25,30,0.16)',
                  textAlign: 'center',
                }}
              >
                <span
                  className="washi-tape washi-tape--top-center"
                  style={{ ['--tape-color' as string]: '#84CFAF', top: -7, width: 38, height: 11 }}
                  aria-hidden="true"
                />
                <div
                  style={{
                    height: 70,
                    background: '#e5f5ec',
                    borderRadius: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: '#23664C' }}>
                    {life.badgeBig}
                  </span>
                  <span style={{ fontSize: 8.5, color: '#23664C', fontWeight: 700, marginTop: 2 }}>
                    {life.badgeSub}
                  </span>
                </div>
                <div style={{ fontSize: 9, color: '#383b44', fontWeight: 700, marginTop: 5 }}>
                  {life.photoDate}
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 8 }}>
          {life.happyGroups.map((item, idx) => (
            <TapedNote
              key={item.code}
              variant={idx === 0 ? 'grid' : 'blush'}
              tapePosition="top-left"
              tapeColor={idx === 0 ? '#84CFAF' : '#F1CA54'}
              rotation={idx === 0 ? -1.1 : 1.1}
              style={{ padding: '20px 16px 15px' }}
              overlay={
                <div
                  style={{
                    position: 'absolute',
                    top: -10,
                    right: 12,
                    zIndex: 6,
                    background: idx === 0 ? '#2B7A5B' : '#C84B4B',
                    color: '#f4f0e6',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    fontWeight: 700,
                    padding: '3px 9px',
                    borderRadius: 2,
                    letterSpacing: '0.06em',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
                    transform: idx === 0 ? 'rotate(1.5deg)' : 'rotate(-1.5deg)',
                    pointerEvents: 'none',
                  }}
                >
                  {item.code}
                </div>
              }
            >
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 700, color: '#17191e', marginBottom: 6 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.65, color: '#2e323c' }}>{item.body}</div>
            </TapedNote>
          ))}
        </div>

        <div style={{ borderTop: '1px dashed rgba(23,25,30,0.22)', paddingTop: 12, fontSize: 12, color: '#3b3e47', lineHeight: 1.5 }}>
          {life.rightFootnote}
        </div>
      </div>
    </div>
  );
};
