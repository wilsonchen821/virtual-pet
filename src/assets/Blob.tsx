import { useMemo } from 'react';
import type { PetBehaviorState } from '../types/pet';

interface BlobProps {
  state: PetBehaviorState;
  size: number;
  facingLeft: boolean;
  color?: string;
  accentColor?: string;
}

const BLOB_COLORS: Record<PetBehaviorState, string> = {
  idle: '#87CEEB',
  walking: '#87CEEB',
  running: '#87CEEB',
  jumping: '#87CEEB',
  sleeping: '#B0C4DE',
  playing: '#FFD700',
  eating: '#FFB366',
  scared: '#FFB6C1',
  sitting: '#87CEEB',
  lying: '#B0C4DE',
};

const STATE_MODIFIERS: Record<PetBehaviorState, string> = {
  idle: '',
  walking: 'translateY(-2px)',
  running: 'scaleX(1.05) scaleY(0.95)',
  jumping: 'translateY(-6px) scaleX(0.9) scaleY(1.1)',
  sleeping: 'scale(0.95)',
  playing: 'translateY(-4px) scale(1.05)',
  eating: 'translateY(-1px) scale(1.02)',
  scared: 'scale(1.1, 0.85)',
  sitting: 'scale(0.9, 0.85) translateY(3px)',
  lying: 'scale(1.15, 0.65) translateY(8px)',
};

export function Blob({ state, size, facingLeft, color, accentColor }: BlobProps) {
  const bodySize = size * 0.7;
  const eyeSize = bodySize * 0.18;
  const pupilSize = eyeSize * 0.55;

  const style = useMemo(() => ({
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
  }), [size, facingLeft]);

  const bodyStyle = useMemo(() => ({
    width: bodySize,
    height: bodySize,
    borderRadius: '50%',
    background: `radial-gradient(circle at 35% 30%, ${(color ?? BLOB_COLORS[state])}dd, ${color ?? BLOB_COLORS[state]})`,
    position: 'relative' as const,
    transform: STATE_MODIFIERS[state],
    transition: 'transform 0.15s ease',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15), inset 0 -4px 8px rgba(0,0,0,0.1)',
  }), [bodySize, state]);

  const eyeStyle = useMemo(() => ({
    width: eyeSize,
    height: eyeSize * 1.3,
    borderRadius: '50%',
    background: 'white',
    position: 'absolute' as const,
    top: `${bodySize * 0.28}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
  }), [bodySize, eyeSize]);

  const pupilStyle = useMemo(() => ({
    width: pupilSize,
    height: pupilSize,
    borderRadius: '50%',
    background: '#222',
  }), [pupilSize]);

  // Mouth expression based on state
  const mouthStyle = useMemo(() => {
    const base = {
      position: 'absolute' as const,
      bottom: `${bodySize * 0.22}px`,
      left: '50%',
      transform: 'translateX(-50%)',
    };

    if (state === 'sleeping') {
      return { ...base, fontSize: bodySize * 0.15, opacity: 0.7 };
    }
    if (state === 'eating') {
      return { ...base, width: bodySize * 0.15, height: bodySize * 0.15, borderRadius: '50%', background: '#444' };
    }
    if (state === 'scared') {
      return { ...base, width: bodySize * 0.12, height: bodySize * 0.12, borderRadius: '50%', background: '#444' };
    }
    if (state === 'playing' || state === 'jumping') {
      return { ...base, width: bodySize * 0.12, height: bodySize * 0.08, borderRadius: '0 0 50% 50%', background: '#444' };
    }
    // Default: small smile
    return { ...base, width: bodySize * 0.1, height: bodySize * 0.05, borderRadius: '0 0 50% 50%', background: '#444' };
  }, [bodySize, state]);

  return (
    <div style={style}>
      <div style={bodyStyle}>
        {/* Left eye */}
        <div style={{ ...eyeStyle, left: `${bodySize * 0.2}px` }}>
          <div style={pupilStyle} />
        </div>
        {/* Right eye */}
        <div style={{ ...eyeStyle, left: `${bodySize * 0.52}px` }}>
          <div style={pupilStyle} />
        </div>
        {/* Mouth */}
        <div style={mouthStyle} />
        {/* Blush */}
        <div style={{
          position: 'absolute',
          top: `${bodySize * 0.38}px`,
          left: `${bodySize * 0.12}px`,
          width: bodySize * 0.1,
          height: bodySize * 0.06,
          borderRadius: '50%',
          background: accentColor ?? 'rgba(255, 150, 150, 0.5)',
        }} />
        <div style={{
          position: 'absolute',
          top: `${bodySize * 0.38}px`,
          right: `${bodySize * 0.12}px`,
          width: bodySize * 0.1,
          height: bodySize * 0.06,
          borderRadius: '50%',
          background: accentColor ?? 'rgba(255, 150, 150, 0.5)',
        }} />
      </div>
    </div>
  );
}
