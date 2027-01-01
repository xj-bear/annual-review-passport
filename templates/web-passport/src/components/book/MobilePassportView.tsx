import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Download, Film, RotateCcw, RefreshCw, Sparkles, X } from 'lucide-react';
import { CoverSpread } from '../spreads/CoverSpread';
import { ProfileStampsSpread } from '../spreads/ProfileStampsSpread';
import { KnowledgeBaseSpread } from '../spreads/KnowledgeBaseSpread';
import { MarathonSpread } from '../spreads/MarathonSpread';
import { ContextArchiveSpread } from '../spreads/ContextArchiveSpread';
import { WritingRhythmSpread } from '../spreads/WritingRhythmSpread';
import { PlaybookSpread } from '../spreads/PlaybookSpread';
import { ExitSummarySpread } from '../spreads/ExitSummarySpread';
import { WechatArchiveSpread } from '../spreads/WechatArchiveSpread';
import { TapedNote } from './TapedNote';
import { REVIEW_DATA } from '../../data/reviewData';

export interface MobileSlideMeta {
  index: number;
  chapterPage: number;
  title: string;
  kind:
    | 'cover'
    | 'p1-l'
    | 'p1-r'
    | 'p2-l'
    | 'p2-r'
    | 'p2-flap'
    | 'p3-l'
    | 'p3-r'
    | 'p4-l'
    | 'p4-r'
    | 'p5-l'
    | 'p5-r'
    | 'p6-l'
    | 'p6-r'
    | 'p7-l'
    | 'p7-r'
    | 'p8-l'
    | 'p8-r'
    | 'back';
}

export const MOBILE_SLIDES: MobileSlideMeta[] = [
  { index: 0, chapterPage: 0, title: `${REVIEW_DATA.meta.year} 封面`, kind: 'cover' },
  { index: 1, chapterPage: 1, title: REVIEW_DATA.opening.chapterLabel, kind: 'p1-l' },
  { index: 2, chapterPage: 1, title: REVIEW_DATA.opening.stampsTitle, kind: 'p1-r' },
  { index: 3, chapterPage: 2, title: REVIEW_DATA.origin.chapterLabel, kind: 'p2-l' },
  { index: 4, chapterPage: 2, title: REVIEW_DATA.origin.flapHeading, kind: 'p2-flap' },
  { index: 5, chapterPage: 2, title: REVIEW_DATA.origin.rightHeading, kind: 'p2-r' },
  { index: 6, chapterPage: 3, title: REVIEW_DATA.breakthrough.chapterLabel, kind: 'p3-l' },
  { index: 7, chapterPage: 3, title: '前后对比', kind: 'p3-r' },
  { index: 8, chapterPage: 4, title: REVIEW_DATA.system.rightTitle, kind: 'p4-r' },
  { index: 9, chapterPage: 4, title: REVIEW_DATA.system.chapterLabel, kind: 'p4-l' },
  { index: 10, chapterPage: 5, title: REVIEW_DATA.rhythm.chartTitle, kind: 'p5-r' },
  { index: 11, chapterPage: 5, title: REVIEW_DATA.rhythm.chapterLabel, kind: 'p5-l' },
  { index: 12, chapterPage: 6, title: REVIEW_DATA.life.chapterLabel, kind: 'p6-l' },
  { index: 13, chapterPage: 6, title: REVIEW_DATA.life.happyTitle, kind: 'p6-r' },
  { index: 14, chapterPage: 7, title: REVIEW_DATA.summary.chapterLabel, kind: 'p7-l' },
  { index: 15, chapterPage: 7, title: REVIEW_DATA.summary.headlineLines.join(''), kind: 'p7-r' },
  { index: 16, chapterPage: 8, title: REVIEW_DATA.archive.chapterLabel, kind: 'p8-l' },
  { index: 17, chapterPage: 8, title: REVIEW_DATA.archive.cardName, kind: 'p8-r' },
  { index: 18, chapterPage: 9, title: REVIEW_DATA.backCover.eggTabLabel, kind: 'back' },
];

export function chapterToFirstMobileSlide(chapterPage: number): number {
  const found = MOBILE_SLIDES.find((s) => s.chapterPage === chapterPage);
  return found ? found.index : 0;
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

interface MobilePassportViewProps {
  slideIndex: number;
  slideDir: 'next' | 'prev';
  bookCaptureRef: React.RefObject<HTMLDivElement | null>;
  onGoToSlide: (idx: number) => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
}

const MobileFlapCard: React.FC = () => {
  const { origin } = REVIEW_DATA;
  const [showCover, setShowCover] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div style={{ width: '100%', height: '100%', perspective: 1800, position: 'relative' }}>
      <div className={`mobile-flap-flipper ${showCover ? 'is-cover' : ''}`} style={{ width: '100%', height: '100%' }}>
        <div
          className="mobile-flap-face"
          style={{
            background: 'linear-gradient(160deg, #faf7ef 0%, #f1ece0 100%)',
            padding: '22px 20px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: '#555', letterSpacing: '0.08em' }}>
                {origin.flapHeader}
              </span>
              <button
                type="button"
                onClick={() => setShowCover(true)}
                style={{ border: '1px solid rgba(23,25,30,0.18)', background: '#fffdf7', color: '#17191e', borderRadius: 999, padding: '3px 9px', fontSize: 10, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <RefreshCw size={10} /> 翻看封面
              </button>
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 700, color: '#17191e', marginTop: 6 }}>
              {origin.flapHeading}
            </div>
            <div style={{ height: 1, background: 'rgba(23,25,30,0.12)', margin: '8px 0 12px' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {origin.steps.map((item, idx) => {
                const active = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    style={{
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '8px 10px',
                      borderRadius: 7,
                      background: active ? '#17191e' : 'rgba(23,25,30,0.045)',
                      color: active ? '#f4f0e6' : '#17191e',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, opacity: 0.68, marginRight: 6 }}>{item.step}</span>
                        {item.title}
                      </span>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[1, 2, 3, 4].map((lv) => (
                          <span key={lv} style={{ width: 6, height: 6, borderRadius: 1, background: lv <= item.level ? (active ? '#E86F6F' : '#17191e') : active ? 'rgba(255,255,255,0.2)' : 'rgba(23,25,30,0.14)' }} />
                        ))}
                      </div>
                    </div>
                    {active && <div style={{ fontSize: 11, lineHeight: 1.48, marginTop: 4, color: 'rgba(244,240,230,0.86)' }}>{item.desc}</div>}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: '#5a5d66', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(23,25,30,0.1)', paddingTop: 8 }}>
            <span>点击每一步展开说明</span>
            <span>{origin.flapFooterTag}</span>
          </div>
        </div>

        <button
          type="button"
          className="mobile-flap-face is-back"
          onClick={() => setShowCover(false)}
          style={{
            border: 'none',
            cursor: 'pointer',
            background: '#17191e',
            color: '#f4f0e6',
            padding: '28px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            textAlign: 'left',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.16em', color: 'rgba(244,240,230,0.6)' }}>
            {origin.yearFrom} – {origin.yearTo}
          </span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 64, lineHeight: 0.9, color: '#E86F6F' }}>
              {origin.flapTitleLines[0]}
              <br />
              {origin.flapTitleLines[1] ?? ''}
            </div>
            <div style={{ marginTop: 16, fontFamily: 'var(--font-serif)', fontSize: 16, lineHeight: 1.5, color: '#f4f0e6' }}>
              {origin.flapSubtitleLines[0]}
              <br />
              {origin.flapSubtitleLines[1] ?? ''}
            </div>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: '#E86F6F' }}>
            点击翻开清单 →
          </span>
        </button>
      </div>
    </div>
  );
};

const MobilePosterCard: React.FC<{
  onRestart: () => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
  isPreview?: boolean;
}> = ({ onRestart, onOpenArticle, onOpenShare, isPreview = false }) => {
  const { meta, backCover } = REVIEW_DATA;
  const hasVideo = Boolean(backCover.videoUrl);
  const fortunes = backCover.eggFortunes;
  const [tab, setTab] = useState<'video' | 'egg'>(hasVideo ? 'video' : 'egg');
  const [eggOpen, setEggOpen] = useState(false);
  const [eggIndex, setEggIndex] = useState(0);
  const activeRows = eggOpen ? HEART_ROWS : GIFT_ROWS;
  const fortune = fortunes[eggIndex] ?? fortunes[0];

  const handleGiftTap = () => {
    if (!eggOpen) {
      setEggOpen(true);
      setEggIndex(0);
    } else {
      setEggIndex((i) => (i + 1) % fortunes.length);
    }
  };

  return (
    <div className="end-poster-card" style={{ width: '100%', height: '100%', borderRadius: 19, padding: '24px 22px 20px', boxShadow: 'none' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-grotesk)', fontSize: 21, fontWeight: 700, lineHeight: 1.28, color: '#17191e' }}>
            {backCover.headlineLines[0]}
            <br />
            {backCover.headlineLines[1] ?? ''}
          </h2>
          <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, lineHeight: 1.25 }}>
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
              style={{ border: 'none', borderRadius: 999, padding: '5px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', background: tab === 'video' ? '#17191e' : 'transparent', color: tab === 'video' ? '#f8f5ee' : '#4a4e58', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Film size={12} /> 动画故事
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('egg')}
            style={{ border: 'none', borderRadius: 999, padding: '5px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', background: tab === 'egg' ? '#17191e' : 'transparent', color: tab === 'egg' ? '#f8f5ee' : '#4a4e58', display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}
          >
            <Sparkles size={12} /> {backCover.eggTabLabel}
          </button>
        </div>
      </div>

      {hasVideo && tab === 'video' ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, margin: '8px 0' }}>
          <div style={{ width: '100%', background: '#fffdf7', padding: 8, borderRadius: 6, boxShadow: '0 8px 20px rgba(18,22,30,0.16)', border: '1px solid rgba(23,25,30,0.08)' }}>
            {!isPreview ? (
              <video src={backCover.videoUrl} controls playsInline preload="metadata" style={{ width: '100%', aspectRatio: '16 / 9', display: 'block', borderRadius: 4, background: '#17191e' }} />
            ) : (
              <div style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 4, background: '#17191e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f4f0e6', fontSize: 11 }}>
                {backCover.videoReelLabel}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6px 0' }}>
          <svg
            width="280"
            height="190"
            viewBox="0 0 190 130"
            onClick={handleGiftTap}
            role="button"
            tabIndex={0}
            style={{ cursor: 'pointer' }}
            aria-label={backCover.eggButtonHint}
          >
            {activeRows.map((row, r) =>
              row.split('').map((val, c) => {
                const on = val === '1';
                return (
                  <circle
                    key={`${r}-${c}`}
                    cx={c * 10 + 5}
                    cy={r * 10 + 5}
                    r={on ? 3.9 : 1.05}
                    fill={eggOpen && on ? DOT_PALETTE[(r + c) % DOT_PALETTE.length] : on ? '#17191e' : 'rgba(23,25,30,0.42)'}
                  />
                );
              })
            )}
          </svg>
          {!eggOpen ? (
            <button
              type="button"
              onClick={handleGiftTap}
              style={{ marginTop: 6, border: '1px dashed rgba(23,25,30,0.28)', background: 'rgba(255,255,255,0.6)', color: '#343844', borderRadius: 999, padding: '4px 12px', fontFamily: 'var(--font-mono)', fontSize: 10.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Sparkles size={11} color="#C84B4B" />
              {backCover.eggButtonHint}
            </button>
          ) : (
            fortune && (
              <div style={{ width: '100%', marginTop: 8 }}>
                <TapedNote variant="ruled" tapePosition="top-center" tapeColor={fortune.tape} rotation={-1} style={{ padding: '11px 13px 9px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: fortune.color }}>
                      {fortune.tag} ({eggIndex + 1}/{fortunes.length})
                    </span>
                    <button type="button" onClick={() => setEggOpen(false)} aria-label="收起彩蛋" style={{ border: 'none', background: 'transparent', padding: 2, cursor: 'pointer', color: '#6b707c' }}>
                      <X size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: 11.6, lineHeight: 1.5, color: '#242730', fontWeight: 500 }}>{fortune.text}</div>
                </TapedNote>
              </div>
            )
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" onClick={onOpenArticle} style={{ width: '100%', height: 46, borderRadius: 6, border: 'none', background: '#17191e', color: '#f8f5ee', padding: '0 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={16} /> 阅读完整复盘原文
          </span>
          <ArrowRight size={16} />
        </button>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={onRestart} style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', background: 'transparent', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <RotateCcw size={13} /> 重翻封面
          </button>
          <button type="button" onClick={onOpenShare} style={{ flex: 1, height: 36, borderRadius: 6, border: '1px solid rgba(23,25,30,0.2)', background: 'transparent', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Download size={13} /> 保存纪念卡
          </button>
        </div>
      </div>
    </div>
  );
};

interface DragState {
  pointerId: number | null;
  startX: number;
  startY: number;
  startTime: number;
  dx: number;
  locked: boolean;
  rejected: boolean;
}

interface LeavingCardState {
  idx: number;
  active: boolean;
  token: number;
}

const DECK_TOP = { x: 0, y: -6, scale: 1, rot: 0 };
const DECK_DEPTH1 = { x: 15, y: 14, scale: 0.955, rot: 3.6, dim: 0.28 };
const DECK_DEPTH2 = { x: -16, y: 24, scale: 0.915, rot: -4.2, dim: 0.48 };
const LAST_SLIDE = MOBILE_SLIDES.length - 1;
const NOOP = () => {};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const MobilePassportView: React.FC<MobilePassportViewProps> = ({
  slideIndex,
  slideDir,
  bookCaptureRef,
  onGoToSlide,
  onOpenArticle,
  onOpenShare,
}) => {
  const [scale, setScale] = useState(0.82);
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [snappingBack, setSnappingBack] = useState(false);
  const [renderedSlide, setRenderedSlide] = useState(slideIndex);
  const [leavingCard, setLeavingCard] = useState<LeavingCardState | null>(null);
  const [dropInPrev, setDropInPrev] = useState<{ idx: number; token: number } | null>(null);

  const dragRef = useRef<DragState>({ pointerId: null, startX: 0, startY: 0, startTime: 0, dx: 0, locked: false, rejected: false });
  const suppressClickRef = useRef(false);
  const leavingTimerRef = useRef<number | null>(null);
  const leavingRafRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);
  const dropPrevTimerRef = useRef<number | null>(null);
  const dragCommittedRef = useRef(false);
  const tokenRef = useRef(0);

  if (slideIndex !== renderedSlide) {
    const prev = renderedSlide;
    setRenderedSlide(slideIndex);
    if (dragCommittedRef.current) {
      dragCommittedRef.current = false;
    } else if (slideDir === 'next' && slideIndex > prev) {
      tokenRef.current += 1;
      setDropInPrev(null);
      setLeavingCard({ idx: prev, active: false, token: tokenRef.current });
    } else if (slideDir === 'prev' && slideIndex < prev) {
      tokenRef.current += 1;
      setLeavingCard(null);
      setDropInPrev({ idx: slideIndex, token: tokenRef.current });
    }
  }

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.min((vw - 56) / 436, (vh - 208) / 586, 0.92);
      setScale(Math.max(0.52, s));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    return () => {
      if (leavingTimerRef.current !== null) clearTimeout(leavingTimerRef.current);
      if (leavingRafRef.current !== null) cancelAnimationFrame(leavingRafRef.current);
      if (snapTimerRef.current !== null) clearTimeout(snapTimerRef.current);
      if (dropPrevTimerRef.current !== null) clearTimeout(dropPrevTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!leavingCard) return;
    const token = leavingCard.token;
    if (!leavingCard.active) {
      if (leavingRafRef.current !== null) cancelAnimationFrame(leavingRafRef.current);
      leavingRafRef.current = requestAnimationFrame(() => {
        leavingRafRef.current = null;
        setLeavingCard((curr) => (curr && curr.token === token ? { ...curr, active: true } : curr));
      });
    }
    if (leavingTimerRef.current !== null) clearTimeout(leavingTimerRef.current);
    leavingTimerRef.current = window.setTimeout(() => {
      setLeavingCard((curr) => (curr && curr.token === token ? null : curr));
      leavingTimerRef.current = null;
    }, 310);
  }, [leavingCard?.token, leavingCard?.active]);

  useEffect(() => {
    if (!dropInPrev) return;
    const token = dropInPrev.token;
    if (dropPrevTimerRef.current !== null) clearTimeout(dropPrevTimerRef.current);
    dropPrevTimerRef.current = window.setTimeout(() => {
      setDropInPrev((curr) => (curr && curr.token === token ? null : curr));
      dropPrevTimerRef.current = null;
    }, 300);
  }, [dropInPrev?.token]);

  const renderHalf = useCallback(
    (node: React.ReactNode, side: 'left' | 'right', interactive: boolean) => (
      <div className="mobile-single-crop">
        <div className="mobile-single-inner" style={{ left: side === 'left' ? '0%' : '-100%', pointerEvents: interactive ? 'auto' : 'none' }}>
          {node}
        </div>
      </div>
    ),
    []
  );

  const renderSlideByIndex = useCallback(
    (idx: number, interactive: boolean) => {
      const meta = MOBILE_SLIDES[idx];
      if (!meta) return null;
      switch (meta.kind) {
        case 'cover':
          return <CoverSpread onOpen={interactive ? () => onGoToSlide(1) : NOOP} />;
        case 'p1-l':
          return renderHalf(<ProfileStampsSpread settled hideEdgeSticker />, 'left', interactive);
        case 'p1-r':
          return renderHalf(<ProfileStampsSpread settled hideEdgeSticker />, 'right', interactive);
        case 'p2-l':
          return renderHalf(<KnowledgeBaseSpread showWing={false} />, 'left', interactive);
        case 'p2-r':
          return renderHalf(<KnowledgeBaseSpread showWing={false} wingOpen={false} onToggleWing={interactive ? () => onGoToSlide(4) : NOOP} />, 'right', interactive);
        case 'p2-flap':
          return <MobileFlapCard />;
        case 'p3-l':
          return renderHalf(<MarathonSpread mobileHalf="left" />, 'left', interactive);
        case 'p3-r':
          return renderHalf(<MarathonSpread mobileHalf="right" />, 'right', interactive);
        case 'p4-l':
          return renderHalf(<ContextArchiveSpread showProtrudingSticker={false} settled />, 'left', interactive);
        case 'p4-r':
          return renderHalf(<ContextArchiveSpread showProtrudingSticker={false} mobileSticker settled />, 'right', interactive);
        case 'p5-l':
          return renderHalf(<WritingRhythmSpread settled />, 'left', interactive);
        case 'p5-r':
          return renderHalf(<WritingRhythmSpread settled />, 'right', interactive);
        case 'p6-l':
          return renderHalf(<PlaybookSpread />, 'left', interactive);
        case 'p6-r':
          return renderHalf(<PlaybookSpread />, 'right', interactive);
        case 'p7-l':
          return renderHalf(<ExitSummarySpread settled />, 'left', interactive);
        case 'p7-r':
          return renderHalf(<ExitSummarySpread settled mobileSticker />, 'right', interactive);
        case 'p8-l':
          return renderHalf(<WechatArchiveSpread settled />, 'left', interactive);
        case 'p8-r':
          return renderHalf(<WechatArchiveSpread settled />, 'right', interactive);
        case 'back':
          return <MobilePosterCard onRestart={interactive ? () => onGoToSlide(0) : NOOP} onOpenArticle={interactive ? onOpenArticle : NOOP} onOpenShare={interactive ? onOpenShare : NOOP} isPreview={!interactive} />;
      }
    },
    [onGoToSlide, onOpenArticle, onOpenShare, renderHalf]
  );

  const renderCardFrame = (
    idx: number,
    interactive: boolean,
    opts: { className?: string; style?: React.CSSProperties; dimOpacity?: number; captureRef?: React.RefObject<HTMLDivElement | null>; dataTop?: boolean } = {}
  ) => {
    const meta = MOBILE_SLIDES[idx];
    if (!meta) return null;
    const cardTypeClass = meta.kind === 'cover' ? 'is-cover-card' : meta.kind === 'back' ? 'is-back-card' : '';
    const underClass = interactive ? '' : 'is-under-card';
    return (
      <div
        key={`card-${idx}`}
        ref={opts.captureRef}
        className={`mobile-deck-card mobile-passport-frame ${cardTypeClass} ${underClass} ${opts.className ?? ''}`}
        style={{ ...opts.style, pointerEvents: interactive ? 'auto' : 'none' }}
        data-mobile-slide={opts.dataTop ? idx : undefined}
        aria-hidden={!interactive}
      >
        <div className="mobile-page-surface">{renderSlideByIndex(idx, interactive)}</div>
        {typeof opts.dimOpacity === 'number' && opts.dimOpacity > 0.004 && (
          <div className="mobile-deck-dimmer" style={{ opacity: opts.dimOpacity }} aria-hidden="true" />
        )}
      </div>
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('video, input, textarea, select, [data-no-deck-drag]')) return;
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startTime: performance.now(), dx: 0, locked: false, rejected: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId || d.rejected) return;
    const rawDx = e.clientX - d.startX;
    const rawDy = e.clientY - d.startY;
    if (!d.locked) {
      if (Math.abs(rawDx) < 12 && Math.abs(rawDy) < 12) return;
      if (Math.abs(rawDy) > Math.abs(rawDx) * 0.9 || Math.abs(rawDx) < 12) {
        d.rejected = true;
        return;
      }
      d.locked = true;
      suppressClickRef.current = true;
      setSnappingBack(false);
      setIsDragging(true);
      setDropInPrev(null);
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    const atStartPullRight = slideIndex === 0 && rawDx > 0;
    const atEndPullLeft = slideIndex === LAST_SLIDE && rawDx < 0;
    const effectiveDx = (atStartPullRight || atEndPullLeft ? rawDx * 0.26 : rawDx) / Math.max(0.55, scale);
    d.dx = effectiveDx;
    setDragDx(effectiveDx);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) return;
    const wasLocked = d.locked;
    const dx = d.dx;
    const elapsed = Math.max(16, performance.now() - d.startTime);
    const velocity = Math.abs(dx) / elapsed;
    dragRef.current = { pointerId: null, startX: 0, startY: 0, startTime: 0, dx: 0, locked: false, rejected: false };
    if (!wasLocked) return;

    setIsDragging(false);
    window.setTimeout(() => { suppressClickRef.current = false; }, 60);
    const passedThreshold = !cancelled && (Math.abs(dx) >= 76 || (velocity >= 0.42 && Math.abs(dx) >= 28));

    if (passedThreshold && dx < 0 && slideIndex < LAST_SLIDE) {
      dragCommittedRef.current = true;
      tokenRef.current += 1;
      setLeavingCard({ idx: slideIndex, active: true, token: tokenRef.current });
      setSnappingBack(false);
      setDragDx(0);
      onGoToSlide(slideIndex + 1);
      return;
    }
    if (passedThreshold && dx > 0 && slideIndex > 0) {
      dragCommittedRef.current = true;
      setSnappingBack(true);
      setDragDx(0);
      onGoToSlide(slideIndex - 1);
      if (snapTimerRef.current !== null) clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => { setSnappingBack(false); snapTimerRef.current = null; }, 280);
      return;
    }

    setSnappingBack(true);
    setDragDx(0);
    if (snapTimerRef.current !== null) clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => { setSnappingBack(false); snapTimerRef.current = null; }, 280);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const pullingNext = isDragging && dragDx < 0 && slideIndex < LAST_SLIDE;
  const pullingPrev = isDragging && dragDx > 0 && slideIndex > 0;
  const nextP = pullingNext ? clamp01(Math.abs(dragDx) / 170) : 0;
  const prevP = pullingPrev ? clamp01(dragDx / 180) : 0;
  const cardTransition = isDragging
    ? 'none'
    : snappingBack
      ? 'transform 0.26s cubic-bezier(0.22, 1.08, 0.36, 1), opacity 0.22s ease'
      : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease';

  let topTransform = `translate3d(${DECK_TOP.x}px, ${DECK_TOP.y}px, 0) scale(${DECK_TOP.scale}) rotate(${DECK_TOP.rot}deg)`;
  let topDim = 0;
  if (isDragging && dragDx < 0) {
    topTransform = `translate3d(${dragDx}px, ${DECK_TOP.y + Math.abs(dragDx) * 0.045}px, 0) scale(1) rotate(${dragDx * 0.042}deg)`;
  } else if (pullingPrev) {
    topTransform = `translate3d(${lerp(DECK_TOP.x, DECK_DEPTH1.x, prevP)}px, ${lerp(DECK_TOP.y, DECK_DEPTH1.y, prevP)}px, 0) scale(${lerp(DECK_TOP.scale, DECK_DEPTH1.scale, prevP)}) rotate(${lerp(DECK_TOP.rot, DECK_DEPTH1.rot, prevP)}deg)`;
    topDim = lerp(0, DECK_DEPTH1.dim, prevP);
  } else if (isDragging && dragDx > 0 && slideIndex === 0) {
    topTransform = `translate3d(${dragDx}px, ${DECK_TOP.y}px, 0) scale(1) rotate(${dragDx * 0.032}deg)`;
  }

  const d1Transform = pullingNext
    ? `translate3d(${lerp(DECK_DEPTH1.x, DECK_TOP.x, nextP)}px, ${lerp(DECK_DEPTH1.y, DECK_TOP.y, nextP)}px, 0) scale(${lerp(DECK_DEPTH1.scale, DECK_TOP.scale, nextP)}) rotate(${lerp(DECK_DEPTH1.rot, DECK_TOP.rot, nextP)}deg)`
    : pullingPrev
      ? `translate3d(${lerp(DECK_DEPTH1.x, DECK_DEPTH2.x, prevP)}px, ${lerp(DECK_DEPTH1.y, DECK_DEPTH2.y, prevP)}px, 0) scale(${lerp(DECK_DEPTH1.scale, DECK_DEPTH2.scale, prevP)}) rotate(${lerp(DECK_DEPTH1.rot, DECK_DEPTH2.rot, prevP)}deg)`
      : `translate3d(${DECK_DEPTH1.x}px, ${DECK_DEPTH1.y}px, 0) scale(${DECK_DEPTH1.scale}) rotate(${DECK_DEPTH1.rot}deg)`;
  const d1Dim = pullingNext ? lerp(DECK_DEPTH1.dim, 0, nextP) : pullingPrev ? lerp(DECK_DEPTH1.dim, DECK_DEPTH2.dim, prevP) : DECK_DEPTH1.dim;
  const d2Transform = pullingNext
    ? `translate3d(${lerp(DECK_DEPTH2.x, DECK_DEPTH1.x, nextP)}px, ${lerp(DECK_DEPTH2.y, DECK_DEPTH1.y, nextP)}px, 0) scale(${lerp(DECK_DEPTH2.scale, DECK_DEPTH1.scale, nextP)}) rotate(${lerp(DECK_DEPTH2.rot, DECK_DEPTH1.rot, nextP)}deg)`
    : `translate3d(${DECK_DEPTH2.x}px, ${DECK_DEPTH2.y}px, 0) scale(${DECK_DEPTH2.scale}) rotate(${DECK_DEPTH2.rot}deg)`;
  const d2Dim = pullingNext ? lerp(DECK_DEPTH2.dim, DECK_DEPTH1.dim, nextP) : DECK_DEPTH2.dim;
  const prevCardTransform = `translate3d(${-450 + dragDx * 1.05}px, ${lerp(14, DECK_TOP.y, prevP)}px, 0) scale(1) rotate(${lerp(-13, 0, prevP)}deg)`;

  const visibleSet = new Set<number>();
  if (leavingCard) visibleSet.add(leavingCard.idx);
  if (pullingPrev) visibleSet.add(slideIndex - 1);
  visibleSet.add(slideIndex);
  if (slideIndex + 1 <= LAST_SLIDE) visibleSet.add(slideIndex + 1);
  if (slideIndex + 2 <= LAST_SLIDE) visibleSet.add(slideIndex + 2);
  const orderedIndices = Array.from(visibleSet).sort((a, b) => a - b);
  const isPrevDropActive = dropInPrev !== null && dropInPrev.idx === slideIndex;

  return (
    <div
      className="mobile-passport-scaler"
      style={{ width: '100vw', height: '100dvh', position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingTop: 52, paddingBottom: 92 }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}>
        <div
          className={`mobile-deck-stage ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onClickCapture={handleClickCapture}
        >
          {orderedIndices.map((idx) => {
            if (leavingCard && idx === leavingCard.idx && idx !== slideIndex) {
              return renderCardFrame(idx, false, {
                style: {
                  zIndex: 45,
                  transform: leavingCard.active ? 'translate3d(-520px, 24px, 0) scale(0.95) rotate(-17deg)' : `translate3d(${DECK_TOP.x}px, ${DECK_TOP.y}px, 0) scale(${DECK_TOP.scale}) rotate(${DECK_TOP.rot}deg)`,
                  opacity: leavingCard.active ? 0 : 1,
                  transition: leavingCard.active ? 'transform 0.28s cubic-bezier(0.32, 0.04, 0.22, 1), opacity 0.25s ease' : 'none',
                },
              });
            }
            if (pullingPrev && idx === slideIndex - 1) {
              return renderCardFrame(idx, false, { style: { zIndex: 42, transform: prevCardTransform, transition: 'none', boxShadow: '0 22px 44px rgba(8, 18, 12, 0.34)' } });
            }
            if (idx === slideIndex) {
              return renderCardFrame(idx, true, {
                captureRef: bookCaptureRef,
                dataTop: true,
                className: isPrevDropActive ? 'mobile-deck-drop-in-prev' : undefined,
                style: { zIndex: 30, transform: isPrevDropActive ? undefined : topTransform, transition: isPrevDropActive ? undefined : cardTransition, opacity: 1 },
                dimOpacity: topDim,
              });
            }
            if (idx === slideIndex + 1) {
              return renderCardFrame(idx, false, { style: { zIndex: 20, transform: d1Transform, transition: cardTransition, opacity: 1 }, dimOpacity: d1Dim });
            }
            return renderCardFrame(idx, false, { style: { zIndex: 10, transform: d2Transform, transition: cardTransition, opacity: 1 }, dimOpacity: d2Dim });
          })}
        </div>
      </div>
    </div>
  );
};
