export function formatRadius(radius = {}) {
  const { tl = 0, tr = 0, bl = 0, br = 0 } = radius;
  return `${tl}px ${tr}px ${br}px ${bl}px`;
}

export function formatMargin(margin = {}) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = margin;
  return `${top}px ${right}px ${bottom}px ${left}px`;
}

export function hexToRgba(hex, opacityPercent = 100) {
  if (!hex || typeof hex !== 'string') return `rgba(15, 23, 42, ${opacityPercent / 100})`;
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);

  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(15, 23, 42, ${opacityPercent / 100})`;

  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const alpha = Math.max(0, Math.min(1, Number(opacityPercent) / 100));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isDarkColor(hex) {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  if (full.length !== 6) return false;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return false;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  // Relative luminance (sRGB)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function buildTypographyStyle(cfg = {}, includeMargin = true) {
  const weight = cfg.bold
    ? Number(cfg.fontWeight || 400) >= 700
      ? cfg.fontWeight
      : '700'
    : cfg.fontWeight || '400';

  const style = {
    color: cfg.color || '#0F172A',
    fontFamily: cfg.fontFamily || 'Inter, system-ui, sans-serif',
    fontSize: `${cfg.fontSize ?? 14}px`,
    fontWeight: weight,
    fontStyle: cfg.italic ? 'italic' : 'normal',
    textDecoration: cfg.underline ? 'underline' : 'none',
    textAlign: cfg.alignment || 'left',
  };

  if (includeMargin && cfg.margin) {
    style.margin = formatMargin(cfg.margin);
  }
  return style;
}

export function buildButtonStyle(cfg = {}) {
  const leftMargin = Number(cfg.margin?.left) || 0;
  const rightMargin = Number(cfg.margin?.right) || 0;
  const horizontalMargin = leftMargin + rightMargin;

  return {
    width: cfg.fullWidth
      ? horizontalMargin > 0
        ? `calc(100% - ${horizontalMargin}px)`
        : '100%'
      : `${cfg.width ?? 180}px`,
    maxWidth: horizontalMargin > 0 ? `calc(100% - ${horizontalMargin}px)` : '100%',
    height: `${cfg.height ?? 44}px`,
    backgroundColor: cfg.backgroundColor || '#4F46E5',
    color: cfg.textColor || '#FFFFFF',
    borderColor: cfg.borderColor || '#4F46E5',
    borderWidth: `${cfg.borderWidth ?? 0}px`,
    borderStyle: (cfg.borderWidth ?? 0) > 0 ? 'solid' : 'none',
    borderRadius: formatRadius(cfg.cornerRadius),
    fontFamily: cfg.fontFamily || 'Inter, system-ui, sans-serif',
    fontSize: `${cfg.fontSize ?? 14}px`,
    fontWeight: cfg.bold ? '700' : '500',
    fontStyle: cfg.italic ? 'italic' : 'normal',
    textDecoration: cfg.underline ? 'underline' : 'none',
    margin: formatMargin(cfg.margin),
  };
}

export function buildFlexAlignment(alignment = 'center') {
  if (alignment === 'left') return 'flex-start';
  if (alignment === 'right') return 'flex-end';
  return 'center';
}

export function normalizeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject unsafe schemes
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildFontWeightPatch(nextWeight) {
  return {
    fontWeight: nextWeight,
    bold: Number(nextWeight) >= 700,
  };
}

export function buildFontStyleTogglePatch(currentValue, key, syncWeight = true) {
  const nextActive = !Boolean(currentValue[key]);
  if (key !== 'bold' || !syncWeight) {
    return { [key]: nextActive };
  }
  const currentWeight = Number(currentValue.fontWeight || 400);
  return {
    bold: nextActive,
    fontWeight: nextActive
      ? currentWeight >= 700
        ? currentValue.fontWeight
        : '700'
      : currentWeight >= 700
      ? '400'
      : currentValue.fontWeight || '400',
  };
}
