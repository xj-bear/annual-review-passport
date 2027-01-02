import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Home,
  Palette,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PAGE_METAS, REVIEW_DATA, TOTAL_PAGES } from '../../data/reviewData';
import { AUTHOR_CREDIT_TEXT, AUTHOR_SITE_URL } from '../../data/templateMeta';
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
  onOpenMakeSame: () => void;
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
  sfxEnabled,
  themeName,
  onToggleSfx,
  onCycleTheme,
  onOpenArticle,
  onOpenShare,
  onOpenMakeSame,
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
          <button
            type="button"
            className="fab-pill top-nav-compact is-make-same-pill"
            onClick={onOpenMakeSame}
            aria-label="我也要做同款"
            title="获取开源模板或 1v1 付费定制，做一份你的年度复盘"
          >
            <Sparkles size={isMobile ? 12 : 13} color="#F1CA54" />
            <span>{isMobile ? '同款' : '我也要做同款'}</span>
          </button>

          {((isMobile && mobileSlideIndex > 0) || (!isMobile && currentPage > 0)) && onGoCover && (
            <button
              type="button"
              className="fab-pill top-nav-compact is-icon-only"
              onClick={onGoCover}
              aria-label="回到封面"
              title="一键回到封面"
            >
              <Home size={14} />
              {!isMobile && <span>封面</span>}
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
            style={{ width: isMobile ? 32 : 38, height: isMobile ? 32 : 38, flexShrink: 0 }}
          >
            <Palette size={isMobile ? 14 : 15} />
          </button>

          <button
            type="button"
            className="fab-circle"
            onClick={onToggleSfx}
            title={sfxEnabled ? '关闭翻页音效' : '开启翻页音效'}
            aria-label={sfxEnabled ? '关闭翻页音效' : '开启翻页音效'}
            style={{ width: isMobile ? 32 : 38, height: isMobile ? 32 : 38, flexShrink: 0 }}
          >
            {sfxEnabled ? <Volume2 size={isMobile ? 14 : 15} /> : <VolumeX size={isMobile ? 14 : 15} />}
          </button>

          <button
            type="button"
            className="fab-pill top-nav-compact"
            onClick={onOpenShare}
            aria-label="分享与导出"
            title="分享与导出"
          >
            <Share2 size={14} />
            {!isMobile && <span>分享</span>}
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

          <a
            href={AUTHOR_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="author-credit-link floating-interactive"
            title="Designed by 5678.fun"
          >
            {AUTHOR_CREDIT_TEXT}
          </a>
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
              className="mobile-toc-backdrop floating-interactive"
              onClick={() => setTocOpen(false)}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="卡片目录菜单"
            >
              <div
                className="mobile-toc-sheet"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                onWheel={(e) => e.stopPropagation()}
              >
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

                <div
                  className="mobile-toc-list"
                  data-allow-scroll="true"
                  data-no-deck-drag="true"
                >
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
