import React from 'react';
import {
  buildButtonStyle,
  buildFlexAlignment,
  buildTypographyStyle,
  formatMargin,
} from '../../utils/styleHelpers';
import LottieRenderer from '../ui/LottieRenderer';

export default function SurveyThankYouView({
  thankYouContent,
  thankYouStyling,
  onAction,
}) {
  const { media, title, description, ctaText } = thankYouContent;
  const { title: titleStyle, subtitle: subtitleStyle, image: imageStyle, button: buttonStyle } =
    thankYouStyling;

  return (
    <div className="flex flex-col">
      {/* Uploaded Media */}
      {media && media.type !== 'none' && (
        <div className="flex w-full justify-center">
          <div
            style={{
              width: `${imageStyle.width ?? 96}px`,
              height: `${imageStyle.height ?? 96}px`,
              margin: formatMargin(imageStyle.margin),
            }}
            className="flex items-center justify-center overflow-hidden"
          >
            {media.type === 'lottie' ? (
              <LottieRenderer
                animationData={media.lottieData}
                className="h-full w-full"
              />
            ) : (
              <img
                src={media.dataUrl}
                alt="Thank You media"
                className="h-full w-full object-contain"
              />
            )}
          </div>
        </div>
      )}

      {/* Title */}
      <h3 style={buildTypographyStyle(titleStyle)}>
        {title?.trim() || 'Thank you!'}
      </h3>

      {/* Subtitle */}
      {description?.trim() && (
        <p style={buildTypographyStyle(subtitleStyle)}>{description}</p>
      )}

      {/* CTA Button */}
      <div
        className="flex w-full"
        style={{ justifyContent: buildFlexAlignment(buttonStyle.alignment) }}
      >
        <button
          type="button"
          onClick={onAction}
          style={{
            ...buildButtonStyle(buttonStyle),
            justifyContent: buttonStyle.fullWidth
              ? buildFlexAlignment(buttonStyle.alignment)
              : 'center',
          }}
          className="inline-flex items-center px-4 transition-transform hover:opacity-95 active:scale-[0.98]"
        >
          {ctaText?.trim() || 'Done'}
        </button>
      </div>
    </div>
  );
}
