import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface InlineQrSvgProps {
  value: string;
  fgColor?: string;
  bgColor?: string;
  margin?: number;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * 纯内联矢量二维码组件：同步通过 qrcode.create 生成单一紧凑 <path>，
 * 彻底绕开 iOS Safari / 微信 WKWebView 下 <img src="data:image/png;base64,...">
 * 在 foreignObject 导出与首帧渲染时丢图/模糊的问题。
 */
export const InlineQrSvg: React.FC<InlineQrSvgProps> = ({
  value,
  fgColor = '#1F3D36',
  bgColor = '#FFFFFF',
  margin = 1,
  style,
  ariaLabel = '专属分享二维码',
}) => {
  const qr = useMemo(() => {
    if (!value) return null;
    try {
      const created = QRCode.create(value, { errorCorrectionLevel: 'M' });
      const size = created.modules.size;
      const parts: string[] = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (created.modules.get(r, c)) {
            parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
          }
        }
      }
      return {
        viewSize: size + margin * 2,
        pathData: parts.join(''),
      };
    } catch {
      return null;
    }
  }, [value, margin]);

  if (!qr) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${qr.viewSize} ${qr.viewSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={ariaLabel}
      style={{ display: 'block', width: '100%', height: '100%', ...style }}
    >
      <rect width={qr.viewSize} height={qr.viewSize} fill={bgColor} />
      <path d={qr.pathData} fill={fgColor} />
    </svg>
  );
};
