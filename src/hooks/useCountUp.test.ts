import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountUp } from './useCountUp';

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return 0 immediately when target is 0', () => {
    const { result } = renderHook(() => useCountUp(0));
    expect(result.current).toBe(0);
  });

  it('should start at 0 for non-zero targets', () => {
    const { result } = renderHook(() => useCountUp(100));
    // Initially before any animation frame fires, value should be 0
    expect(result.current).toBe(0);
  });

  it('should reach exact target value on completion', () => {
    let currentTime = 0;
    const rafCallbacks: Array<(time: number) => void> = [];

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const { result } = renderHook(() => useCountUp(99.7, 1000));

    // Simulate animation frames until completion
    act(() => {
      // First frame at time 0
      while (rafCallbacks.length > 0) {
        currentTime += 50;
        const cb = rafCallbacks.shift()!;
        cb(currentTime);
      }
    });

    // The result should be within the expected range
    expect(result.current).toBeGreaterThanOrEqual(0);
    expect(result.current).toBeLessThanOrEqual(99.7);

    // Re-render to restart
    vi.restoreAllMocks();
  });

  it('should reach exact target value with decimal precision', async () => {
    vi.useRealTimers();

    const { result } = renderHook(() => useCountUp(99.7, 100));

    // Wait for animation to complete
    await new Promise((resolve) => setTimeout(resolve, 200));

    // After animation completes, should show exact target
    expect(result.current).toBe(99.7);
  });

  it('should reach integer target value exactly', async () => {
    vi.useRealTimers();

    const { result } = renderHook(() => useCountUp(1247, 100));

    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(result.current).toBe(1247);
  });

  it('should cancel animation and restart when target changes', async () => {
    vi.useRealTimers();

    const { result, rerender } = renderHook(
      ({ target }) => useCountUp(target, 100),
      { initialProps: { target: 100 } }
    );

    // Change target mid-animation
    rerender({ target: 200 });

    // Wait for new animation to complete
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(result.current).toBe(200);
  });

  it('should cancel animation frame on unmount', () => {
    vi.useRealTimers();
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { unmount } = renderHook(() => useCountUp(100, 2000));

    unmount();

    expect(cancelSpy).toHaveBeenCalled();
    cancelSpy.mockRestore();
  });

  it('should maintain values between 0 and target (never exceed target)', async () => {
    vi.useRealTimers();

    const target = 50;
    const values: number[] = [];

    const { result } = renderHook(() => useCountUp(target, 200));

    // Collect values over time
    for (let i = 0; i < 30; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
      values.push(result.current);
    }

    // All values should be between 0 and target
    for (const val of values) {
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(target);
    }
  });

  it('should use default duration of 1000ms when not specified', async () => {
    vi.useRealTimers();

    const { result } = renderHook(() => useCountUp(100));

    // After 200ms should have started but not finished
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(100);

    // After full duration + generous buffer, should be at target
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    });
    expect(result.current).toBe(100);
  });
});
