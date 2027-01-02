import React, { useState } from 'react';

interface DroppedStickerProps {
  src: string;
  alt: string;
  width: number;
  dropX?: number;
  dropY?: number;
  rotStart?: number;
  rotEnd?: number;
  delayMs?: number;
  settled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const DroppedSticker: React.FC<DroppedStickerProps> = ({
  src,
  alt,
  width,
  dropX = 14,
  dropY = -38,
  rotStart = 18,
  rotEnd = 6,
  delayMs = 120,
  settled = true,
  className = '',
  style,
}) => {
  const [flicking, setFlicking] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setFlicking(false);
    window.setTimeout(() => setFlicking(true), 12);
  };

  if (!settled) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      onAnimationEnd={() => {
        if (flicking) setFlicking(false);
      }}
      className={`dropped-sticker-btn ${flicking ? 'is-flicking' : 'sticker-drop-settle'} ${className}`}
      style={
        {
          width,
          '--drop-x': `${dropX}px`,
          '--drop-y': `${dropY}px`,
          '--drop-rot-start': `${rotStart}deg`,
          '--drop-rot-end': `${rotEnd}deg`,
          animationDelay: flicking ? '0ms' : `${delayMs}ms`,
          ...style,
        } as React.CSSProperties
      }
      title={`${alt}（点击轻弹）`}
      aria-label={alt}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        decoding="async"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
    </button>
  );
};
