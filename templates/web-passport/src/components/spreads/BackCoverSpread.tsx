import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  Film,
  Maximize2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { REVIEW_DATA } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';

interface BackCoverSpreadProps {
  onRestart: () => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
  skipPosterEntrance?: boolean;
}

const GIFT_ROWS = [
  '0000000000000000000',
  '0000001100011000000',
  '0000011110111100000',
  '0000000111110000000',
  '0000111111111110000',
  '0000111101011110000',
  '0000000000000000000',
  '0000011101011100000',
  '0000011101011100000',
  '0000011101011100000',
  '0000011101011100000',
  '0000011101011100000',
  '0000000000000000000',
];

const HEART_ROWS = [
  '0000000000000000000',
  '0000111100011110000',
  '0001111110111111000',
  '0011111111111111100',
  '0011111111111111100',
  '0001111111111111000',
  '0000111111111110000',
  '0000011111111100000',
  '0000001111111000000',
  '0000000111110000000',
  '0000000011100000000',
  '0000000001000000000',
  '0000000000000000000',
];

const DOT_PALETTE = ['#E86F6F', '#F1CA54', '#84CFAF', '#4B5AE4'];

export const BackPosterCardPreview: React.FC = () => {
  const { meta, backCover } = REVIEW_DATA;
  const hasVideo = Boolean(backCover.videoUrl);

  return (
    <div
      className="end-poster-card"
      aria-hidden="true"
      style={{ width: 396, height: 556, pointerEvents: 'none' }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-grotesk)', fontSize: 20, fontWeight: 700, lineHeight: 1.28, color: '#17191e' }}>
            {backCover.headlineLines[0]}
            <br />
            {backCover.headlineLines[1] ?? ''}
          </h2>
          <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, lineHeight: 1.25, color: '#383b44' }}>
            {meta.ownerName}
            <br />
            {backCover.yearSpan}
          </div>
        </div>
        <div style={{ display: 'inline-flex', gap: 4, marginTop: 12, padding: 3, borderRadius: 999, background: 'rgba(23,25,30,0.07)' }}>
          {hasVideo && (
            <div style={{ borderRadius: 999, padding: '5px 12px', fontSize: 11.5, fontWeight: 700, background: '#17191e', color: '#f8f5ee', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Film size={12} /> 动画故事
            </div>
          )}
          <div style={{ borderRadius: 999, padding: '5px 12px', fontSize: 11.5, fontWeight: 700, background: hasVideo ? 'transparent' : '#17191e', color: hasVideo ? '#4a4e58' : '#f8f5ee', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={12} /> {backCover.eggTabLabel}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '8px 0' }}>
        <div style={{ width: 220, height: 150, borderRadius: 10, border: '1.5px dashed rgba(23,25,30,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#5a5d66' }}>
          {hasVideo ? backCover.videoReelLabel : backCover.eggTabLabel}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ width: '100%', height: 46, borderRadius: 6, background: '#17191e', color: '#f8f5ee', padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={16} />
            阅读完整复盘原文
          </span>
          <ArrowRight size={16} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', color: '#17191e', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <RotateCcw size={13} /> 重翻封面
          </div>
          <div style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', color: '#17191e', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Download size={13} /> 保存纪念卡
          </div>
        </div>
      </div>
    </div>
  );
};

export const BackCoverSpread: React.FC<BackCoverSpreadProps> = ({
  onRestart,
  onOpenArticle,
  onOpenShare,
  skipPosterEntrance = false,
}) => {
  const { meta, backCover } = REVIEW_DATA;
  const hasVideo = Boolean(backCover.videoUrl);
  const fortunes = backCover.eggFortunes;

  const [tab, setTab] = useState<'video' | 'egg'>(hasVideo ? 'video' : 'egg');
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [eggOpen, setEggOpen] = useState(false);
  const [eggIndex, setEggIndex] = useState(0);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const inlineVideoRef = useRef<HTMLVideoElement | null>(null);

  const dots = useMemo(() => {
    const activeRows = eggOpen ? HEART_ROWS : GIFT_ROWS;
    const arr: { r: number; c: number; on: boolean }[] = [];
    activeRows.forEach((row, r) => {
      row.split('').forEach((val, c) => {
        arr.push({ r, c, on: val === '1' });
      });
    });
    return arr;
  }, [eggOpen]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: ((e.clientX - rect.left) / rect.width) * 19,
      y: ((e.clientY - rect.top) / rect.height) * 13,
    });
  };

  const handleToggleGift = () => {
    if (!eggOpen) {
      setEggOpen(true);
      setEggIndex(0);
    } else {
      setEggIndex((i) => (i + 1) % fortunes.length);
    }
  };

  const currentFortune = fortunes[eggIndex] ?? fortunes[0];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Left: Clean navy leather back cover */}
      <div
        className="leather-cover is-back-cover"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 430,
          height: 580,
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 30px 28px',
        }}
      >
        <div className="leather-grain-overlay" />
        <div className="leather-spine-groove is-right" />
        <div style={{ opacity: 0.1 }} aria-hidden="true">&nbsp;</div>
        <svg width="82" height="66" viewBox="0 0 80 64" aria-hidden="true" style={{ position: 'relative', zIndex: 2, opacity: 0.58 }}>
          <rect x="14" y="6" width="52" height="22" rx="11" fill="#171f42" />
          <rect x="14" y="34" width="52" height="22" rx="11" fill="#171f42" />
          <path d="M18 30 L62 12 L62 34 L18 52 Z" fill="#27346E" opacity="0.7" />
        </svg>
        <div style={{ position: 'relative', zIndex: 2, fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.18em', color: 'rgba(219, 227, 240, 0.72)' }}>
          {meta.ownerName} · {meta.year} 年度总结
        </div>
      </div>

      {/* Right: Poster card */}
      <div
        className={`end-poster-card${skipPosterEntrance ? '' : ' poster-pop-in'}`}
        style={{ position: 'absolute', right: 0, top: 12, width: 396, height: 556 }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-grotesk)', fontSize: 20, fontWeight: 700, lineHeight: 1.28, color: '#17191e' }}>
              {backCover.headlineLines[0]}
              <br />
              {backCover.headlineLines[1] ?? ''}
            </h2>
            <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, lineHeight: 1.25, color: '#383b44' }}>
              {meta.ownerName}
              <br />
              {backCover.yearSpan}
            </div>
          </div>

          <div style={{ display: 'inline-flex', gap: 4, marginTop: 12, padding: 3, borderRadius: 999, background: 'rgba(23,25,30,0.07)' }}>
            {hasVideo && (
              <button
                type="button"
                onClick={() => setTab('video')}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: tab === 'video' ? '#17191e' : 'transparent',
                  color: tab === 'video' ? '#f8f5ee' : '#4a4e58',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  transition: 'all 0.16s ease',
                }}
              >
                <Film size={12} /> 动画故事
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                inlineVideoRef.current?.pause();
                setTab('egg');
              }}
              style={{
                border: 'none',
                borderRadius: 999,
                padding: '5px 12px',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                background: tab === 'egg' ? '#17191e' : 'transparent',
                color: tab === 'egg' ? '#f8f5ee' : '#4a4e58',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                transition: 'all 0.16s ease',
              }}
            >
              <Sparkles size={12} /> {backCover.eggTabLabel}
            </button>
          </div>
        </div>

        {hasVideo && tab === 'video' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '8px 0' }}>
            <div style={{ position: 'relative', width: '100%', background: '#fffdf7', padding: '9px 9px 11px', borderRadius: 4, transform: 'rotate(-1deg)', boxShadow: '0 10px 24px rgba(18, 22, 30, 0.2), 0 1px 3px rgba(18, 22, 30, 0.1)', border: '1px solid rgba(23,25,30,0.08)' }}>
              <span className="washi-tape washi-tape--corner-left" style={{ ['--tape-color' as string]: '#F1CA54' }} aria-hidden="true" />
              <span className="washi-tape washi-tape--corner-right" style={{ ['--tape-color' as string]: '#84CFAF' }} aria-hidden="true" />
              <video
                ref={inlineVideoRef}
                src={backCover.videoUrl}
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', aspectRatio: '16 / 9', display: 'block', borderRadius: 2, background: '#17191e', objectFit: 'contain' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, padding: '0 2px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: '#5a5d66', letterSpacing: '0.04em' }}>
                  {backCover.videoReelLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    inlineVideoRef.current?.pause();
                    setCinemaOpen(true);
                  }}
                  style={{ border: '1px solid rgba(23,25,30,0.18)', background: '#f4f0e6', color: '#17191e', borderRadius: 999, padding: '3px 10px', fontSize: 10.5, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <Maximize2 size={10.5} /> 影院放大
                </button>
              </div>
            </div>
            <div style={{ fontSize: 11.6, color: '#4c505a', textAlign: 'center', lineHeight: 1.5 }}>
              {backCover.backHint}
            </div>
          </div>
        ) : (
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6px 0' }}>
            <svg
              width="290"
              height="198"
              viewBox="0 0 190 130"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setCursor(null)}
              onClick={handleToggleGift}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleGift();
                }
              }}
              style={{ cursor: 'pointer' }}
              aria-label={`互动圆点矩阵礼物图案（${backCover.eggButtonHint}）`}
            >
              {dots.map((d) => {
                let baseR = d.on ? 3.9 : 1.05;
                let fill =
                  eggOpen && d.on
                    ? DOT_PALETTE[(d.r + d.c) % DOT_PALETTE.length]
                    : d.on
                      ? '#17191e'
                      : 'rgba(23,25,30,0.42)';
                if (cursor) {
                  const dist = Math.hypot(cursor.x - (d.c + 0.5), cursor.y - (d.r + 0.5));
                  if (dist < 2.8) {
                    baseR += (1 - dist / 2.8) * 1.45;
                    if (d.on && !eggOpen) fill = '#3C4BE0';
                  }
                }
                return (
                  <circle
                    key={`${d.r}-${d.c}`}
                    cx={d.c * 10 + 5}
                    cy={d.r * 10 + 5}
                    r={baseR}
                    fill={fill}
                    style={{ transition: 'r 0.22s ease, fill 0.28s ease' }}
                  />
                );
              })}
            </svg>

            {!eggOpen ? (
              <button
                type="button"
                onClick={handleToggleGift}
                style={{
                  marginTop: 6,
                  border: '1px dashed rgba(23,25,30,0.28)',
                  background: 'rgba(255,255,255,0.55)',
                  color: '#343844',
                  borderRadius: 999,
                  padding: '4px 12px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Sparkles size={11} color="#C84B4B" />
                {backCover.eggButtonHint}
              </button>
            ) : (
              currentFortune && (
                <div style={{ width: '100%', marginTop: 8 }} className="ink-pop-item" key={eggIndex}>
                  <TapedNote variant="ruled" tapePosition="top-center" tapeColor={currentFortune.tape} rotation={-1.1} style={{ padding: '12px 14px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: currentFortune.color }}>
                        {currentFortune.tag} ({eggIndex + 1}/{fortunes.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setEggOpen(false)}
                        aria-label="收起彩蛋"
                        style={{ border: 'none', background: 'transparent', padding: 2, cursor: 'pointer', color: '#6b707c', display: 'flex' }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                    <div style={{ fontSize: 11.8, lineHeight: 1.5, color: '#242730', fontWeight: 500 }}>
                      {currentFortune.text}
                    </div>
                  </TapedNote>
                </div>
              )
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            onClick={onOpenArticle}
            style={{ width: '100%', height: 46, borderRadius: 6, border: 'none', background: '#17191e', color: '#f8f5ee', padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={16} />
              阅读完整复盘原文
            </span>
            <ArrowRight size={16} />
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onRestart}
              style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', background: 'transparent', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <RotateCcw size={13} />
              重翻封面
            </button>
            <button
              type="button"
              onClick={onOpenShare}
              style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', background: 'transparent', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
            >
              <Download size={13} />
              保存纪念卡
            </button>
          </div>
        </div>
      </div>

      {cinemaOpen && hasVideo && (
        <div
          className="modal-backdrop"
          onClick={() => setCinemaOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="年度视频影院模式"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'min(92vw, 960px)', background: '#12151c', borderRadius: 16, padding: '14px 14px 18px', boxShadow: '0 24px 64px rgba(0,0,0,0.65)', position: 'relative' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, padding: '0 4px', color: '#f4f0e6' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em' }}>
                {meta.ownerName} · {backCover.videoReelLabel}
              </span>
              <button
                type="button"
                onClick={() => setCinemaOpen(false)}
                aria-label="关闭影院模式"
                style={{ width: 32, height: 32, borderRadius: 999, border: '1px solid rgba(255,255,255,0.24)', background: 'rgba(255,255,255,0.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <video src={backCover.videoUrl} controls autoPlay playsInline style={{ width: '100%', maxHeight: '76vh', borderRadius: 8, background: '#000' }} />
          </div>
        </div>
      )}
    </div>
  );
};
