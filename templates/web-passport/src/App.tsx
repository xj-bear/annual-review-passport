import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { CuttingMatCanvas } from './components/stage/CuttingMatCanvas';
import { CanopyShadowCanvas } from './components/stage/CanopyShadowCanvas';
import { PassportBook } from './components/book/PassportBook';
import {
  chapterToFirstMobileSlide,
  MOBILE_SLIDES,
  MobilePassportView,
} from './components/book/MobilePassportView';
import { FloatingControls } from './components/overlay/FloatingControls';
import { pageTurnSfx } from './audio/pageTurnSfx';
import { REVIEW_DATA, TOTAL_PAGES } from './data/reviewData';
import { applyThemeCssVars, resolveTheme, THEMES, type ThemeId } from './data/themes';

const ShareModal = lazy(() =>
  import('./components/overlay/ShareModal').then((m) => ({ default: m.ShareModal }))
);
const FullArticleDrawer = lazy(() =>
  import('./components/overlay/FullArticleDrawer').then((m) => ({ default: m.FullArticleDrawer }))
);
const MakeSameModal = lazy(() =>
  import('./components/overlay/MakeSameModal').then((m) => ({ default: m.MakeSameModal }))
);
const ContactQrModal = lazy(() =>
  import('./components/overlay/ContactQrModal').then((m) => ({ default: m.ContactQrModal }))
);

const LAST_PAGE = TOTAL_PAGES - 1;

function getInitialPage(): number {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('page');
  if (raw === null) return 0;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(LAST_PAGE, parsed));
}

function getIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export const App: React.FC = () => {
  const [isMobile, setIsMobile] = useState<boolean>(() => getIsMobile());
  const [currentPage, setCurrentPage] = useState<number>(() => getInitialPage());
  const [prevPage, setPrevPage] = useState<number>(() => getInitialPage());
  const [mobileSlideIndex, setMobileSlideIndex] = useState<number>(() =>
    chapterToFirstMobileSlide(getInitialPage())
  );
  const [mobileDir, setMobileDir] = useState<'next' | 'prev'>('next');
  const [flipToken, setFlipToken] = useState<number>(0);
  const [wingOpen, setWingOpen] = useState<boolean>(false);
  const [shadowEnabled, setShadowEnabled] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [themeId, setThemeId] = useState<ThemeId>(() => resolveTheme(REVIEW_DATA.meta.theme).id);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [articleOpen, setArticleOpen] = useState<boolean>(false);
  const [makeSameOpen, setMakeSameOpen] = useState<boolean>(false);
  const [contactQrOpen, setContactQrOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const bookCaptureRef = useRef<HTMLDivElement | null>(null);
  const wheelLockRef = useRef<number>(0);
  const animLockRef = useRef<number>(0);
  const pendingTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const wingOpenRef = useRef<boolean>(wingOpen);

  useEffect(() => {
    wingOpenRef.current = wingOpen;
  }, [wingOpen]);

  const activeTheme = resolveTheme(themeId);

  useEffect(() => {
    applyThemeCssVars(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    pageTurnSfx.setEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    const onResize = () => {
      const mobileNow = getIsMobile();
      setIsMobile((prev) => {
        if (prev !== mobileNow) {
          if (mobileNow) {
            setMobileSlideIndex(chapterToFirstMobileSlide(currentPage));
          } else {
            const chapter = MOBILE_SLIDES[mobileSlideIndex]?.chapterPage ?? currentPage;
            setCurrentPage(chapter);
            setPrevPage(chapter);
          }
        }
        return mobileNow;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [currentPage, mobileSlideIndex]);

  useEffect(() => {
    if (isMobile) return;
    setWingOpen(false);
    if (currentPage === 2) {
      const delay = flipToken === 0 ? 260 : 780;
      const t = window.setTimeout(() => {
        setWingOpen(true);
        pageTurnSfx.play('flap');
      }, delay);
      return () => clearTimeout(t);
    }
  }, [currentPage, flipToken, isMobile]);

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) clearTimeout(pendingTimerRef.current);
    };
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const syncUrlPage = useCallback((pageNum: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set('page', String(pageNum));
    window.history.replaceState({}, '', url.toString());
  }, []);

  const executePageTurn = useCallback(
    (target: number) => {
      const now = Date.now();
      const clamped = Math.max(0, Math.min(LAST_PAGE, target));
      setCurrentPage((curr) => {
        if (curr === clamped) return curr;
        const isWholeFlip = (curr === LAST_PAGE && clamped === 0) || (curr === 0 && clamped === LAST_PAGE);
        const isBackTransition = (curr === LAST_PAGE && clamped >= 1 && clamped <= 8) || (clamped === LAST_PAGE && curr >= 1 && curr <= 8);
        const isEdge = curr === 0 || clamped === 0 || curr === LAST_PAGE || clamped === LAST_PAGE;
        animLockRef.current = now + (isWholeFlip ? 980 : isBackTransition ? 860 : 620);
        pageTurnSfx.play(isEdge ? 'cover' : 'inner');
        setPrevPage(curr);
        setFlipToken((t) => t + 1);
        syncUrlPage(clamped);
        return clamped;
      });
    },
    [syncUrlPage]
  );

  const goToMobileSlide = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(MOBILE_SLIDES.length - 1, target));
      if (clamped === mobileSlideIndex) return;
      pageTurnSfx.unlock();
      setMobileSlideIndex((curr) => {
        setMobileDir(clamped > curr ? 'next' : 'prev');
        const chapter = MOBILE_SLIDES[clamped]?.chapterPage ?? 0;
        const currChapter = MOBILE_SLIDES[curr]?.chapterPage ?? 0;
        const isEdge = chapter === 0 || chapter === LAST_PAGE || currChapter === 0 || currChapter === LAST_PAGE;
        pageTurnSfx.play(isEdge ? 'cover' : 'inner');
        setCurrentPage(chapter);
        syncUrlPage(chapter);
        return clamped;
      });
    },
    [mobileSlideIndex, syncUrlPage]
  );

  const goToPage = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(LAST_PAGE, target));
      if (isMobile) {
        goToMobileSlide(chapterToFirstMobileSlide(clamped));
        return;
      }
      if (clamped === currentPage) return;
      const now = Date.now();
      if (now < animLockRef.current) return;
      pageTurnSfx.unlock();

      if (currentPage === 2 && wingOpenRef.current) {
        animLockRef.current = now + 1050;
        setWingOpen(false);
        pageTurnSfx.play('flap');
        if (pendingTimerRef.current !== null) clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = window.setTimeout(() => {
          pendingTimerRef.current = null;
          executePageTurn(clamped);
        }, 380);
        return;
      }

      executePageTurn(clamped);
    },
    [isMobile, currentPage, executePageTurn, goToMobileSlide]
  );

  const goPrev = useCallback(() => {
    if (isMobile) goToMobileSlide(mobileSlideIndex - 1);
    else goToPage(currentPage - 1);
  }, [isMobile, mobileSlideIndex, currentPage, goToMobileSlide, goToPage]);

  const goNext = useCallback(() => {
    if (isMobile) goToMobileSlide(mobileSlideIndex + 1);
    else goToPage(currentPage + 1);
  }, [isMobile, mobileSlideIndex, currentPage, goToMobileSlide, goToPage]);

  const handleToggleWing = useCallback(() => {
    pageTurnSfx.unlock();
    pageTurnSfx.play('flap');
    setWingOpen((v) => !v);
  }, []);

  const handleToggleSfx = useCallback(() => {
    pageTurnSfx.unlock();
    setSfxEnabled((v) => {
      const next = !v;
      notify(next ? '已开启翻页音效' : '已关闭翻页音效');
      return next;
    });
  }, [notify]);

  const handleCycleTheme = useCallback(() => {
    const idx = THEMES.findIndex((t) => t.id === themeId);
    const next = THEMES[(idx + 1) % THEMES.length];
    setThemeId(next.id);
    notify(`已切换配色：${next.name}`);
  }, [themeId, notify]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shareOpen || articleOpen || makeSameOpen || contactQrOpen) {
        if (e.key === 'Escape') {
          setShareOpen(false);
          setArticleOpen(false);
          setMakeSameOpen(false);
          setContactQrOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        if (isMobile) goToMobileSlide(0);
        else goToPage(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        if (isMobile) goToMobileSlide(MOBILE_SLIDES.length - 1);
        else goToPage(LAST_PAGE);
      } else if (/^[0-9]$/.test(e.key)) {
        goToPage(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shareOpen, articleOpen, makeSameOpen, contactQrOpen, isMobile, goNext, goPrev, goToPage, goToMobileSlide]);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isMobile || shareOpen || articleOpen || makeSameOpen || contactQrOpen) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 480) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 28) return;
      wheelLockRef.current = now;
      if (delta > 0) goNext();
      else goPrev();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [isMobile, shareOpen, articleOpen, makeSameOpen, contactQrOpen, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isMobile || shareOpen || articleOpen || makeSameOpen || contactQrOpen) return;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isMobile || shareOpen || articleOpen || makeSameOpen || contactQrOpen || touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 48) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const activeMobileMeta = MOBILE_SLIDES[mobileSlideIndex] ?? MOBILE_SLIDES[0];

  return (
    <main className="passport-stage-shell" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <CuttingMatCanvas theme={activeTheme} />

      {isMobile ? (
        <MobilePassportView
          slideIndex={mobileSlideIndex}
          slideDir={mobileDir}
          bookCaptureRef={bookCaptureRef}
          onGoToSlide={goToMobileSlide}
          onOpenArticle={() => setArticleOpen(true)}
          onOpenShare={() => setShareOpen(true)}
          onOpenMakeSame={() => setMakeSameOpen(true)}
        />
      ) : (
        <PassportBook
          currentPage={currentPage}
          prevPage={prevPage}
          flipToken={flipToken}
          wingOpen={wingOpen}
          onToggleWing={handleToggleWing}
          bookCaptureRef={bookCaptureRef}
          onGoToPage={goToPage}
          onOpenArticle={() => setArticleOpen(true)}
          onOpenShare={() => setShareOpen(true)}
          onOpenMakeSame={() => setMakeSameOpen(true)}
        />
      )}

      {!isMobile && <CanopyShadowCanvas enabled={shadowEnabled} />}

      <FloatingControls
        isMobile={isMobile}
        currentPage={currentPage}
        mobileSlideIndex={mobileSlideIndex}
        mobileTotalSlides={MOBILE_SLIDES.length}
        mobileTitle={activeMobileMeta.title}
        mobileSlides={MOBILE_SLIDES}
        shadowEnabled={shadowEnabled}
        sfxEnabled={sfxEnabled}
        themeName={activeTheme.name}
        onToggleShadow={() => setShadowEnabled((v) => !v)}
        onToggleSfx={handleToggleSfx}
        onCycleTheme={handleCycleTheme}
        onOpenArticle={() => setArticleOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onOpenMakeSame={() => setMakeSameOpen(true)}
        onPrev={goPrev}
        onNext={goNext}
        onJump={goToPage}
        onJumpMobileSlide={goToMobileSlide}
        onGoCover={() => (isMobile ? goToMobileSlide(0) : goToPage(0))}
      />

      <Suspense fallback={null}>
        {shareOpen && <ShareModal open={shareOpen} currentPage={currentPage} matColor={activeTheme.matMid} captureRef={bookCaptureRef} onClose={() => setShareOpen(false)} onNotify={notify} />}
        {articleOpen && <FullArticleDrawer open={articleOpen} onClose={() => setArticleOpen(false)} onNotify={notify} />}
        {makeSameOpen && (
          <MakeSameModal
            open={makeSameOpen}
            onClose={() => setMakeSameOpen(false)}
            onNotify={notify}
            onOpenContactQr={() => setContactQrOpen(true)}
          />
        )}
        {contactQrOpen && <ContactQrModal open={contactQrOpen} onClose={() => setContactQrOpen(false)} />}
      </Suspense>
      {toast && <div className="toast-pill">{toast}</div>}
    </main>
  );
};

export default App;
