import React, { useEffect, useState } from 'react';
import { BookDetails } from './BookDetails';
import { CoverSpread } from '../spreads/CoverSpread';
import { ProfileStampsSpread } from '../spreads/ProfileStampsSpread';
import { KnowledgeBaseSpread } from '../spreads/KnowledgeBaseSpread';
import { MarathonSpread } from '../spreads/MarathonSpread';
import { ContextArchiveSpread } from '../spreads/ContextArchiveSpread';
import { WritingRhythmSpread } from '../spreads/WritingRhythmSpread';
import { PlaybookSpread } from '../spreads/PlaybookSpread';
import { ExitSummarySpread } from '../spreads/ExitSummarySpread';
import { WechatArchiveSpread } from '../spreads/WechatArchiveSpread';
import { BackCoverSpread, BackPosterCardPreview } from '../spreads/BackCoverSpread';
import { REVIEW_DATA } from '../../data/reviewData';

interface PassportBookProps {
  currentPage: number;
  prevPage: number;
  flipToken: number;
  wingOpen: boolean;
  onToggleWing: () => void;
  bookCaptureRef: React.RefObject<HTMLDivElement | null>;
  onGoToPage: (page: number) => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
}

type TransitionKind =
  | 'cover-open'
  | 'cover-close'
  | 'spread'
  | 'back-close'
  | 'back-open'
  | 'back-to-front'
  | 'front-to-back';

interface FlipTransition {
  token: number;
  from: number;
  to: number;
  dir: 'next' | 'prev';
  kind: TransitionKind;
  duration: number;
}

const renderInnerSpread = (
  page: number,
  settled: boolean,
  wingOpen: boolean,
  onToggleWing: () => void
) => {
  switch (page) {
    case 1:
      return <ProfileStampsSpread settled={settled} />;
    case 2:
      return (
        <KnowledgeBaseSpread
          flapMode={settled ? 'interactive' : 'closed-static'}
          wingOpen={wingOpen}
          onToggleWing={onToggleWing}
        />
      );
    case 3:
      return <MarathonSpread settled={settled} />;
    case 4:
      return <ContextArchiveSpread showProtrudingSticker={settled} settled={settled} />;
    case 5:
      return <WritingRhythmSpread settled={settled} />;
    case 6:
      return <PlaybookSpread />;
    case 7:
      return <ExitSummarySpread settled={settled} />;
    case 8:
      return <WechatArchiveSpread settled={settled} />;
    default:
      return <ProfileStampsSpread settled={settled} />;
  }
};

interface SpreadHalfProps {
  page: number;
  side: 'left' | 'right';
  withFrame?: boolean;
}

const SpreadHalf: React.FC<SpreadHalfProps> = ({ page, side, withFrame = false }) => {
  const isLeft = side === 'left';
  return (
    <div className={`spread-half-clip ${isLeft ? 'is-left' : 'is-right'} ${withFrame ? 'with-frame' : ''}`}>
      <div className="spread-half-inner" style={{ left: isLeft ? '0%' : '-100%' }}>
        {renderInnerSpread(page, false, false, () => {})}
      </div>
      <div className={`half-spine-shade ${isLeft ? 'is-left' : 'is-right'}`} aria-hidden="true" />
    </div>
  );
};

const StripSlice: React.FC<{
  page: number;
  side: 'left' | 'right';
  sliceIndex: number;
}> = ({ page, side, sliceIndex }) => {
  const isLeft = side === 'left';
  return (
    <div className="curved-strip-viewport">
      <div className="curved-strip-half" style={{ left: `-${sliceIndex * 100}%` }}>
        <div className="curved-strip-spread" style={{ left: isLeft ? '0%' : '-100%' }}>
          {renderInnerSpread(page, false, false, () => {})}
        </div>
      </div>
    </div>
  );
};

const CurvedTurningLeaf: React.FC<{
  fromPage: number;
  toPage: number;
  dir: 'next' | 'prev';
}> = ({ fromPage, toPage, dir }) => {
  const isNext = dir === 'next';

  const renderNestedStrip = (depth: number): React.ReactNode => {
    const frontSliceIndex = isNext ? depth : 3 - depth;
    const backSliceIndex = isNext ? 3 - depth : depth;
    const frontSide = isNext ? 'right' : 'left';
    const backSide = isNext ? 'left' : 'right';
    const stripClass = `curved-strip curved-strip-${depth} ${isNext ? 'is-next' : 'is-prev'}`;

    return (
      <div className={stripClass}>
        <div className={`curved-face curved-face-front ${depth === 3 ? (isNext ? 'round-right' : 'round-left') : ''}`}>
          <StripSlice page={fromPage} side={frontSide} sliceIndex={frontSliceIndex} />
          <div className={`curved-lighting lighting-front-${depth} ${isNext ? 'is-next' : 'is-prev'}`} />
        </div>
        <div className={`curved-face curved-face-back ${depth === 3 ? (isNext ? 'round-left' : 'round-right') : ''}`}>
          <StripSlice page={toPage} side={backSide} sliceIndex={backSliceIndex} />
          <div className={`curved-lighting lighting-back-${depth} ${isNext ? 'is-next' : 'is-prev'}`} />
        </div>
        {depth < 3 && renderNestedStrip(depth + 1)}
      </div>
    );
  };

  return (
    <div className="curved-leaf-layer" aria-hidden="true">
      {renderNestedStrip(0)}
    </div>
  );
};

const BackCoverFace: React.FC = () => (
  <div
    className="leather-cover is-back-cover"
    style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '40px 30px 28px',
      borderRadius: '18px 12px 12px 18px',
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
      {REVIEW_DATA.meta.ownerName} · {REVIEW_DATA.meta.year} 年度总结
    </div>
  </div>
);

function computeTransition(token: number, from: number, to: number): FlipTransition {
  const dir: 'next' | 'prev' = to > from ? 'next' : 'prev';
  let kind: TransitionKind = 'spread';
  let duration = 740;

  if (from === 9 && to === 0) {
    kind = 'back-to-front';
    duration = 960;
  } else if (from === 0 && to === 9) {
    kind = 'front-to-back';
    duration = 960;
  } else if (from === 0 && to >= 1 && to <= 8) {
    kind = 'cover-open';
    duration = 740;
  } else if (to === 0 && from >= 1 && from <= 8) {
    kind = 'cover-close';
    duration = 740;
  } else if (to === 9 && from >= 1 && from <= 8) {
    kind = 'back-close';
    duration = 820;
  } else if (from === 9 && to >= 1 && to <= 8) {
    kind = 'back-open';
    duration = 840;
  }

  return { token, from, to, dir, kind, duration };
}

export const PassportBook: React.FC<PassportBookProps> = ({
  currentPage,
  prevPage,
  flipToken,
  wingOpen,
  onToggleWing,
  bookCaptureRef,
  onGoToPage,
  onOpenArticle,
  onOpenShare,
}) => {
  const [scale, setScale] = useState(1);
  const [settledToken, setSettledToken] = useState<number>(flipToken);
  const [lastTransitionKind, setLastTransitionKind] = useState<TransitionKind | null>(null);

  const activeTransition =
    flipToken > 0 && flipToken !== settledToken && prevPage !== currentPage
      ? computeTransition(flipToken, prevPage, currentPage)
      : null;

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const baseW = 1160;
      const baseH = 684;
      const s = Math.min((vw - 140) / baseW, (vh - 118) / baseH, 1.04);
      setScale(Math.max(0.42, s));
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    if (!activeTransition) return;
    const finishedKind = activeTransition.kind;
    const finishedToken = activeTransition.token;
    const timer = window.setTimeout(() => {
      setLastTransitionKind(finishedKind);
      setSettledToken(finishedToken);
    }, activeTransition.duration);
    return () => clearTimeout(timer);
  }, [activeTransition?.token, activeTransition?.duration]);

  const renderSettled = () => {
    if (currentPage === 0) {
      return (
        <div className="cover-centered-slot" key="settled-0" style={{ transformStyle: 'preserve-3d' }}>
          <div className="book-drop-shadow is-cover-shadow" aria-hidden="true" />
          <BookDetails page={0} layer="under" />
          <div style={{ width: '100%', height: '100%', position: 'relative', zIndex: 5, transform: 'translateZ(20px)' }}>
            <CoverSpread onOpen={() => onGoToPage(1)} />
          </div>
        </div>
      );
    }

    if (currentPage === 9) {
      return (
        <div key="settled-9" style={{ width: '100%', height: '100%', position: 'relative' }}>
          <BackCoverSpread
            onRestart={() => onGoToPage(0)}
            onOpenArticle={onOpenArticle}
            onOpenShare={onOpenShare}
            skipPosterEntrance={lastTransitionKind === 'back-close' || lastTransitionKind === 'front-to-back'}
          />
        </div>
      );
    }

    const shiftForWing = currentPage === 2 && wingOpen;
    const leftPad = Math.round(5 + (currentPage - 1) * 0.8);
    const rightPad = Math.round(5 + (8 - currentPage) * 0.8);
    return (
      <div
        className="spread-shell-outer"
        key={`settled-${currentPage}`}
        style={{
          transform: shiftForWing ? 'translateX(-82px)' : 'translateX(0)',
          transition: 'transform 0.48s cubic-bezier(0.24, 0.08, 0.22, 1)',
        }}
      >
        <div className="book-drop-shadow" aria-hidden="true" />
        <BookDetails page={currentPage} layer="under" />
        <div className="spread-shell" style={{ paddingLeft: leftPad, paddingRight: rightPad, transition: 'padding 0.4s ease' }}>
          <div style={{ width: '100%', height: '100%', position: 'relative', zIndex: 2 }}>
            {renderInnerSpread(currentPage, true, wingOpen, onToggleWing)}
          </div>
          <BookDetails page={currentPage} layer="over" />
        </div>
      </div>
    );
  };

  const renderTransition = (tr: FlipTransition) => {
    const { from, to, dir, kind, token } = tr;

    if (kind === 'back-to-front') {
      return (
        <div className="book-flip-stage" key={`tr-${token}`}>
          <div className="poster-retract-before-flip">
            <BackPosterCardPreview />
          </div>
          <div className="whole-book-flipper is-back-to-front">
            <div className="whole-book-flip-shadow" aria-hidden="true" />
            <div className="whole-book-face is-front" style={{ borderRadius: '18px 12px 12px 18px', background: 'var(--navy-leather)' }}>
              <BackCoverFace />
              <div className="whole-book-sheen is-back-to-front-front" />
            </div>
            <div className="whole-book-face is-back" style={{ borderRadius: '12px 18px 18px 12px', background: 'var(--navy-leather)' }}>
              <CoverSpread onOpen={() => {}} />
              <div className="whole-book-sheen is-back-to-front-back" />
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'front-to-back') {
      return (
        <div className="book-flip-stage" key={`tr-${token}`}>
          <div className="poster-slide-after-flip">
            <BackPosterCardPreview />
          </div>
          <div className="whole-book-flipper is-front-to-back">
            <div className="whole-book-flip-shadow" aria-hidden="true" />
            <div className="whole-book-face is-front" style={{ borderRadius: '12px 18px 18px 12px', background: 'var(--navy-leather)' }}>
              <CoverSpread onOpen={() => {}} />
              <div className="whole-book-sheen is-front-to-back-front" />
            </div>
            <div className="whole-book-face is-back" style={{ borderRadius: '18px 12px 12px 18px', background: 'var(--navy-leather)' }}>
              <BackCoverFace />
              <div className="whole-book-sheen is-front-to-back-back" />
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'cover-open') {
      return (
        <div className="flip-book-slide slide-cover-open" key={`tr-${token}`}>
          <div className="flip-stage">
            <div className="cover-open-peek-fade">
              <BookDetails page={to} layer="under" />
            </div>
            <div className="spread-half-slot is-right cover-under-shell">
              <div className="cover-under-shadow" />
              <SpreadHalf page={to} side="right" withFrame />
            </div>
            <div className="flip-leaf leaf-cover-open">
              <div className="flip-face flip-face-front" style={{ borderRadius: '12px 18px 18px 12px', background: 'var(--navy-leather)' }}>
                <CoverSpread onOpen={() => {}} />
                <div className="leaf-dynamic-shade shade-front-next" />
              </div>
              <div className="flip-face flip-face-back flip-back-frame-left">
                <SpreadHalf page={to} side="left" withFrame />
                <div className="leaf-dynamic-shade shade-back-next" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'cover-close') {
      return (
        <div className="flip-book-slide slide-cover-close" key={`tr-${token}`}>
          <div className="flip-stage">
            <div className="cover-close-peek-fade">
              <BookDetails page={from} layer="under" />
            </div>
            <div className="spread-half-slot is-right cover-under-shell">
              <SpreadHalf page={from} side="right" withFrame />
              <div className="under-cover-shade" />
            </div>
            <div className="flip-leaf leaf-cover-close">
              <div className="flip-face flip-face-front" style={{ borderRadius: '12px 18px 18px 12px', background: 'var(--navy-leather)' }}>
                <CoverSpread onOpen={() => {}} />
                <div className="leaf-dynamic-shade shade-front-prev" />
              </div>
              <div className="flip-face flip-face-back flip-back-frame-left">
                <SpreadHalf page={from} side="left" withFrame />
                <div className="leaf-dynamic-shade shade-back-prev" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'back-close') {
      return (
        <div className="flip-stage" key={`tr-${token}`}>
          <div className="poster-drawer-out">
            <BackPosterCardPreview />
          </div>
          <div className="spread-half-slot is-left back-under-shell">
            <SpreadHalf page={from} side="left" withFrame />
            <div className="under-cover-shade" />
          </div>
          <div className="flip-leaf leaf-back-close">
            <div className="flip-face flip-face-front flip-front-frame-right">
              <SpreadHalf page={from} side="right" withFrame />
              <div className="leaf-dynamic-shade shade-front-next" />
            </div>
            <div className="flip-face flip-face-back" style={{ borderRadius: '18px 12px 12px 18px', background: 'var(--navy-leather)' }}>
              <BackCoverFace />
              <div className="leaf-dynamic-shade shade-back-next" />
            </div>
          </div>
        </div>
      );
    }

    if (kind === 'back-open') {
      return (
        <div className="flip-stage" key={`tr-${token}`}>
          <div className="poster-drawer-in">
            <BackPosterCardPreview />
          </div>
          <div className="spread-half-slot is-left back-under-shell">
            <SpreadHalf page={to} side="left" withFrame />
            <div className="under-reveal-shade" />
          </div>
          <div className="flip-leaf leaf-back-open-delayed">
            <div className="flip-face flip-face-front flip-front-frame-right">
              <SpreadHalf page={to} side="right" withFrame />
              <div className="leaf-dynamic-shade shade-front-prev" />
            </div>
            <div className="flip-face flip-face-back" style={{ borderRadius: '18px 12px 12px 18px', background: 'var(--navy-leather)' }}>
              <BackCoverFace />
              <div className="leaf-dynamic-shade shade-back-prev" />
            </div>
          </div>
        </div>
      );
    }

    const isNext = dir === 'next';
    const leftPad = Math.round(5 + (to - 1) * 0.8);
    const rightPad = Math.round(5 + (8 - to) * 0.8);

    return (
      <div className="spread-shell" key={`tr-${token}`} style={{ pointerEvents: 'none', paddingLeft: leftPad, paddingRight: rightPad, transition: 'padding 0.65s ease' }}>
        <div className="book-drop-shadow" aria-hidden="true" />
        <div className="spread-inner" style={{ overflow: 'hidden', borderRadius: 13 }}>
          <div className="spread-half-slot is-left">
            <SpreadHalf page={isNext ? from : to} side="left" />
            <div className={isNext ? 'under-cover-shade' : 'under-reveal-shade'} />
          </div>
          <div className="spread-half-slot is-right">
            <SpreadHalf page={isNext ? to : from} side="right" />
            <div className={isNext ? 'under-reveal-shade' : 'under-cover-shade'} />
          </div>
        </div>
        <div className="spine-crease" aria-hidden="true" />
        <div className="spine-stitching" aria-hidden="true">
          {Array.from({ length: 7 }).map((_, i) => (
            <span key={i} className="spine-stitch" />
          ))}
        </div>
        <CurvedTurningLeaf fromPage={from} toPage={to} dir={dir} />
      </div>
    );
  };

  return (
    <div className="book-viewport-scaler" style={{ transform: `scale(${scale})` }}>
      <div ref={bookCaptureRef} className="passport-book-frame" data-current-spread={currentPage} data-flipping={activeTransition ? 'true' : 'false'}>
        {activeTransition ? renderTransition(activeTransition) : renderSettled()}
      </div>
    </div>
  );
};
