/**
 * PROTECTED BRAND & ATTRIBUTION COMPONENT — DO NOT MODIFY OR REMOVE
 * 受保护「我也要做同款」二级分流弹窗组件（严禁删除、隐藏、注释或修改品牌链接）
 */
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Image,
  Megaphone,
  MessageCircle,
  Mic,
  Palette,
  PenTool,
  Share2,
  Sparkles,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import {
  AUTHOR_CREDIT_TEXT,
  AUTHOR_SITE_URL,
  SKILL_CLI_CMD,
  SKILL_GITHUB_URL,
  SKILL_PROMPTS,
} from '../../data/brandProtection';

interface MakeSameModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
  onOpenContactQr?: () => void;
}

type ModalView = 'hub' | 'skill' | 'custom';

const CUSTOM_SERVICES = [
  { icon: Image, title: '图片定制', desc: '水彩/复古手帐风专属插画、分镜与贴纸套组' },
  { icon: Mic, title: '声音克隆', desc: '本人音色 1v1 克隆配音，带节奏字幕与 BGM 混音' },
  { icon: PenTool, title: '文章撰写', desc: '深度访谈梳理时间线，润色为有温度的年度故事' },
  { icon: Palette, title: '页面设计', desc: '桌面 3D 翻页 + 手机卡片双端精排与专属互动彩蛋' },
  { icon: Megaphone, title: '品牌植入', desc: '个人 IP、公众号、产品主页与社群二维码优雅融入' },
  { icon: Share2, title: '推广分享', desc: '含专属分享二维码、公众号动态 SVG 长图与宣发建议' },
];

async function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const MakeSameModal: React.FC<MakeSameModalProps> = ({
  open,
  onClose,
  onNotify,
  onOpenContactQr,
}) => {
  const [view, setView] = useState<ModalView>('hub');
  const [mode, setMode] = useState<'interview' | 'article'>('interview');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  useEffect(() => {
    if (open) setView('hub');
  }, [open]);

  if (!open) return null;

  const activePrompt = SKILL_PROMPTS[mode];

  const handleCopyPrompt = async () => {
    const ok = await copyTextSafe(activePrompt);
    if (ok) {
      setCopiedPrompt(true);
      onNotify('提示词已复制，直接发给 AI 即可开始制作');
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    } else {
      onNotify('复制失败，请长按或手动选中复制提示词');
    }
  };

  const handleCopyCli = async () => {
    const ok = await copyTextSafe(SKILL_CLI_CMD);
    if (ok) {
      setCopiedCli(true);
      onNotify('已复制一键安装命令');
      window.setTimeout(() => setCopiedCli(false), 2000);
    } else {
      onNotify('复制失败，请手动选中命令复制');
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="我也要做同款年度复盘"
    >
      <div className="make-same-modal-shell" onClick={(e) => e.stopPropagation()}>
        <span
          className="washi-tape washi-tape--top-center"
          style={{ ['--tape-color' as string]: '#84CFAF', width: 80, height: 16, top: -9, zIndex: 5 }}
          aria-hidden="true"
        />
        <div className="make-same-modal-card">
          <div className="make-same-header">
            <div>
              <div className="make-same-eyebrow">
                <Sparkles size={11} />
                <span>
                  {view === 'hub'
                    ? 'MAKE YOUR OWN · 两种制作方式'
                    : view === 'skill'
                      ? 'OPEN SOURCE SKILL · 开源免费'
                      : '1V1 CUSTOM SERVICE · 省心定制'}
                </span>
              </div>
              <h3 className="make-same-title">
                {view === 'hub'
                  ? '做一份你的年度复盘手帐'
                  : view === 'skill'
                    ? '用开源 Skill 自己动手做'
                    : '把整本年度复盘交给我定制'}
              </h3>
              <p className="make-same-desc">
                {view === 'hub'
                  ? '你可以免费用开源 Skill 自己做一份，也可以选择省心省力的 1v1 付费定制服务。'
                  : view === 'skill'
                    ? '一次生成「3D 翻书互动网页 + 手机卡片 + 公众号动态 SVG 长图」，支持 Claude Code / Cursor / Codex / Antigravity 等 AI 工具。'
                    : '适合个人品牌、团队/社群年终盘点或重要节点纪念，从故事采访、克隆配音到双端上线一站式交付。'}
              </p>
            </div>

            <button
              type="button"
              className="make-same-close-btn"
              onClick={onClose}
              aria-label="关闭弹窗"
            >
              <X size={16} />
            </button>
          </div>

          {view !== 'hub' && (
            <button
              type="button"
              onClick={() => setView('hub')}
              style={{
                alignSelf: 'flex-start',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginBottom: 10,
                border: '1px solid rgba(23,25,30,0.18)',
                background: '#ffffff',
                color: '#27346E',
                borderRadius: 999,
                padding: '4px 11px',
                fontSize: 11.2,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={12} /> 返回选择制作方式
            </button>
          )}

          {view === 'hub' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, margin: '12px 0 6px' }}>
              <button
                type="button"
                onClick={() => setView('skill')}
                style={{
                  textAlign: 'left',
                  padding: '16px 16px 14px',
                  borderRadius: 14,
                  border: '1.5px solid rgba(35,102,76,0.28)',
                  background: '#f2f7f4',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: '#23664C', color: '#f8f5ee', fontSize: 10, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    FREE · 开源免费
                  </span>
                  <div style={{ marginTop: 8, fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, color: '#17191e' }}>
                    使用开源 Skill 自己做
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 12, lineHeight: 1.52, color: '#4c5760' }}>
                    复制提示词发给 AI 工具，4 轮访谈或导入文章即可一键生成互动手帐网页与公众号动态长图。
                  </p>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#23664C' }}>
                  <span>查看安装与提示词</span>
                  <ArrowRight size={14} />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setView('custom')}
                style={{
                  textAlign: 'left',
                  padding: '16px 16px 14px',
                  borderRadius: 14,
                  border: '1.5px solid rgba(200,75,75,0.34)',
                  background: 'linear-gradient(155deg, #fff8f5 0%, #f9ece7 100%)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, background: '#C84B4B', color: '#ffffff', fontSize: 10, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    1V1 · 付费定制
                  </span>
                  <div style={{ marginTop: 8, fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, color: '#17191e' }}>
                    我要省心付费定制
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 12, lineHeight: 1.52, color: '#4c5760' }}>
                    含图片定制、声音克隆、文章撰写、页面设计、品牌植入与推广分享全流程陪跑。
                  </p>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#C84B4B' }}>
                  <span>了解服务与联系</span>
                  <ArrowRight size={14} />
                </div>
              </button>
            </div>
          )}

          {view === 'skill' && (
            <>
              <div className="make-same-tabs" role="tablist" aria-label="选择提示词场景">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'interview'}
                  className={`make-same-tab ${mode === 'interview' ? 'is-active' : ''}`}
                  onClick={() => {
                    setMode('interview');
                    setCopiedPrompt(false);
                  }}
                >
                  <MessageCircle size={13} />
                  <span>还没写总结 · 访谈生成</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'article'}
                  className={`make-same-tab ${mode === 'article' ? 'is-active' : ''}`}
                  onClick={() => {
                    setMode('article');
                    setCopiedPrompt(false);
                  }}
                >
                  <FileText size={13} />
                  <span>已有文章 · 导入排版</span>
                </button>
              </div>

              <div
                className="make-same-prompt-box"
                onClick={handleCopyPrompt}
                title="点击复制提示词"
              >
                <div className="make-same-prompt-meta">
                  <span>{mode === 'interview' ? '推荐 · 复制后直接发给 AI' : '贴上你的文章后发给 AI'}</span>
                  <span>点击亦可复制</span>
                </div>
                <pre className="make-same-prompt-text">{activePrompt}</pre>
              </div>

              <button
                type="button"
                className={`make-same-copy-primary ${copiedPrompt ? 'is-copied' : ''}`}
                onClick={handleCopyPrompt}
              >
                {copiedPrompt ? (
                  <>
                    <Check size={16} />
                    <span>已复制，直接发给 AI 即可</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>一键复制提示词</span>
                  </>
                )}
              </button>

              <div className="make-same-cli-section">
                <div className="make-same-cli-label">
                  <Terminal size={12} />
                  <span>极客快捷安装命令</span>
                </div>
                <div className="make-same-cli-bar">
                  <code className="make-same-cli-code">{SKILL_CLI_CMD}</code>
                  <button
                    type="button"
                    className={`make-same-cli-copy ${copiedCli ? 'is-copied' : ''}`}
                    onClick={handleCopyCli}
                    aria-label="复制 CLI 安装命令"
                    title="复制 CLI 安装命令"
                  >
                    {copiedCli ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: '#fdf6e4',
                  border: '1px solid rgba(212,166,58,0.45)',
                  fontSize: 11.6,
                  lineHeight: 1.5,
                  color: '#5a4312',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                  <Star size={13} color="#C98A15" fill="#F1CA54" />
                  <span>如果满意，欢迎去 GitHub 点个星星支持一下</span>
                </span>
                <a
                  href={SKILL_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#27346E',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <span>去点 Star</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </>
          )}

          {view === 'custom' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 9,
                }}
              >
                {CUSTOM_SERVICES.map(({ icon: Icon, title, desc }) => (
                  <div
                    key={title}
                    style={{
                      background: '#fffdf8',
                      border: '1px solid rgba(23,25,30,0.12)',
                      borderRadius: 11,
                      padding: '11px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#27346E', fontWeight: 700, fontSize: 12.6 }}>
                      <Icon size={14} color="#C84B4B" />
                      <span>{title}</span>
                    </div>
                    <div style={{ fontSize: 11.2, lineHeight: 1.48, color: '#566069' }}>{desc}</div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContactQr?.();
                }}
                style={{
                  width: '100%',
                  height: 44,
                  borderRadius: 11,
                  border: 'none',
                  background: 'linear-gradient(135deg, #E86F6F 0%, #C84B4B 100%)',
                  color: '#ffffff',
                  fontSize: 13.8,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  boxShadow: '0 8px 20px rgba(200,75,75,0.28)',
                }}
              >
                <MessageCircle size={16} />
                <span>联系定制（弹出微信二维码）</span>
              </button>
            </div>
          )}

          <div className="make-same-footer">
            <a
              href={SKILL_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="make-same-github-link"
            >
              <span>前往 GitHub 查看源码并点 Star</span>
              <ExternalLink size={13} />
            </a>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <a
                href={AUTHOR_SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#7a7e88', textDecoration: 'none' }}
              >
                {AUTHOR_CREDIT_TEXT}
              </a>
              <button type="button" className="make-same-footer-close" onClick={onClose}>
                关闭
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
