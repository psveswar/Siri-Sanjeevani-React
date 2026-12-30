import { useRef } from 'react';

export default function TiltCard({
  children,
  className = '',
  maxTilt = 7.5,
  scale = 1.02,
  glare = true,
  perspective = 950,
  lift = 6,
  style = {},
  ...rest
}) {
  const ref = useRef(null);
  const rafRef = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(${perspective}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-${lift}px) scale3d(${scale}, ${scale}, 1)`;
      el.classList.add('is-tilting');
      if (glare) {
        el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      }
    });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.transform = '';
    el.classList.remove('is-tilting');
    if (glare) {
      el.style.setProperty('--glare-x', '50%');
      el.style.setProperty('--glare-y', '50%');
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`tilt-3d ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
