import React, { useState } from 'react';
import { ExternalLink, ZoomIn } from 'lucide-react';
import { REVIEW_DATA, resolveAssetUrl } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';
import { PhotoLightbox } from '../book/JournalPhoto';

interface WechatArchiveSpreadProps {
  settled?: boolean;
}

const TICKET_STYLES = [
  { cls: 'journal-ticket--stamp', tapeCls: 'washi-tape--top-center', tapeColor: '#F1CA54', tapeW: 40, color: '#27346E' },
  { cls: 'journal-ticket--memo', tapeCls: 'washi-tape--top-left', tapeColor: '#84CFAF', tapeW: 36, color: '#C84B4B' },
  { cls: 'journal-ticket--stub', tapeCls: 'washi-tape--corner-right', tapeColor: '#E86F6F', tapeW: 32, color: '#23664C' },
];

export const WechatArchiveSpread: React.FC<WechatArchiveSpreadProps> = ({
  settled = true,
}) => {
  const { archive, meta, assets } = REVIEW_DATA;
  const tags = archive.tags;
  const [selectedTagId, setSelectedTagId] = useState<string>(tags[0]?.id ?? '');
  const [qrZoomOpen, setQrZoomOpen] = useState(false);

  const activeTopic = tags.find((t) => t.id === selectedTagId) ?? tags[0];
  const qrUrl = resolveAssetUrl(assets.qrCode);

  return (
    <div className="spread-inner">
      {/* Left page: Stat tickets + topic tags */}
      <div
        className="book-page book-page-left"
        style={{
          background:
            'linear-gradient(rgba(39,52,110,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(39,52,110,0.035) 1px, transparent 1px), #f6f2e8',
          backgroundSize: '18px 18px, 18px 18px, auto',
          padding: '26px 26px 22px',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span className="chapter-pill">{archive.chapterLabel}</span>
          <h2 style={{ margin: '10px 0 4px', fontFamily: 'var(--font-display)', fontSize: 28, lineHeight: 1.08, color: '#17191e' }}>
            {archive.title}
          </h2>
          <p style={{ margin: 0, fontSize: 11.2, color: '#555a66', lineHeight: 1.45 }}>
            {archive.subtitle}
          </p>
        </div>

        <div className="journal-ticket-grid">
          {archive.stats.map((stat, idx) => {
            const st = TICKET_STYLES[idx] ?? TICKET_STYLES[0];
            return (
              <div
                key={stat.label}
                className={`journal-ticket ${st.cls} ${settled ? 'ink-pop-item' : ''}`}
                style={{ animationDelay: settled ? `${idx * 65}ms` : undefined }}
              >
                <span
                  className={`washi-tape ${st.tapeCls}`}
                  style={{ ['--tape-color' as string]: st.tapeColor, top: -7, width: st.tapeW, height: 11 }}
                  aria-hidden="true"
                />
                <div className="journal-ticket-value" style={{ color: st.color }}>
                  {stat.value}
                </div>
                <div className="journal-ticket-label">{stat.label}</div>
                <div className="journal-ticket-sub">{stat.sub}</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 7px', marginTop: 10, alignContent: 'flex-start' }}>
          {tags.map((item) => {
            const active = item.id === selectedTagId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedTagId(item.id)}
                style={{
                  position: 'relative',
                  border: active ? `1.8px solid ${item.color}` : `1px solid ${item.color}40`,
                  background: active ? item.color : item.bg,
                  color: active ? '#fffdf8' : item.color,
                  borderRadius: 4,
                  padding: '5px 9px',
                  fontSize: 10.8,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transform: `rotate(${active ? 0 : item.rotation}deg) scale(${active ? 1.04 : 1})`,
                  boxShadow: active ? `0 6px 14px ${item.color}36` : '0 2px 5px rgba(23,25,30,0.08)',
                  transition: 'all 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.tag}
              </button>
            );
          })}
        </div>

        {activeTopic && (
          <TapedNote
            variant="ruled"
            tapePosition="top-center"
            tapeColor={activeTopic.color}
            rotation={-0.8}
            style={{ height: 112, flexShrink: 0, padding: '12px 14px 10px', marginTop: 10 }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.2, fontWeight: 700, color: activeTopic.color, marginBottom: 4, letterSpacing: '0.03em' }}>
              {activeTopic.tag} · {activeTopic.summary}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {activeTopic.samples.map((title) => (
                <div key={title} style={{ fontSize: 10.5, lineHeight: 1.38, color: '#252830', display: 'flex', gap: 5, alignItems: 'flex-start' }}>
                  <span style={{ color: activeTopic.color, fontWeight: 700 }}>·</span>
                  <span>{title}</span>
                </div>
              ))}
            </div>
          </TapedNote>
        )}
      </div>

      {/* Right page: QR / Brand card */}
      <div
        className="book-page book-page-right"
        style={{
          background: 'linear-gradient(155deg, #fbf4e9 0%, #f1e6d2 100%)',
          padding: '28px 34px 24px 28px',
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color: '#2B7A5B' }}>
            {archive.rightKicker}
          </div>
          <h2 style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)', fontSize: 34, lineHeight: 1.06, color: '#17191e' }}>
            {archive.rightTitle}
          </h2>
        </div>

        <div style={{ position: 'relative', marginTop: 6 }}>
          {qrUrl ? (
            <button
              type="button"
              className="photo-zoom-trigger"
              onClick={() => setQrZoomOpen(true)}
              aria-label={`放大查看 ${archive.cardName} 二维码`}
              title="点击放大方便扫码"
              style={{
                position: 'relative',
                background: '#fffdf8',
                border: '1px solid rgba(23,25,30,0.09)',
                borderRadius: 6,
                padding: '12px 12px 14px',
                boxShadow: '0 14px 30px rgba(18, 22, 30, 0.16)',
                transform: 'rotate(-1.2deg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span className="washi-tape washi-tape--corner-left" style={{ ['--tape-color' as string]: '#F1CA54', top: -9, width: 42, height: 14 }} aria-hidden="true" />
              <span className="washi-tape washi-tape--corner-right" style={{ ['--tape-color' as string]: '#84CFAF', top: -9, width: 42, height: 14 }} aria-hidden="true" />
              <div style={{ position: 'relative', width: 186, height: 186, borderRadius: 4, overflow: 'hidden', background: '#ffffff' }}>
                <img src={qrUrl} alt={archive.cardName} loading="lazy" draggable={false} decoding="async" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                <span className="journal-photo-zoom-hint" aria-hidden="true">
                  <ZoomIn size={13} />
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 700, color: '#17191e' }}>
                {archive.cardName}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: '#757a85', letterSpacing: '0.08em' }}>
                {archive.cardHint}
              </div>
            </button>
          ) : (
            <div
              style={{
                position: 'relative',
                background: '#fffdf8',
                border: '1px solid rgba(23,25,30,0.09)',
                borderRadius: 6,
                padding: '18px 22px 20px',
                boxShadow: '0 14px 30px rgba(18, 22, 30, 0.14)',
                transform: 'rotate(-1.2deg)',
                width: 224,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span className="washi-tape washi-tape--corner-left" style={{ ['--tape-color' as string]: '#F1CA54', top: -9, width: 42, height: 14 }} aria-hidden="true" />
              <span className="washi-tape washi-tape--corner-right" style={{ ['--tape-color' as string]: '#84CFAF', top: -9, width: 42, height: 14 }} aria-hidden="true" />
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: '50%',
                  background: '#27346E',
                  color: '#f4f0e6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: 42,
                  letterSpacing: '0.04em',
                }}
              >
                {meta.year.slice(-2)}
              </div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: '#17191e' }}>
                {archive.cardName}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: '#757a85', lineHeight: 1.5 }}>
                {archive.cardHint}
              </div>
            </div>
          )}
        </div>

        <TapedNote variant="kraft" tapePosition="top-left" tapeColor="#E86F6F" rotation={1} style={{ width: '100%', padding: '13px 16px 12px', textAlign: 'left', marginTop: 4 }}>
          <div style={{ fontSize: 11.8, lineHeight: 1.56, color: '#2a2219' }}>
            {archive.valueNote}
          </div>
        </TapedNote>

        {meta.homeUrl ? (
          <a
            href={meta.homeUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 18px',
              borderRadius: 999,
              background: '#1e2742',
              color: '#f8f5ee',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
              boxShadow: '0 6px 16px rgba(23, 25, 30, 0.18)',
            }}
          >
            {archive.homeButtonText} <ExternalLink size={12} />
          </a>
        ) : (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#5a5d66', letterSpacing: '0.1em' }}>
            {meta.ownerEn} · {meta.year}
          </div>
        )}
      </div>

      {qrUrl && (
        <PhotoLightbox
          open={qrZoomOpen}
          src={qrUrl}
          alt={archive.cardName}
          caption={`扫码关注「${archive.cardName}」`}
          dateLabel={`${meta.ownerEn} · ${meta.year}`}
          onClose={() => setQrZoomOpen(false)}
        />
      )}
    </div>
  );
};
