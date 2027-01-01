import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { FULL_ARTICLE_PLAIN_TEXT, REVIEW_DATA } from '../../data/reviewData';
import { TapedNote } from '../book/TapedNote';

interface FullArticleDrawerProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const FullArticleDrawer: React.FC<FullArticleDrawerProps> = ({ open, onClose, onNotify }) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const { ownerName, year, oneLineSummary } = REVIEW_DATA.meta;
  const sections = REVIEW_DATA.fullArticle.sections;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(FULL_ARTICLE_PLAIN_TEXT);
      setCopied(true);
      onNotify(`已复制完整 ${year} 复盘原文`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('复制失败，请手动选中复制');
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="完整复盘原文">
      <div className="article-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '20px 26px',
            borderBottom: '1px solid rgba(23,25,30,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#f4f0e6',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#5a5d66', letterSpacing: '0.1em' }}>
              FULL ESSAY · {ownerName}
            </div>
            <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--font-serif)', fontSize: 20, color: '#17191e' }}>
              {year} 年度复盘原文
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={handleCopy}
              style={{
                height: 34,
                padding: '0 12px',
                borderRadius: 999,
                border: '1px solid rgba(23,25,30,0.16)',
                background: '#ffffff',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {copied ? <Check size={14} color="#23825D" /> : <Copy size={14} />}
              {copied ? '已复制' : '复制全文'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭全文抽屉"
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                border: '1px solid rgba(23,25,30,0.16)',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <article
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '28px 32px 48px',
            userSelect: 'text',
          }}
        >
          <div style={{ marginBottom: 28 }}>
            <TapedNote
              variant="kraft"
              tapePosition="top-left"
              tapeColor="#E86F6F"
              rotation={-0.6}
              style={{ padding: '16px 18px 14px' }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: '#7A2222', letterSpacing: '0.08em', marginBottom: 5 }}>
                一句话看懂
              </div>
              <div style={{ fontSize: 14.5, lineHeight: 1.7, color: '#221d17', fontWeight: 600 }}>
                {oneLineSummary}
              </div>
            </TapedNote>
          </div>

          {sections.map((sec, idx) => (
            <section key={idx} style={{ marginBottom: 26 }}>
              {sec.heading && (
                <h3
                  style={{
                    margin: '0 0 12px',
                    fontFamily: 'var(--font-serif)',
                    fontSize: 20,
                    fontWeight: 700,
                    color: '#17191e',
                    borderLeft: '3.5px solid #4B5AE4',
                    paddingLeft: 12,
                  }}
                >
                  {sec.heading}
                </h3>
              )}
              {sec.paragraphs.map((p, pIdx) => (
                <p
                  key={pIdx}
                  style={{
                    margin: '0 0 14px',
                    fontSize: 15.5,
                    lineHeight: 1.85,
                    color: '#252830',
                  }}
                >
                  {p}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
};
