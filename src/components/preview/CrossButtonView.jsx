import React from 'react';
import { X } from 'lucide-react';
import { formatMargin } from '../../utils/styleHelpers';

export default function CrossButtonView({ config, onClick }) {
  if (!config?.enabled) return null;

  const size = config.size || 28;
  const preset = config.presetStyle || 'circle-soft';

  const getPresetStyles = () => {
    switch (preset) {
      case 'minimal':
        return {
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '6px',
        };
      case 'circle-outline':
        return {
          backgroundColor: 'transparent',
          border: `1.5px solid ${config.strokeColor || '#CBD5E1'}`,
          borderRadius: '9999px',
        };
      case 'square-rounded':
        return {
          backgroundColor: config.fillColor || '#F1F5F9',
          border: `1px solid ${config.strokeColor || '#E2E8F0'}`,
          borderRadius: '8px',
        };
      case 'pill':
        return {
          backgroundColor: config.fillColor || '#F1F5F9',
          border: `1px solid ${config.strokeColor || '#E2E8F0'}`,
          borderRadius: '9999px',
          padding: '0 10px',
          width: 'auto',
          minWidth: `${Math.round(size * 1.45)}px`,
        };
      case 'circle-soft':
      default:
        return {
          backgroundColor: config.fillColor || '#F1F5F9',
          border: `1px solid ${config.strokeColor || 'transparent'}`,
          borderRadius: '9999px',
        };
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close survey"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        margin: formatMargin(config.margin),
        color: config.crossColor || '#475569',
        ...getPresetStyles(),
      }}
      className="flex shrink-0 items-center justify-center transition-transform hover:scale-105 active:scale-95"
    >
      {config.customIcon ? (
        config.customIcon.startsWith('data:image/svg+xml') ? (
          <span
            role="img"
            aria-label="Close"
            style={{
              width: `${Math.round(size * 0.56)}px`,
              height: `${Math.round(size * 0.56)}px`,
              backgroundColor: config.crossColor || '#475569',
              WebkitMaskImage: `url("${config.customIcon}")`,
              maskImage: `url("${config.customIcon}")`,
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
            }}
            className="inline-block shrink-0"
          />
        ) : (
          <img
            src={config.customIcon}
            alt="Close"
            style={{
              width: `${Math.round(size * 0.56)}px`,
              height: `${Math.round(size * 0.56)}px`,
            }}
            className="object-contain"
          />
        )
      ) : (
        <X
          style={{
            width: `${Math.round(size * 0.52)}px`,
            height: `${Math.round(size * 0.52)}px`,
          }}
        />
      )}
    </button>
  );
}
