import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn } from 'lucide-react';
import type { TapePosition } from './TapedNote';

interface PhotoLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  caption?: string;
  dateLabel?: string;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  open,
  src,
  alt,
  caption,
  dateLabel,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="journal-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={caption || alt}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="journal-lightbox-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="journal-lightbox-close"
          onClick={onClose}
          aria-label="关闭大图预览"
        >
          <X size={18} />
        </button>

        <div className="journal-lightbox-image-wrap">
          <img src={src} alt={alt} draggable={false} decoding="async" className="journal-lightbox-image" />
        </div>

        {(caption || dateLabel) && (
          <div className="journal-lightbox-meta">
            {caption && <div className="journal-lightbox-caption">{caption}</div>}
            {dateLabel && <div className="journal-lightbox-date">{dateLabel}</div>}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

interface JournalPhotoProps {
  src: string;
  alt: string;
  caption?: string;
  dateLabel?: string;
  width?: number | string;
  aspectRatio?: string;
  rotation?: number;
  tapeColor?: string;
  tapePosition?: TapePosition;
  settled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const JournalPhoto: React.FC<JournalPhotoProps> = ({
  src,
  alt,
  caption,
  dateLabel,
  width = 120,
  aspectRatio = '1 / 1',
  rotation = 3,
  tapeColor = '#F1CA54',
  tapePosition = 'top-center',
  settled = true,
  className = '',
  style,
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`journal-photo-polaroid ${settled ? 'is-settled' : ''} ${className}`}
        onClick={(e) => {
          e.stopPropagation();
          setLightboxOpen(true);
        }}
        style={
          {
            width,
            '--photo-rot': `${rotation}deg`,
            ...style,
          } as React.CSSProperties
        }
        aria-label={`放大查看照片：${caption || alt}`}
        title="点击放大查看"
      >
        {tapePosition === 'top-center' && (
          <span
            className="washi-tape washi-tape--top-center"
            style={{ ['--tape-color' as string]: tapeColor, top: -9, width: 46, height: 14 }}
            aria-hidden="true"
          />
        )}
        {tapePosition === 'top-left' && (
          <span
            className="washi-tape washi-tape--top-left"
            style={{ ['--tape-color' as string]: tapeColor, top: -9, width: 44, height: 14 }}
            aria-hidden="true"
          />
        )}
        {tapePosition === 'top-corners' && (
          <>
            <span
              className="washi-tape washi-tape--corner-left"
              style={{ ['--tape-color' as string]: tapeColor, top: -8, width: 34, height: 13 }}
              aria-hidden="true"
            />
            <span
              className="washi-tape washi-tape--corner-right"
              style={{ ['--tape-color' as string]: tapeColor, top: -8, width: 34, height: 13 }}
              aria-hidden="true"
            />
          </>
        )}

        <div className="journal-photo-frame" style={{ aspectRatio }}>
          <img src={src} alt={alt} loading="lazy" draggable={false} decoding="async" className="journal-photo-img" />
          <span className="journal-photo-zoom-hint" aria-hidden="true">
            <ZoomIn size={12} />
          </span>
        </div>

        {(caption || dateLabel) && (
          <div className="journal-photo-caption-wrap">
            {caption && <div className="journal-photo-caption">{caption}</div>}
            {dateLabel && <div className="journal-photo-date">{dateLabel}</div>}
          </div>
        )}
      </button>

      <PhotoLightbox
        open={lightboxOpen}
        src={src}
        alt={alt}
        caption={caption}
        dateLabel={dateLabel}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
};
