/**
 * Shared Apple-grade editorial easing curves and silky damped spring physics.
 */
export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;
export const APPLE_SETTLE = [0.16, 1, 0.3, 1] as const;
export const APPLE_SILK = [0.16, 1, 0.3, 1] as const;
export const APPLE_DECEL = [0.19, 1, 0.22, 1] as const;
export const APPLE_GLIDE = [0.14, 1, 0.22, 1] as const;
export const APPLE_DRIFT = [0.12, 1, 0.2, 1] as const;
export const APPLE_SLOW_GLIDE = [0.1, 1, 0.2, 1] as const;
export const APPLE_ULTRA_SLOW = [0.08, 1, 0.2, 1] as const;
export const APPLE_MICRO = [0.25, 0.1, 0.25, 1] as const;

export const SCROLL_SPRING = {
  stiffness: 46,
  damping: 28,
  mass: 1.15,
} as const;

export const HERO_SCROLL_SPRING = {
  stiffness: 46,
  damping: 32,
  mass: 1.3,
} as const;
