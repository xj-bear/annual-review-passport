import React from 'react';
import { REVIEW_DATA } from '../../data/reviewData';

interface BookDetailsProps {
  page: number;
  layer?: 'under' | 'over' | 'both';
  lightPerforation?: boolean;
}

export const BookDetails: React.FC<BookDetailsProps> = ({
  page,
  layer = 'both',
  lightPerforation = false,
}) => {
  const showUnder = layer === 'under' || layer === 'both';
  const showOver = layer === 'over' || layer === 'both';

  const showTopPostcard = page >= 0 && page <= 4;
  const showRightSticker = page === 0 || page === 1 || page === 3;
  const showRightNameTab = page === 0;
  const showLeftTab = page >= 2 && page <= 8;

  return (
    <>
      {showUnder && (
        <div className="book-peek-underlayer" aria-hidden="true">
          {showTopPostcard && (
            <div
              className="peek-postcard"
              style={{
                left: page === 0 ? '14%' : '56%',
              }}
            >
              <span style={{ position: 'relative', zIndex: 1 }}>{REVIEW_DATA.cover.peekTop}</span>
            </div>
          )}

          {showLeftTab && <div className="peek-left-tab" />}

          {showRightSticker && (
            <div
              className="peek-right-sticker"
              style={{
                top: page === 0 ? '195px' : '240px',
                right: '-18px',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  color: '#4B5AE4',
                  fontWeight: 900,
                  writingMode: 'vertical-rl',
                  letterSpacing: '0.1em',
                }}
              >
                {REVIEW_DATA.cover.peekSide}
              </div>
            </div>
          )}

          {showRightNameTab && <div className="peek-right-name" />}
        </div>
      )}

      {showOver && page >= 1 && page <= 8 && (
        <>
          <div className="spine-crease" aria-hidden="true" />
          <div className="spine-stitching" aria-hidden="true">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className="spine-stitch" />
            ))}
          </div>
          <div
            className={`perforated-edge-text ${lightPerforation ? 'is-light' : ''}`}
            aria-hidden="true"
          >
            {REVIEW_DATA.cover.edgeCode}
          </div>
        </>
      )}
    </>
  );
};
