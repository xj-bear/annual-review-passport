import { toCanvas } from 'html-to-image';

interface ExportOptions {
  width: number;
  pixelRatio?: number;
  fontEmbedCSS?: string;
  backgroundColor?: string;
}

interface CapturedImageSpec {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotateDeg: number;
  radiusPx: number;
  hasShadow: boolean;
  objectFit: string;
  objectPosition: string;
}

const EXPORT_CSS_VARS = [
  '--font-display',
  '--font-serif',
  '--font-mono',
  '--font-grotesk',
  '--font-hand',
  '--font-extended',
  '--font-sans',
  '--ink-dark',
  '--ink-muted',
  '--ink-light',
  '--paper-cream',
  '--accent-red',
  '--accent-cobalt',
  '--accent-gold',
];

function detectIosWebkit(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function buildRootVarsCss(): string {
  if (typeof document === 'undefined') return '';
  const cs = getComputedStyle(document.documentElement);
  const lines: string[] = [];
  for (const key of EXPORT_CSS_VARS) {
    const val = cs.getPropertyValue(key).trim();
    if (val) lines.push(`${key}: ${val};`);
  }
  if (lines.length === 0) return '';
  return `:root { ${lines.join(' ')} }`;
}

function waitTwoFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function loadDecodedImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {})
          .finally(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function parseObjectPositionFactor(token: string | undefined, fallback: number): number {
  if (!token) return fallback;
  if (token === 'left' || token === 'top') return 0;
  if (token === 'right' || token === 'bottom') return 1;
  if (token === 'center') return 0.5;
  if (token.endsWith('%')) {
    const n = parseFloat(token);
    if (Number.isFinite(n)) return Math.max(0, Math.min(1, n / 100));
  }
  return fallback;
}

function drawSpecOnCanvas(
  ctx: CanvasRenderingContext2D,
  spec: CapturedImageSpec,
  img: HTMLImageElement
) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH || !spec.w || !spec.h) return;

  ctx.save();
  const cx = spec.x + spec.w / 2;
  const cy = spec.y + spec.h / 2;
  if (spec.rotateDeg !== 0) {
    ctx.translate(cx, cy);
    ctx.rotate((spec.rotateDeg * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }

  if (spec.hasShadow) {
    ctx.shadowColor = 'rgba(23, 32, 38, 0.2)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
  }

  if (spec.radiusPx > 0) {
    traceRoundRect(ctx, spec.x, spec.y, spec.w, spec.h, spec.radiusPx);
    ctx.clip();
  }

  if (spec.objectFit === 'contain') {
    const scale = Math.min(spec.w / natW, spec.h / natH);
    const dw = natW * scale;
    const dh = natH * scale;
    const dx = spec.x + (spec.w - dw) / 2;
    const dy = spec.y + (spec.h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else if (spec.objectFit === 'cover') {
    const [posXToken, posYToken] = spec.objectPosition.split(/\s+/);
    const fx = parseObjectPositionFactor(posXToken, 0.5);
    const fy = parseObjectPositionFactor(posYToken, 0.5);
    const imgRatio = natW / natH;
    const boxRatio = spec.w / spec.h;
    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;
    if (imgRatio > boxRatio) {
      sw = natH * boxRatio;
      sx = (natW - sw) * fx;
    } else {
      sh = natW / boxRatio;
      sy = (natH - sh) * fy;
    }
    ctx.drawImage(img, sx, sy, sw, sh, spec.x, spec.y, spec.w, spec.h);
  } else {
    ctx.drawImage(img, spec.x, spec.y, spec.w, spec.h);
  }

  ctx.restore();
}

/**
 * iOS Safari / 微信 WKWebView 免疫高清导出引擎：
 * 1. 将目标节点克隆到视口内 1:1 无缩放临时舞台（避免 transform/left:-9999 造成丢图与重采样走样）；
 * 2. 注入完整 :root CSS 变量与单字体 Base64 CSS，保证导出与屏幕截图字体/色彩完全一致；
 * 3. 在 iOS 上先静默预热 1 次 toCanvas，防止自定义字体首帧空白；
 * 4. 所有 <img>（徽章、封面图等）先从克隆里隐去，待底图 Canvas 落定后用原生 2D Canvas 1:1 补绘，
 *    彻底杜绝 iOS foreignObject 内 <img> 空白缺失且无重影。
 */
export async function exportElementToPng(
  sourceEl: HTMLElement,
  options: ExportOptions
): Promise<string> {
  const isIos = detectIosWebkit();
  const requestedRatio = options.pixelRatio ?? (isIos ? 2.5 : 3);
  const safeRatio = isIos ? Math.min(requestedRatio, 2.5) : requestedRatio;

  const rootVarsCss = buildRootVarsCss();
  const mergedFontCss = [rootVarsCss, options.fontEmbedCSS ?? ''].filter(Boolean).join('\n');

  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  stage.style.position = 'fixed';
  stage.style.left = '0px';
  stage.style.top = '0px';
  stage.style.width = `${options.width}px`;
  stage.style.opacity = '0.01';
  stage.style.pointerEvents = 'none';
  stage.style.zIndex = '-1';
  stage.style.transform = 'none';
  stage.style.overflow = 'visible';

  const cloneRoot = sourceEl.cloneNode(true) as HTMLElement;
  cloneRoot.style.width = `${options.width}px`;
  cloneRoot.style.maxWidth = 'none';
  cloneRoot.style.transform = 'none';
  cloneRoot.style.transformOrigin = 'top left';
  cloneRoot.style.margin = '0';

  stage.appendChild(cloneRoot);
  document.body.appendChild(stage);

  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
    await waitTwoFrames();

    const rootRect = cloneRoot.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rootRect.width));
    const targetH = Math.max(1, Math.round(rootRect.height));

    const imgSpecs: CapturedImageSpec[] = [];
    const imgs = Array.from(cloneRoot.querySelectorAll('img'));
    for (const img of imgs) {
      const cs = getComputedStyle(img);
      const src = img.currentSrc || img.getAttribute('src') || '';
      const rotateAttr = img.getAttribute('data-export-rotate');
      const rotateDeg = rotateAttr ? Number(rotateAttr) || 0 : 0;
      const radiusAttr = img.getAttribute('data-export-radius');
      const radiusPx = radiusAttr
        ? Number(radiusAttr) || 0
        : parseFloat(cs.borderRadius) || 0;
      const hasShadow = img.getAttribute('data-export-shadow') === '1';

      let prevTransform = '';
      if (rotateDeg !== 0) {
        prevTransform = img.style.transform;
        img.style.transform = 'none';
      }
      const r = img.getBoundingClientRect();
      if (rotateDeg !== 0) {
        img.style.transform = prevTransform;
      }

      imgSpecs.push({
        src,
        x: r.left - rootRect.left,
        y: r.top - rootRect.top,
        w: r.width,
        h: r.height,
        rotateDeg,
        radiusPx,
        hasShadow,
        objectFit: cs.objectFit || 'fill',
        objectPosition: cs.objectPosition || '50% 50%',
      });

      // 由原生 2D Canvas 1:1 补绘，避免 foreignObject 丢图或双影
      img.style.opacity = '0';
    }

    const decodedPromise = Promise.all(imgSpecs.map((spec) => loadDecodedImage(spec.src)));

    const renderOpts = {
      width: targetW,
      height: targetH,
      pixelRatio: safeRatio,
      cacheBust: false,
      backgroundColor: options.backgroundColor,
      ...(mergedFontCss ? { fontEmbedCSS: mergedFontCss } : { skipFonts: true }),
    };

    if (isIos) {
      // iOS WebKit 首帧预热，避免自定义字体或内联 SVG 在第一次栅格化时空白
      await toCanvas(cloneRoot, renderOpts).catch(() => null);
    }

    const [baseCanvas, decodedImages] = await Promise.all([
      toCanvas(cloneRoot, renderOpts),
      decodedPromise,
    ]);

    const ctx = baseCanvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.scale(safeRatio, safeRatio);
      imgSpecs.forEach((spec, idx) => {
        const decoded = decodedImages[idx];
        if (decoded) {
          drawSpecOnCanvas(ctx, spec, decoded);
        }
      });
      ctx.restore();
    }

    return baseCanvas.toDataURL('image/png');
  } finally {
    if (stage.parentNode) {
      stage.parentNode.removeChild(stage);
    }
  }
}
