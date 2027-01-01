import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { Check, Copy, Download, Link2, X } from 'lucide-react';
import { PAGE_METAS, REVIEW_DATA } from '../../data/reviewData';

interface ShareModalProps {
  open: boolean;
  currentPage: number;
  matColor: string;
  captureRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  open,
  currentPage,
  matColor,
  captureRef,
  onClose,
  onNotify,
}) => {
  const [exporting, setExporting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  if (!open) return null;

  const { ownerName, ownerEn, year } = REVIEW_DATA.meta;
  const closingQuote = REVIEW_DATA.summary.closingQuote;
  const currentMeta = PAGE_METAS[currentPage] ?? PAGE_METAS[0];

  const handleDownloadPng = async () => {
    const node = captureRef.current;
    if (!node) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: matColor,
      });
      const link = document.createElement('a');
      link.download = `${ownerEn.toLowerCase()}-${year}-review-page-${currentPage}.png`;
      link.href = dataUrl;
      link.click();
      onNotify(`已导出第 ${currentPage} 页 PNG 图片`);
    } catch {
      onNotify('导出失败，建议关闭树影或直接系统截图');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?page=${currentPage}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      onNotify('已复制当前跨页链接');
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      onNotify(url);
    }
  };

  const handleCopyQuote = async () => {
    try {
      await navigator.clipboard.writeText(closingQuote);
      setCopiedQuote(true);
      onNotify('已复制年度收尾金句');
      window.setTimeout(() => setCopiedQuote(false), 1800);
    } catch {
      onNotify('复制失败，请手动选中复制');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="分享与导出">
      <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#5a5d66', letterSpacing: '0.1em' }}>
              SHARE & EXPORT
            </div>
            <h3 style={{ margin: '4px 0 0', fontFamily: 'var(--font-serif)', fontSize: 22, color: '#17191e' }}>
              分享{ownerName}的 {year} 年总结
            </h3>
            <p style={{ margin: '6px 0 0', fontSize: 12.5, color: '#5a5d66' }}>
              当前跨页：{currentMeta.label}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: '1px solid rgba(23,25,30,0.12)',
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting}
            style={{
              height: 46,
              borderRadius: 10,
              border: 'none',
              background: '#17191e',
              color: '#f8f5ee',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: exporting ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Download size={16} />
            {exporting ? '正在生成高清 PNG…' : '下载当前跨页 PNG'}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            style={{
              height: 44,
              borderRadius: 10,
              border: '1px solid rgba(23,25,30,0.18)',
              background: '#ffffff',
              color: '#17191e',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {copiedLink ? <Check size={16} color="#23825D" /> : <Link2 size={16} />}
            {copiedLink ? '链接已复制' : `复制本页直达链接 (?page=${currentPage})`}
          </button>

          <button
            type="button"
            onClick={handleCopyQuote}
            style={{
              height: 44,
              borderRadius: 10,
              border: '1px solid rgba(23,25,30,0.18)',
              background: '#ffffff',
              color: '#17191e',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {copiedQuote ? <Check size={16} color="#23825D" /> : <Copy size={16} />}
            {copiedQuote ? '金句已复制' : '复制年度收尾金句'}
          </button>
        </div>

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid rgba(23,25,30,0.1)',
            fontSize: 11.5,
            lineHeight: 1.55,
            color: '#5a5d66',
          }}
        >
          提示：点击右上角叶子图标可隐藏树影光斑，导出更纯净的卡片。
        </div>
      </div>
    </div>
  );
};
