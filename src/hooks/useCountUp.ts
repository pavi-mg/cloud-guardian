import { useState, useEffect, useRef } from 'react';

/**
 * Easing function: easeOutQuart
 * Starts fast and decelerates toward the end.
 */
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * Returns the number of decimal places in a number.
 * e.g., 99.7 → 1, 12400 → 0, 3.14 → 2
 */
function getDecimalPlaces(value: number): number {
  const str = String(value);
  const dotIndex = str.indexOf('.');
  if (dotIndex === -1) return 0;
  return str.length - dotIndex - 1;
}

/**
 * Custom hook that animates a number from 0 to target using easeOutQuart easing.
 *
 * @param target - The target value to animate to
 * @param duration - Animation duration in milliseconds (500-2000ms, default 1000ms)
 * @returns The current animated value
 */
export function useCountUp(target: number, duration: number = 1000): number {
  const [current, setCurrent] = useState<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    // Handle target=0: display immediately, no animation
    if (target === 0) {
      setCurrent(0);
      return;
    }

    const decimalPlaces = getDecimalPlaces(target);
    const factor = Math.pow(10, decimalPlaces);

    // Reset for new animation
    startTimeRef.current = null;
    setCurrent(0);

    let completed = false;

    const animate = (timestamp: number) => {
      if (completed) return;

      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      if (progress >= 1) {
        // Animation complete: display exact target value
        completed = true;
        setCurrent(target);
        animationFrameRef.current = null;
        return;
      }

      const easedProgress = easeOutQuart(progress);
      // Intermediate frame: round to matching decimal precision
      const rawValue = easedProgress * target;
      const roundedValue = Math.round(rawValue * factor) / factor;
      // Ensure within bounds [0, target]
      const clampedValue = Math.min(roundedValue, target);
      setCurrent(clampedValue);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    // Safety timeout to guarantee final value is set even if RAF timing drifts
    const safetyTimeout = setTimeout(() => {
      if (!completed) {
        completed = true;
        if (animationFrameRef.current !== null) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        setCurrent(target);
      }
    }, duration + 50);

    // Cleanup: cancel animation frame on unmount or target/duration change
    return () => {
      completed = true;
      clearTimeout(safetyTimeout);
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [target, duration]);

  return current;
}
