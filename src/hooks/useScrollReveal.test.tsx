import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import React from 'react';
import { useScrollReveal } from './useScrollReveal';

describe('useScrollReveal', () => {
  let observeMock: ReturnType<typeof vi.fn>;
  let unobserveMock: ReturnType<typeof vi.fn>;
  let disconnectMock: ReturnType<typeof vi.fn>;
  let intersectionCallback: IntersectionObserverCallback;
  let constructorOptions: IntersectionObserverInit | undefined;

  beforeEach(() => {
    observeMock = vi.fn();
    unobserveMock = vi.fn();
    disconnectMock = vi.fn();

    const MockIntersectionObserver = vi.fn((callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
      intersectionCallback = callback;
      constructorOptions = options;
      return {
        observe: observeMock,
        unobserve: unobserveMock,
        disconnect: disconnectMock,
        root: null,
        rootMargin: '',
        thresholds: [],
        takeRecords: () => [],
      };
    });

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function TestComponent({ options }: { options?: { threshold?: number; rootMargin?: string } }) {
    const { ref, isVisible } = useScrollReveal(options);
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} data-testid="target" data-visible={String(isVisible)}>
        {isVisible ? 'visible' : 'hidden'}
      </div>
    );
  }

  it('starts with isVisible as false', () => {
    const { getByTestId } = render(<TestComponent />);
    expect(getByTestId('target').dataset.visible).toBe('false');
  });

  it('uses default threshold of 0.1 and rootMargin "0px 0px -50px 0px"', () => {
    render(<TestComponent />);
    expect(constructorOptions).toEqual({
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    });
  });

  it('accepts custom threshold and rootMargin options', () => {
    render(<TestComponent options={{ threshold: 0.5, rootMargin: '10px' }} />);
    expect(constructorOptions).toEqual({
      threshold: 0.5,
      rootMargin: '10px',
    });
  });

  it('observes the element on mount', () => {
    const { getByTestId } = render(<TestComponent />);
    expect(observeMock).toHaveBeenCalledWith(getByTestId('target'));
  });

  it('sets isVisible to true when element intersects', () => {
    const { getByTestId } = render(<TestComponent />);
    const target = getByTestId('target');

    act(() => {
      intersectionCallback(
        [{ isIntersecting: true, target }] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver
      );
    });

    expect(target.dataset.visible).toBe('true');
    expect(target.textContent).toBe('visible');
  });

  it('does not set isVisible when element is not intersecting', () => {
    const { getByTestId } = render(<TestComponent />);
    const target = getByTestId('target');

    act(() => {
      intersectionCallback(
        [{ isIntersecting: false, target }] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver
      );
    });

    expect(target.dataset.visible).toBe('false');
  });

  it('unobserves the element after first reveal', () => {
    const { getByTestId } = render(<TestComponent />);
    const target = getByTestId('target');

    act(() => {
      intersectionCallback(
        [{ isIntersecting: true, target }] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver
      );
    });

    expect(unobserveMock).toHaveBeenCalledWith(target);
  });

  it('isVisible never reverts to false after being set to true', () => {
    const { getByTestId } = render(<TestComponent />);
    const target = getByTestId('target');

    act(() => {
      intersectionCallback(
        [{ isIntersecting: true, target }] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver
      );
    });
    expect(target.dataset.visible).toBe('true');

    // Even if callback fires again, isVisible stays true
    act(() => {
      intersectionCallback(
        [{ isIntersecting: false, target }] as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver
      );
    });
    expect(target.dataset.visible).toBe('true');
  });

  it('disconnects observer on unmount', () => {
    const { unmount } = render(<TestComponent />);
    unmount();
    expect(disconnectMock).toHaveBeenCalled();
  });
});
