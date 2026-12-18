import React, { useMemo } from 'react';
import Lottie from 'lottie-react';

function cloneLottieData(data) {
  if (typeof structuredClone === 'function') {
    return structuredClone(data);
  }
  return JSON.parse(JSON.stringify(data));
}

class LottieErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.animationData !== this.props.animationData && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center rounded bg-slate-100 px-2 text-center text-[10px] font-medium text-slate-500">
          Invalid Lottie
        </div>
      );
    }
    return this.props.children;
  }
}

export default function LottieRenderer({ animationData, className = '', style = {} }) {
  const isValid =
    Boolean(animationData) &&
    typeof animationData === 'object' &&
    Array.isArray(animationData.layers);

  // lottie-web mutates animationData in place; clone to keep campaign state/exports clean.
  const clonedAnimationData = useMemo(
    () => (isValid ? cloneLottieData(animationData) : null),
    [isValid, animationData]
  );

  if (!isValid || !clonedAnimationData) {
    return null;
  }

  return (
    <div className={className} style={style}>
      <LottieErrorBoundary animationData={clonedAnimationData}>
        <Lottie
          animationData={clonedAnimationData}
          loop
          autoplay
          style={{ width: '100%', height: '100%' }}
        />
      </LottieErrorBoundary>
    </div>
  );
}
