import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GlowCard } from './GlowCard';

describe('GlowCard', () => {
  it('renders children content', () => {
    render(<GlowCard>Hello World</GlowCard>);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <GlowCard className="custom-class">Content</GlowCard>
    );
    const card = container.firstChild as HTMLElement;
    expect(card.className).toContain('custom-class');
  });

  it('handles onClick callback', () => {
    const handleClick = vi.fn();
    render(<GlowCard onClick={handleClick}>Click me</GlowCard>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies cursor-pointer class when onClick is provided', () => {
    const { container } = render(
      <GlowCard onClick={() => {}}>Content</GlowCard>
    );
    const card = container.firstChild as HTMLElement;
    expect(card.className).toContain('cursor-pointer');
  });

  it('does not apply cursor-pointer when no onClick', () => {
    const { container } = render(<GlowCard>Content</GlowCard>);
    const card = container.firstChild as HTMLElement;
    expect(card.className).not.toContain('cursor-pointer');
  });

  it('renders with default glow color (blue)', () => {
    const { container } = render(<GlowCard>Content</GlowCard>);
    // The glow shadow element should contain blue glow class
    const glowEl = container.querySelector('.shadow-glow-blue');
    expect(glowEl).toBeInTheDocument();
  });

  it('renders with purple glow color', () => {
    const { container } = render(
      <GlowCard glowColor="purple">Content</GlowCard>
    );
    const glowEl = container.querySelector('.shadow-glow-purple');
    expect(glowEl).toBeInTheDocument();
  });

  it('renders with cyan glow color', () => {
    const { container } = render(
      <GlowCard glowColor="cyan">Content</GlowCard>
    );
    const glowEl = container.querySelector('.shadow-glow-cyan');
    expect(glowEl).toBeInTheDocument();
  });

  it('renders with green glow color', () => {
    const { container } = render(
      <GlowCard glowColor="green">Content</GlowCard>
    );
    const glowEl = container.querySelector('.shadow-glow-green');
    expect(glowEl).toBeInTheDocument();
  });

  it('renders with red glow color', () => {
    const { container } = render(
      <GlowCard glowColor="red">Content</GlowCard>
    );
    const glowEl = container.querySelector('.shadow-glow-red');
    expect(glowEl).toBeInTheDocument();
  });

  it('applies glassmorphism styles (backdrop blur and bg opacity)', () => {
    const { container } = render(<GlowCard>Content</GlowCard>);
    const card = container.firstChild as HTMLElement;
    // Check backdrop blur and bg-white/[0.05] are present
    expect(card.className).toContain('backdrop-blur-');
    expect(card.className).toContain('bg-white/');
  });

  it('renders gradient background layer', () => {
    const { container } = render(<GlowCard>Content</GlowCard>);
    const gradientEl = container.querySelector('.bg-gradient-card');
    expect(gradientEl).toBeInTheDocument();
  });

  it('applies perspective style when tilt is enabled', () => {
    const { container } = render(<GlowCard tilt>Content</GlowCard>);
    const card = container.firstChild as HTMLElement;
    expect(card.style.perspective).toBe('1000px');
  });

  it('does not apply perspective style when tilt is disabled', () => {
    const { container } = render(<GlowCard tilt={false}>Content</GlowCard>);
    const card = container.firstChild as HTMLElement;
    expect(card.style.perspective).toBe('');
  });
});
