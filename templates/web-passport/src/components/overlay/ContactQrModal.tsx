import React, { useEffect } from 'react';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { AUTHOR_CUSTOM_QR_DATA_URI } from '../../data/templateMeta';

// 模块加载即在内存中预解码内联二维码，保证弹窗首帧 0ms 清晰呈现
let preloadedContactQrImg: HTMLImageElement | null = null;
if (typeof window !== 'undefined') {
  preloadedContactQrImg = new Image();
  preloadedContactQrImg.decoding = 'sync';
  preloadedContactQrImg.src = AUTHOR_CUSTOM_QR_DATA_URI;
  preloadedContactQrImg.decode?.().catch(() => {});
}

interface ContactQrModalProps {
  open: boolean;
  onClose: () => void;
}

export const ContactQrModal: React.FC<ContactQrModalProps> = ({ open, onClose }) => {
  void preloadedContactQrImg;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="扫码联系 1v1 定制年度复盘"
      style={{ zIndex: 1300 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: 'min(92vw, 370px)',
          background: 'linear-gradient(160deg, #fffdf8 0%, #f5efe2 100%)',
          borderRadius: 18,
          border: '1.5px solid rgba(39,52,110,0.2)',
          boxShadow: '0 26px 64px rgba(12, 24, 34, 0.42)',
          padding: '22px 22px 20px',
          textAlign: 'center',
        }}
      >
        <span
          className="washi-tape washi-tape--top-center"
          style={{
            ['--tape-color' as string]: '#F1CA54',
            width: 72,
            height: 15,
            top: -8,
          }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="关闭二维码弹窗"
          style={{
            position: 'absolute',
            right: 14,
            top: 14,
            width: 30,
            height: 30,
            borderRadius: 999,
            border: '1px solid rgba(23,25,30,0.14)',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#17191e',
          }}
        >
          <X size={15} />
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'rgba(200,75,75,0.12)',
            color: '#B94A2F',
            fontFamily: 'var(--font-mono)',
            fontSize: 9.8,
            fontWeight: 700,
            letterSpacing: '0.06em',
          }}
        >
          <Sparkles size={11} />
          <span>1V1 CUSTOM SERVICE</span>
        </div>

        <h3
          style={{
            margin: '10px 0 4px',
            fontFamily: 'var(--font-serif)',
            fontSize: 21,
            fontWeight: 700,
            color: '#17191e',
          }}
        >
          联系 1v1 定制年度复盘
        </h3>

        <p style={{ margin: '0 0 14px', fontSize: 12.2, lineHeight: 1.55, color: '#566069' }}>
          支持图片定制、声音克隆、文章撰写、页面设计、品牌植入与推广分享，按需求 1v1 评估报价。
        </p>

        <div
          style={{
            width: 216,
            height: 216,
            margin: '0 auto',
            padding: 10,
            background: '#ffffff',
            borderRadius: 14,
            border: '1.5px solid rgba(23,25,30,0.12)',
            boxShadow: '0 10px 26px rgba(20, 38, 54, 0.1)',
          }}
        >
          <img
            src={AUTHOR_CUSTOM_QR_DATA_URI}
            alt="作者 1v1 定制微信二维码"
            loading="eager"
            decoding="sync"
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', borderRadius: 6 }}
          />
        </div>

        <div
          style={{
            marginTop: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.4,
            fontWeight: 600,
            color: '#27346E',
          }}
        >
          <MessageCircle size={13} />
          <span>长按识别或微信扫码 · 备注「年度复盘定制」</span>
        </div>
      </div>
    </div>
  );
};
