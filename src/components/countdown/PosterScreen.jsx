// Shown once the countdown reaches zero: a floating poster card that drifts on
// its own, and tilts away from the cursor on whichever side it touches.
import { useState } from 'react';

export const POSTER = '/images/countdown/endcountdownscreen.jpg';

const CSS = `
@keyframes gslFloat{0%{transform:translate3d(0,-7px,0) rotateX(1.6deg) rotateY(-2.4deg) rotateZ(-.4deg)}50%{transform:translate3d(0,7px,0) rotateX(-1.4deg) rotateY(.6deg) rotateZ(.3deg)}100%{transform:translate3d(0,-5px,0) rotateX(.4deg) rotateY(2.6deg) rotateZ(-.2deg)}}
@keyframes gslReveal{from{opacity:0}to{opacity:1}}
`;

// -1..1 across the card, never weaker than half strength so a touch always shows.
const axis = (v) => {
  const n = Math.max(-1, Math.min(1, v * 2 - 1));
  return (n < 0 ? -1 : 1) * (0.5 + 0.5 * Math.abs(n));
};

export default function PosterScreen() {
  const [push, setPush] = useState(null);

  const onPointer = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPush({ x: axis((e.clientX - r.left) / r.width), y: axis((e.clientY - r.top) / r.height) });
  };
  const release = () => setPush(null);

  const tilt = push
    ? `translate3d(${-push.x * 22}px, ${-push.y * 12}px, 0) rotateX(${-push.y * 14}deg) rotateY(${push.x * 24}deg) rotateZ(${push.x * 3}deg)`
    : 'translate3d(0,0,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 20, containerType: 'size', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 50%, #34372a 0%, #1b1d14 55%, #0b0c08 100%)', animation: 'gslReveal 900ms ease-out both' }}>
      <style>{CSS}</style>
      {/* The outer box never moves, so the hover area stays steady while the card tilts. */}
      <div
        onPointerEnter={onPointer}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={release}
        onPointerCancel={release}
        style={{ width: 'min(86cqw, 66cqh)', aspectRatio: '1179 / 1572', perspective: 1100 }}
      >
        <div style={{ width: '100%', height: '100%', transformStyle: 'preserve-3d', animation: 'gslFloat 7s ease-in-out infinite alternate' }}>
          <img
            src={POSTER}
            alt="For the Culture. From 6 different universities. January 22, 2027, BMO Centre London."
            draggable={false}
            style={{ display: 'block', width: '100%', height: '100%', borderRadius: 10, userSelect: 'none', transform: tilt, boxShadow: push ? `${push.x * 40}px ${30 + push.y * 20}px 70px rgba(0,0,0,0.65)` : '0 30px 70px rgba(0,0,0,0.6)', transition: push ? 'transform 380ms cubic-bezier(.2,1.7,.4,1), box-shadow 380ms ease-out' : 'transform 1100ms cubic-bezier(.3,1.35,.5,1), box-shadow 900ms ease-out' }}
          />
        </div>
      </div>
    </div>
  );
}
