import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Home,
  Leaf,
  Palette,
  Share2,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PAGE_METAS, REVIEW_DATA, TOTAL_PAGES } from '../../data/reviewData';
import type { MobileSlideMeta } from '../book/MobilePassportView';

interface FloatingControlsProps {
  isMobile: boolean;
  currentPage: number;
  mobileSlideIndex?: number;
  mobileTotalSlides?: number;
  mobileTitle?: string;
  mobileSlides?: MobileSlideMeta[];
  shadowEnabled: boolean;
  sfxEnabled: boolean;
  themeName: string;
  onToggleShadow: () => void;
  onToggleSfx: () => void;
  onCycleTheme: () => void;
  onOpenArticle: () => void;
  onOpenShare: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJump: (page: number) => void;
  onJumpMobileSlide?: (idx: number) => void;
  onGoCover?: () => void;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  isMobile,
  currentPage,
  mobileSlideIndex = 0,
  mobileTotalSlides = 19,
  mobileTitle = '',
  mobileSlides = [],
  shadowEnabled,
  sfxEnabled,
  themeName,
  onToggleShadow,
  onToggleSfx,
  onCycleTheme,
  onOpenArticle,
  onOpenShare,
  onPrev,
  onNext,
  onJump,
  onJumpMobileSlide,
  onGoCover,
}) => {
  const [tocOpen, setTocOpen] = useState(false);
  const canPrev = isMobile ? mobileSlideIndex > 0 : currentPage > 0;
  const canNext = isMobile
    ? mobileSlideIndex < mobileTotalSlides - 1
    : currentPage < TOTAL_PAGES - 1;

  const { homeUrl, homeLabel, ownerName, year } = REVIEW_DATA.meta;
  const homeDomain = homeUrl
    ? homeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : '';

  return (
    <div className="floating-ui-layer">
      {/* Top navigation bar */}
      <header className={`top-nav-bar ${isMobile ? 'is-mobile' : ''}`} aria-label="顶部导航条">
        {homeUrl ? (
          <a
            href={homeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fab-pill nav-home-pill"
            title={`在新窗口打开 ${homeDomain}`}
          >
            <ArrowLeft size={isMobile ? 13 : 14} />
            <span>{isMobile ? homeDomain : homeLabel || ownerName}</span>
            {!isMobile && <span className="nav-home-domain">{homeDomain}</span>}
            <ExternalLink size={11} className="nav-home-ext" />
          </a>
        ) : (
          <div className="fab-pill nav-home-pill" style={{ cursor: 'default' }}>
            <span>
              {ownerName} · {year}
            </span>
          </div>
        )}

        <div className="top-nav-right">
          {isMobile && mobileSlideIndex > 0 && onGoCover && (
            <button
              type="button"
              className="fab-pill top-nav-compact"
              onClick={onGoCover}
              aria-label="回到封面"
              title="一键回到封面"
            >
              <Home size={14} />
            </button>
          )}

          <button
            type="button"
            className="fab-pill top-nav-compact"
            onClick={onOpenArticle}
            aria-label="阅读完整复盘原文"
            title="阅读完整复盘原文"
          >
            <BookOpen size={14} />
            {!isMobile && <span>原文</span>}
          </button>

          <button
            type="button"
            className="fab-circle"
            onClick={onCycleTheme}
            title={`切换配色（当前：${themeName}）`}
            aria-label={`切换配色（当前：${themeName}）`}
            style={{ width: 38, height: 38, flexShrink: 0 }}
          >
            <Palette size={15} />
          </button>

          <button
            type="button"
            className="fab-circle"
            onClick={onToggleSfx}
            title={sfxEnabled ? '关闭翻页音效' : '开启翻页音效'}
            aria-label={sfxEnabled ? '关闭翻页音效' : '开启翻页音效'}
            style={{ width: 38, height: 38, flexShrink: 0 }}
          >
            {sfxEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          {!isMobile && (
            <button
              type="button"
              className="fab-circle"
              onClick={onToggleShadow}
              title={shadowEnabled ? '关闭柔光树影（纯净模式）' : '开启角落柔光树影'}
              aria-label={shadowEnabled ? '关闭柔光树影' : '开启角落柔光树影'}
              style={{ width: 38, height: 38, flexShrink: 0 }}
            >
              {shadowEnabled ? <Leaf size={15} /> : <Sun size={15} />}
            </button>
          )}

          <button
            type="button"
            className="fab-pill top-nav-compact"
            onClick={onOpenShare}
            aria-label="分享与导出"
            title="分享与导出"
          >
            <Share2 size={14} />
            {!isMobile && <span>Share</span>}
          </button>
        </div>
      </header>

      {/* Desktop side arrows & minimal chapter dot bar */}
      {!isMobile && (
        <>
          {canPrev && (
            <button
              type="button"
              className="nav-arrow-btn nav-arrow-prev"
              onClick={onPrev}
              aria-label="上一页"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          {canNext && (
            <button
              type="button"
              className="nav-arrow-btn nav-arrow-next"
              onClick={onNext}
              aria-label="下一页"
            >
              <ChevronRight size={20} />
            </button>
          )}

          <nav
            className="bottom-tour-dock floating-interactive"
            aria-label="章节跳转"
            style={{ padding: '8px 14px' }}
          >
            <div className="dock-dots-group" role="tablist" aria-label="章节跳转">
              {PAGE_METAS.map((meta) => (
                <button
                  key={meta.index}
                  type="button"
                  role="tab"
                  aria-selected={currentPage === meta.index}
                  className={`chapter-dot ${currentPage === meta.index ? 'is-active' : ''}`}
                  onClick={() => onJump(meta.index)}
                  aria-label={meta.label}
                >
                  <span className="chapter-dot-tooltip">{meta.label}</span>
                </button>
              ))}
            </div>
          </nav>
        </>
      )}

      {/* Mobile thumb navigation bar & TOC sheet */}
      {isMobile && (
        <>
          <div className="mobile-bottom-nav floating-interactive" aria-label="移动端翻页控制">
            <button
              type="button"
              className="mobile-nav-btn"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label="上一页"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              className="mobile-nav-status"
              onClick={() => setTocOpen(true)}
              aria-label="打开卡片目录菜单"
              title="点此查看全部卡片目录"
            >
              <span className="mobile-nav-count-row">
                <span className="mobile-nav-count">
                  {String(mobileSlideIndex + 1).padStart(2, '0')} / {mobileTotalSlides}
                </span>
                <ChevronUp size={11} color="#4b5ae4" />
              </span>
              <span className="mobile-nav-title">{mobileTitle}</span>
            </button>

            <button
              type="button"
              className="mobile-nav-btn"
              onClick={onNext}
              disabled={!canNext}
              aria-label="下一页"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {tocOpen && (
            <div
              className="mobile-toc-backdrop"
              onClick={() => setTocOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label="卡片目录菜单"
            >
              <div className="mobile-toc-sheet" onClick={(e) => e.stopPropagation()}>
                <div className="mobile-toc-header">
                  <span className="mobile-toc-title">卡片目录 ({mobileTotalSlides})</span>
                  <div className="mobile-toc-actions">
                    {onGoCover && (
                      <button
                        type="button"
                        className="mobile-toc-home-btn"
                        onClick={() => {
                          onGoCover();
                          setTocOpen(false);
                        }}
                      >
                        <Home size={12} /> 回到封面
                      </button>
                    )}
                    <button
                      type="button"
                      className="mobile-toc-close-btn"
                      onClick={() => setTocOpen(false)}
                      aria-label="关闭目录"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                <div className="mobile-toc-list">
                  {mobileSlides.map((s) => {
                    const active = s.index === mobileSlideIndex;
                    const badge =
                      s.kind === 'p2-flap'
                        ? '清单'
                        : s.kind === 'p8-r'
                          ? '档案'
                          : s.kind === 'back'
                            ? '彩蛋'
                            : null;
                    return (
                      <button
                        key={s.index}
                        type="button"
                        className={`mobile-toc-item ${active ? 'is-active' : ''}`}
                        onClick={() => {
                          onJumpMobileSlide?.(s.index);
                          setTocOpen(false);
                        }}
                      >
                        <span className="mobile-toc-num">
                          {String(s.index + 1).padStart(2, '0')}
                        </span>
                        <span className="mobile-toc-label">{s.title}</span>
                        {badge && <span className="mobile-toc-tag">{badge}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
