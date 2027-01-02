import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Maximize2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { REVIEW_DATA } from '../../data/reviewData';
import { AUTHOR_CREDIT_TEXT, AUTHOR_SITE_URL } from '../../data/brandProtection';
import { BlessingLotDrawer } from '../book/BlessingLotDrawer';

interface BackCoverSpreadProps {
  onRestart: () => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
  onOpenMakeSame: () => void;
  skipPosterEntrance?: boolean;
}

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
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '8px 0' }}>
        <div style={{ width: 220, height: 150, borderRadius: 10, border: '1.5px dashed rgba(23,25,30,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#5a5d66' }}>
          {hasVideo ? backCover.videoReelLabel : backCover.eggTabLabel}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ width: '100%', height: 44, borderRadius: 6, background: '#17191e', color: '#f8f5ee', padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={15} />
            阅读完整复盘原文
          </span>
          <ArrowRight size={15} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, height: 34, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', color: '#17191e', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <RotateCcw size={12} /> 重翻封面
          </div>
          <div style={{ flex: 1, height: 34, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', color: '#17191e', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Download size={12} /> 二维码分享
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
  onOpenMakeSame,
  skipPosterEntrance = false,
}) => {
  const { meta, backCover } = REVIEW_DATA;
  const hasVideo = Boolean(backCover.videoUrl);
  const [blessingOnTop, setBlessingOnTop] = useState(false);
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const inlineVideoRef = useRef<HTMLVideoElement | null>(null);

  const actionButtons = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <button
        type="button"
        onClick={onOpenArticle}
        style={{
          width: '100%',
          height: 42,
          borderRadius: 6,
          border: 'none',
          background: '#17191e',
          color: '#f8f5ee',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={15} />
          阅读完整复盘原文
        </span>
        <ArrowRight size={15} />
      </button>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={onRestart}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 6,
            border: '1px solid rgba(23,25,30,0.2)',
            background: 'transparent',
            color: '#17191e',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <RotateCcw size={12} /> 重翻封面
        </button>
        <button
          type="button"
          onClick={onOpenShare}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 6,
            border: '1px solid rgba(23,25,30,0.2)',
            background: 'transparent',
            color: '#17191e',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Download size={12} /> 二维码分享
        </button>
      </div>
      <button
        type="button"
        data-brand-guard="make-same-backcover"
        onClick={onOpenMakeSame}
        style={{
          width: '100%',
          height: 34,
          borderRadius: 6,
          border: '1px solid rgba(35,102,76,0.34)',
          background: 'rgba(35,102,76,0.09)',
          color: '#1d5640',
          fontSize: 11.8,
          fontWeight: 700,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
        }}
      >
        <Sparkles size={12} color="#23664C" /> 我也要做同款 / 1v1 定制
      </button>
      <div style={{ textAlign: 'center', marginTop: -2 }}>
        <a
          href={AUTHOR_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: '#7a7e88', textDecoration: 'none', letterSpacing: '0.05em' }}
        >
          {AUTHOR_CREDIT_TEXT}
        </a>
      </div>
    </div>
  );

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

      {/* Right: Either stacked video + blessing bookmark deck, or direct blessing lot card */}
      <div
        className={skipPosterEntrance ? '' : 'poster-pop-in'}
        style={{ position: 'absolute', right: 0, top: 12, width: 396, height: 556, zIndex: 6 }}
      >
        {hasVideo ? (
          <>
            {!blessingOnTop && (
              <button
                type="button"
                className="blessing-bookmark-tab"
                onClick={() => {
                  inlineVideoRef.current?.pause();
                  setBlessingOnTop(true);
                }}
                aria-label={`抽开底下的 ${meta.nextYear} 祝福签`}
              >
                <span className="bookmark-inner">
                  <span className="bookmark-year">{meta.nextYear}</span>
                  <span className="bookmark-label">{backCover.eggTabLabel}</span>
                </span>
              </button>
            )}

            <div
              className="end-poster-card"
              onClick={() => {
                if (!blessingOnTop) {
                  inlineVideoRef.current?.pause();
                  setBlessingOnTop(true);
                }
              }}
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(160deg, #fff9ea 0%, #f5e5c1 100%)',
                border: '1.5px solid rgba(184, 59, 36, 0.28)',
                transform: blessingOnTop
                  ? 'translate3d(0, 0, 0) rotate(0deg)'
                  : 'translate3d(12px, 10px, 0) rotate(2.4deg)',
                zIndex: blessingOnTop ? 12 : 4,
                cursor: blessingOnTop ? 'default' : 'pointer',
                transition: 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'var(--font-mono)', fontSize: 9.2, fontWeight: 700, color: '#9e2d1a', background: 'rgba(184,59,36,0.1)', padding: '2px 8px', borderRadius: 999 }}>
                    <Sparkles size={11} /> {meta.nextYear} · 好运摇签筒
                  </span>
                  <h2 style={{ margin: '6px 0 0', fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, color: '#17191e' }}>
                    {backCover.eggTabLabel}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBlessingOnTop(false);
                  }}
                  style={{ border: '1px solid rgba(39,52,110,0.22)', background: 'rgba(255,255,255,0.88)', color: '#27346E', borderRadius: 999, padding: '5px 10px', fontSize: 10.6, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <ArrowLeft size={12} /> 回动画
                </button>
              </div>
              <BlessingLotDrawer />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBlessingOnTop(false);
                }}
                style={{ width: '100%', height: 36, borderRadius: 8, border: 'none', background: '#17191e', color: '#f8f5ee', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <ArrowLeft size={13} /> 返回动画故事
              </button>
            </div>

            <div
              className="end-poster-card"
              onClick={() => {
                if (blessingOnTop) setBlessingOnTop(false);
              }}
              style={{
                position: 'absolute',
                inset: 0,
                transform: blessingOnTop
                  ? 'translate3d(-12px, 10px, 0) rotate(-2.2deg)'
                  : 'translate3d(0, 0, 0) rotate(0deg)',
                zIndex: blessingOnTop ? 4 : 12,
                cursor: blessingOnTop ? 'pointer' : 'default',
                transition: 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease',
              }}
            >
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

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, margin: '8px 0' }}>
                <div style={{ position: 'relative', width: '100%', background: '#fffdf7', padding: '9px 9px 11px', borderRadius: 4, transform: 'rotate(-1deg)', boxShadow: '0 10px 24px rgba(18,22,30,0.2)', border: '1px solid rgba(23,25,30,0.08)' }}>
                  <video ref={inlineVideoRef} src={backCover.videoUrl} controls playsInline preload="metadata" style={{ width: '100%', aspectRatio: '16 / 9', display: 'block', borderRadius: 2, background: '#17191e', objectFit: 'contain' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, padding: '0 2px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: '#5a5d66' }}>{backCover.videoReelLabel}</span>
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
                <div style={{ fontSize: 11.4, color: '#4c505a', textAlign: 'center', lineHeight: 1.5 }}>
                  点击右侧朱红书签，摇出你的 {meta.nextYear} 祝福签 ▸
                </div>
              </div>

              {actionButtons}
            </div>
          </>
        ) : (
          <div
            className="end-poster-card"
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(160deg, #fff9ea 0%, #f5e5c1 100%)',
              border: '1.5px solid rgba(184, 59, 36, 0.28)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-grotesk)', fontSize: 20, fontWeight: 700, lineHeight: 1.28, color: '#17191e' }}>
                  {backCover.headlineLines[0]}
                  <br />
                  {backCover.headlineLines[1] ?? ''}
                </h2>
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 700, lineHeight: 1.25, color: '#8e2716', flexShrink: 0 }}>
                {meta.ownerName}
                <br />
                {backCover.yearSpan}
              </div>
            </div>

            <BlessingLotDrawer />

            {actionButtons}
          </div>
        )}
      </div>

      {cinemaOpen && hasVideo && (
        <div
          className="modal-backdrop"
          onClick={() => setCinemaOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="年度动画影院模式"
          style={{ zIndex: 130 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(960px, 94vw)', background: '#12141a', borderRadius: 16, padding: '16px 16px 18px', boxShadow: '0 28px 72px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, color: '#f4f0e6' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 600 }}>
                {meta.ownerName} 的 {meta.year} 年度动画故事
              </span>
              <button type="button" onClick={() => setCinemaOpen(false)} aria-label="关闭影院模式" style={{ width: 32, height: 32, borderRadius: 999, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#f4f0e6', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <video src={backCover.videoUrl} controls autoPlay playsInline style={{ width: '100%', maxHeight: '72vh', borderRadius: 8, display: 'block', background: '#000' }} />
          </div>
        </div>
      )}
    </div>
  );
};
