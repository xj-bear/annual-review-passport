import React from 'react';

export type TapedNoteVariant = 'ruled' | 'grid' | 'kraft' | 'dark' | 'blue' | 'blush';
export type TapePosition = 'top-center' | 'top-left' | 'top-corners';

interface TapedNoteProps {
  variant?: TapedNoteVariant;
  tapeColor?: string;
  tapePosition?: TapePosition;
  rotation?: number;
  className?: string;
  style?: React.CSSProperties;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

export const TapedNote: React.FC<TapedNoteProps> = ({
  variant = 'ruled',
  tapeColor = '#E2C97E',
  tapePosition = 'top-center',
  rotation = -1,
  className = '',
  style,
  overlay,
  children,
}) => {
  return (
    <div
      className={`taped-note taped-note--${variant} ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
        ...style,
      }}
    >
      {tapePosition === 'top-center' && (
        <span
          className="washi-tape washi-tape--top-center"
          style={{ ['--tape-color' as string]: tapeColor }}
          aria-hidden="true"
        />
      )}
      {tapePosition === 'top-left' && (
        <span
          className="washi-tape washi-tape--top-left"
          style={{ ['--tape-color' as string]: tapeColor }}
          aria-hidden="true"
        />
      )}
      {tapePosition === 'top-corners' && (
        <>
          <span
            className="washi-tape washi-tape--corner-left"
            style={{ ['--tape-color' as string]: tapeColor }}
            aria-hidden="true"
          />
          <span
            className="washi-tape washi-tape--corner-right"
            style={{ ['--tape-color' as string]: tapeColor }}
            aria-hidden="true"
          />
        </>
      )}
      {overlay}
      <div className="taped-note__content">{children}</div>
    </div>
  );
};
