import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Hook for fade-in animation on mount
 */
export const useFadeIn = (duration = 0.8, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for slide-down animation (Top to Bottom)
 */
export const useSlideDown = (duration = 0.8, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: -50 },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for stagger animation of children
 */
export const useStaggerFadeIn = (stagger = 0.1, duration = 0.6) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      const children = ref.current.children;
      gsap.fromTo(
        children,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: 'power2.out',
        }
      );
    }
  }, [stagger, duration]);

  return ref;
};

/**
 * Hook for scroll-triggered animations
 */
export const useScrollReveal = (options = {}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
            ...options,
          },
        }
      );
    }

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [options]);

  return ref;
};

/**
 * Hook for scale-in animation
 */
export const useScaleIn = (duration = 0.6, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { scale: 0.8, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration,
          delay,
          ease: 'back.out(1.7)',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for slide-in from left
 */
export const useSlideInLeft = (duration = 0.8, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for slide-in from right
 */
export const useSlideInRight = (duration = 0.8, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration,
          delay,
          ease: 'power3.out',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for hover scale effect
 */
export const useHoverScale = (scale = 1.05) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseEnter = () => {
      gsap.to(element, {
        scale,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(element, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [scale]);

  return ref;
};

/**
 * Hook for magnetic button effect
 */
export const useMagneticEffect = (strength = 0.3) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Disable magnetic effect on touch devices to save resources
    if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(element, {
        x: x * strength,
        y: y * strength,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
      });
    };

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [strength]);

  return ref;
};

/**
 * Hook for parallax effect
 */
export const useParallax = (speed = 0.5) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.to(ref.current, {
        y: () => window.innerHeight * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [speed]);

  return ref;
};

/**
 * Hook for text reveal animation
 */
export const useTextReveal = (duration = 0.8, delay = 0) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      const text = ref.current;
      const chars = text.textContent?.split('') || [];
      text.innerHTML = chars
        .map((char) => `<span style="display:inline-block">${char === ' ' ? '&nbsp;' : char}</span>`)
        .join('');

      gsap.fromTo(
        text.children,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: duration / chars.length,
          stagger: 0.03,
          delay,
          ease: 'power2.out',
        }
      );
    }
  }, [duration, delay]);

  return ref;
};

/**
 * Hook for counter animation
 */
export const useCountUp = (end: number, duration = 2, delay = 0) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) {
      const obj = { value: 0 };
      gsap.to(obj, {
        value: end,
        duration,
        delay,
        ease: 'power1.out',
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = Math.round(obj.value).toString();
          }
        },
      });
    }
  }, [end, duration, delay]);

  return ref;
};

/**
 * Hook for generic GSAP animation
 */
export const useGenericGsap = (callback: (element: HTMLElement) => void) => {
  const ref = useRef<any>(null);

  useEffect(() => {
    if (ref.current) {
      callback(ref.current);
    }
  }, []);

  return ref;
};
