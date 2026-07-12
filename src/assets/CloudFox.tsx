import { useEffect, useRef, useState, useMemo } from 'react';
import type { PetBehaviorState } from '../types/pet';

interface CloudFoxProps {
  state: PetBehaviorState;
  size: number;
  facingLeft: boolean;
}

// Sprite sheet: public/assets/cloudfox-transparent.png (2816x1536)
// Content area: 1688x1309 at position (569, 135)
// We'll treat it as a single image and create CSS-based frame animations

// Animation states with frame-like CSS transforms
const ANIMATIONS: Record<PetBehaviorState, { frames: number; fps: number; transforms: string[] }> = {
  idle: { frames: 2, fps: 4, transforms: ['scaleY(1) scaleX(1)', 'scaleY(1.02) scaleX(0.99)'] },
  walking: { frames: 4, fps: 8, transforms: ['translateY(0)', 'translateY(-3px)', 'translateY(0)', 'translateY(-3px)'] },
  running: { frames: 4, fps: 12, transforms: ['scaleX(1.05) scaleY(0.95)', 'scaleX(0.95) scaleY(1.05) translateY(-5px)', 'scaleX(1.05) scaleY(0.95)', 'scaleX(0.95) scaleY(1.05) translateY(-5px)'] },
  eating: { frames: 4, fps: 6, transforms: ['rotate(0deg)', 'rotate(-2deg) scaleY(0.97)', 'rotate(0deg)', 'rotate(-2deg) scaleY(0.97)'] },
  sleeping: { frames: 2, fps: 2, transforms: ['scale(0.95)', 'scale(0.97)'] },
  playing: { frames: 4, fps: 10, transforms: ['translateY(0) scale(1)', 'translateY(-10px) scale(1.05)', 'translateY(0) scale(1)', 'translateY(-10px) scale(1.05)'] },
  scared: { frames: 4, fps: 8, transforms: ['translateX(0) scale(0.95, 1.05)', 'translateX(-2px) scale(0.93, 1.07)', 'translateX(2px) scale(0.93, 1.07)', 'translateX(-2px) scale(0.93, 1.07)'] },
  sitting: { frames: 2, fps: 4, transforms: ['scale(0.9, 0.85)', 'scale(0.91, 0.86)'] },
  lying: { frames: 2, fps: 2, transforms: ['scale(1.1, 0.7)', 'scale(1.12, 0.72)'] },
  jumping: { frames: 4, fps: 10, transforms: ['scaleY(1.1) scaleX(0.9)', 'scaleY(0.95) scaleX(1.05)', 'scaleY(1.15) scaleX(0.85)', 'scaleY(0.95) scaleX(1.05)'] },
};

export function CloudFox({ state, size, facingLeft }: CloudFoxProps) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef(performance.now());
  const prevStateRef = useRef<PetBehaviorState>(state);

  const config = ANIMATIONS[state];

  useEffect(() => {
    // Reset frame when state changes
    if (state !== prevStateRef.current) {
      prevStateRef.current = state;
      setCurrentFrame(0);
      lastTimeRef.current = performance.now();
    }

    const animate = (time: number) => {
      const delta = time - lastTimeRef.current;
      const frameDuration = 1000 / config.fps;

      if (delta >= frameDuration) {
        setCurrentFrame((prev) => (prev + 1) % config.frames);
        lastTimeRef.current = time;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state, config.fps, config.frames]);

  const currentTransform = config.transforms[currentFrame] || config.transforms[0];

  const containerStyle = useMemo(() => ({
    width: size,
    height: size,
    transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
  }), [size, facingLeft]);

  const spriteStyle = useMemo(() => ({
    width: '100%',
    height: '100%',
    backgroundImage: 'url(/assets/cloudfox-transparent.png)',
    backgroundSize: 'contain',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    transform: currentTransform,
    transformOrigin: 'center bottom',
  }), [currentTransform]);

  return (
    <div
      className="cloud-fox-container"
      style={containerStyle}
    >
      <div
        className="cloud-fox-sprite"
        style={spriteStyle}
      />
    </div>
  );
}
