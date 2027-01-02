import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import { Check, Copy, Download, Image as ImageIcon, Link2, QrCode, X } from 'lucide-react';
import { PAGE_METAS, resolveAssetUrl, REVIEW_DATA } from '../../data/reviewData';
import { InlineQrSvg } from '../book/InlineQrSvg';
import { exportElementToPng } from '../../utils/iosSafeExport';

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
  const [targetPage, setTargetPage] = useState<number>(currentPage);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportingPoster, setExportingPoster] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [coverDataUrl, setCoverDataUrl] = useState<string>('');
  const posterRef = useRef<HTMLDivElement | null>(null);

  const { meta, summary, assets } = REVIEW_DATA;
  const rawCover = assets.portraitPhoto || assets.originPhoto || assets.isoArchive || '';
  const coverUrl = resolveAssetUrl(rawCover);

  useEffect(() => {
    if (!open) return;
    setTargetPage(currentPage);
    setCopiedLink(false);
    setCopiedQuote(false);
    setPosterUrl(null);
    if (!coverUrl) return;
    let alive = true;
    fetch(coverUrl)
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () =>
              typeof reader.result === 'string'
                ? resolve(reader.result)
                : reject(new Error('cover dataurl error'));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          })
      )
      .then((url) => {
        if (alive) setCoverDataUrl(url);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [open, currentPage, coverUrl]);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(`${window.location.origin}${window.location.pathname}`);
    if (targetPage > 0) url.searchParams.set('page', String(targetPage));
    return url.toString();
  }, [targetPage]);

  useEffect(() => {
    if (!open || !shareUrl) return;
    setPosterUrl(null);
    let alive = true;
    QRCode.toDataURL(shareUrl, {
      width: 420,
      margin: 1,
      color: { dark: '#17191e', light: '#FFFFFF' },
    })
      .then((url) => {
        if (alive) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [open, shareUrl]);

  if (!open) return null;

  const { ownerName, ownerEn, year, nextYear, subtitle } = meta;
  const closingQuote = summary.closingQuote;
  const currentMeta = PAGE_METAS[currentPage] ?? PAGE_METAS[0];
  const targetMeta = PAGE_METAS[targetPage] ?? PAGE_METAS[0];

  const handleGeneratePoster = async () => {
    const node = posterRef.current;
    if (!node) return;
    setExportingPoster(true);
    try {
      const dataUrl = await exportElementToPng(node, {
        width: 360,
        pixelRatio: 2.5,
      });
      setPosterUrl(dataUrl);
      const link = document.createElement('a');
      link.download = `${ownerEn.toLowerCase()}-${year}-wechat-poster-page-${targetPage}.png`;
      link.href = dataUrl;
      link.click();
      onNotify('微信转发海报已生成！可直接发朋友圈或长按保存');
    } catch {
      onNotify('生成海报失败，请稍后重试');
    } finally {
      setExportingPoster(false);
    }
  };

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
      onNotify('导出失败，建议直接系统截图');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `${ownerEn.toLowerCase()}-${year}-qr-page-${targetPage}.png`;
    link.href = qrDataUrl;
    link.click();
    onNotify('已下载专属分享二维码');
  };

  const handleCopyLink = async () => {
    const shareText = `${ownerName}的 ${year} 年度复盘｜${targetMeta.label}：${shareUrl}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedLink(true);
      onNotify('已复制推荐文案与专属链接');
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      onNotify(shareUrl);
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
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="专属分享与导出">
      <div
        className="share-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460, maxHeight: '90dvh', overflowY: 'auto', padding: '22px 24px 20px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#5a5d66', letterSpacing: '0.1em' }}>
              SHARE & EXPORT · 专属分享页
            </div>
            <h3 style={{ margin: '4px 0 0', fontFamily: 'var(--font-serif)', fontSize: 21, color: '#17191e' }}>
              分享{ownerName}的 {year} 年总结
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#5a5d66' }}>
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
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {posterUrl && (
          <div style={{ marginTop: 12, padding: 10, borderRadius: 12, background: '#eef1fb', border: '1px solid rgba(39,52,110,0.2)', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#27346E' }}>
                已生成转发海报 · 长按图片可保存发微信
              </span>
              <button type="button" onClick={() => setPosterUrl(null)} aria-label="收起海报预览" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#27346E', padding: 2, display: 'flex' }}>
                <X size={13} />
              </button>
            </div>
            <img src={posterUrl} alt="微信转发海报" style={{ width: 'min(220px, 68vw)', height: 'auto', borderRadius: 10, display: 'block', margin: '0 auto', boxShadow: '0 8px 20px rgba(10,22,32,0.18)' }} />
          </div>
        )}

        <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: '#ffffff', border: '1px solid rgba(23,25,30,0.12)', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 11.2, fontWeight: 700, color: '#17191e', display: 'flex', alignItems: 'center', gap: 5 }}>
              <QrCode size={13} color="#27346E" />
              <span>选择好友打开的落地页</span>
            </label>
            <select
              value={targetPage}
              onChange={(e) => setTargetPage(Number(e.target.value))}
              style={{ height: 36, borderRadius: 8, border: '1px solid rgba(23,25,30,0.2)', background: '#f8f5ee', padding: '0 8px', fontSize: 12.2, color: '#17191e', outline: 'none' }}
            >
              {PAGE_METAS.map((p) => (
                <option key={p.index} value={p.index}>
                  {p.index === 0 ? `${p.label}（推荐从头看）` : p.label}
                </option>
              ))}
            </select>
            <div style={{ padding: '5px 8px', borderRadius: 6, background: '#f4f0e6', fontFamily: 'var(--font-mono)', fontSize: 9.2, color: '#4a4e58', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {shareUrl}
            </div>
            <button type="button" onClick={handleDownloadQr} style={{ height: 30, borderRadius: 7, border: '1px solid rgba(39,52,110,0.26)', background: '#eef1fb', color: '#27346E', fontSize: 11.2, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Download size={12} /> 下载专属二维码
            </button>
          </div>

          {qrDataUrl && (
            <div style={{ width: 114, height: 114, padding: 5, borderRadius: 10, background: '#ffffff', border: '1px solid rgba(23,25,30,0.12)', flexShrink: 0, margin: '0 auto' }}>
              <img src={qrDataUrl} alt="专属分享二维码" style={{ width: '100%', height: '100%', display: 'block' }} />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
          <button
            type="button"
            onClick={handleGeneratePoster}
            disabled={exportingPoster}
            style={{ height: 44, borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #27346E 0%, #171f42 100%)', color: '#f8f5ee', fontSize: 13.2, fontWeight: 700, cursor: exportingPoster ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 8px 18px rgba(23,31,66,0.24)' }}
          >
            <ImageIcon size={16} color="#F1CA54" />
            {exportingPoster ? '正在生成微信转发海报…' : '生成微信转发海报图（发朋友圈 / 微信群）'}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            style={{ height: 40, borderRadius: 10, border: 'none', background: '#17191e', color: '#f8f5ee', fontSize: 12.6, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {copiedLink ? <Check size={15} color="#84CFAF" /> : <Link2 size={15} />}
            {copiedLink ? '已复制文案与专属链接' : '一键复制分享文案与链接'}
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={handleDownloadPng} disabled={exporting} style={{ flex: 1, height: 36, borderRadius: 9, border: '1px solid rgba(23,25,30,0.18)', background: '#ffffff', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: exporting ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Download size={14} /> {exporting ? '正在生成…' : '导出本页 PNG'}
            </button>
            <button type="button" onClick={handleCopyQuote} style={{ flex: 1, height: 36, borderRadius: 9, border: '1px solid rgba(23,25,30,0.18)', background: '#ffffff', color: '#17191e', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {copiedQuote ? <Check size={14} color="#23825D" /> : <Copy size={14} />}
              {copiedQuote ? '金句已复制' : '复制收尾金句'}
            </button>
          </div>
        </div>
      </div>

      {/* 离屏 360px 微信转发海报模板 */}
      <div aria-hidden="true" style={{ position: 'fixed', left: -9999, top: 0, pointerEvents: 'none', zIndex: -1 }}>
        <div
          ref={posterRef}
          style={{
            width: 360,
            boxSizing: 'border-box',
            background: 'linear-gradient(168deg, #faf6ee 0%, #f1e8d6 100%)',
            borderRadius: 14,
            border: '1px solid rgba(39,52,110,0.2)',
            overflow: 'hidden',
            color: '#17191e',
            fontFamily: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif",
          }}
        >
          <div style={{ background: 'linear-gradient(135deg, #27346E 0%, #171f42 100%)', color: '#f4f0e6', padding: '16px 20px', borderBottom: '2px solid #F1CA54', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.14em', color: '#F1CA54' }}>
                {ownerEn} · {year} ANNUAL REVIEW
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                {ownerName}的 {year} 年总结
              </div>
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, border: '1px solid rgba(241,202,84,0.55)', color: '#F1CA54', padding: '2px 7px', borderRadius: 4 }}>
              {year} → {nextYear.slice(-2)}
            </div>
          </div>

          <div style={{ padding: '18px 20px 14px' }}>
            {coverDataUrl && (
              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(23,25,30,0.12)', marginBottom: 14 }}>
                <img src={coverDataUrl} alt="封面主图" data-export-radius="12" style={{ width: '100%', height: 200, objectFit: 'cover', objectPosition: 'center', borderRadius: 12, display: 'block' }} />
              </div>
            )}
            <div style={{ fontSize: 21, fontWeight: 700, color: '#17191e', lineHeight: 1.3 }}>
              {subtitle || `${year} 年度手帐护照`}
            </div>
            <div style={{ marginTop: 8, padding: '8px 11px', background: 'rgba(39,52,110,0.06)', borderLeft: '3px solid #C84B4B', borderRadius: '0 6px 6px 0', fontSize: 12, lineHeight: 1.54, color: '#2b303a' }}>
              “{closingQuote}”
            </div>
          </div>

          <div style={{ margin: '0 20px', borderTop: '1.5px dashed rgba(39,52,110,0.26)' }} />

          <div style={{ padding: '14px 20px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#27346E' }}>长按识别二维码</div>
              <div style={{ fontSize: 10.2, color: '#566069', marginTop: 3, lineHeight: 1.42 }}>
                翻开 3D 手帐护照年度复盘
                <br />
                落到：{targetMeta.label}
              </div>
            </div>
            <div style={{ width: 78, height: 78, padding: 4, borderRadius: 8, background: '#ffffff', border: '1px solid rgba(23,25,30,0.14)', flexShrink: 0 }}>
              <InlineQrSvg
                value={shareUrl}
                fgColor="#17191e"
                bgColor="#FFFFFF"
                margin={1}
                style={{ width: '100%', height: '100%', display: 'block' }}
                ariaLabel="专属分享二维码"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
