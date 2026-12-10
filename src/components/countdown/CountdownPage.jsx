// Temporary full-site countdown, shown while COUNTDOWN_MODE is on
// (see src/config/season.js). Ported from the Claude Design export kept in
// /countdown — design changes made there need to be copied into this file.
import { useEffect, useState } from 'react';
import { COUNTDOWN_TARGET } from '@/config/season';
import PosterScreen, { POSTER } from './PosterScreen';

// Local dev only: ?end shows the finished screen without waiting.
const PREVIEW_END = import.meta.env.DEV && new URLSearchParams(window.location.search).has('end');

const RED = '#D2142A';
const TARGET = Date.parse(COUNTDOWN_TARGET);
const GAP = 'clamp(10px,1.6cqw,22px)';

const CSS = `
html,body{background:#060404;}
@keyframes gslFlipTop{from{transform:rotateX(0deg);filter:brightness(1)}to{transform:rotateX(-90deg);filter:brightness(.55)}}
@keyframes gslFlipBot{from{transform:rotateX(90deg);filter:brightness(1.4)}to{transform:rotateX(0deg);filter:brightness(1)}}
@keyframes gslPulse{0%{opacity:1}100%{opacity:0}}
@keyframes gslBeat{0%{opacity:.9}100%{opacity:0}}
@keyframes gslDrift{0%{transform:translate3d(-6%,0,0) scale(1)}100%{transform:translate3d(6%,-3%,0) scale(1.08)}}
@keyframes gslSweep{0%{transform:translateX(-120%) skewX(-20deg)}60%,100%{transform:translateX(320%) skewX(-20deg)}}
@media (prefers-reduced-motion: reduce){.gsl-countdown *{animation:none !important;transition:none !important;}}
`;

// Optical centring: "1" has less ink than the other digits.
const ink = (c) => (c === '1' ? 0.31 : 0.49);

function Digits({ s }) {
  const shift = s.length === 2 ? (ink(s[1]) - ink(s[0])) / 4 : 0;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '0.015em', transform: `translateX(${(-shift).toFixed(3)}em)` }}>
      {s.split('').map((c, i) => (
        <span key={i} style={{ display: 'inline-block', width: '0.52em', textAlign: 'center' }}>{c}</span>
      ))}
    </div>
  );
}

function Half({ s, half, extra }) {
  const edge = half === 'top' ? 'top' : 'bottom';
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, height: '50%', overflow: 'hidden', background: half === 'top' ? '#1A1214' : '#120C0D', [edge]: 0, ...extra }}>
      <div style={{ position: 'absolute', left: 0, right: 0, height: '200%', [edge]: 0 }}><Digits s={s} /></div>
    </div>
  );
}

const overlay = { position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' };

function FlipNum({ value, pulse, urgent }) {
  const [st, setSt] = useState({ cur: value, prev: value, k: 0 });
  if (value !== st.cur) setSt({ cur: value, prev: st.cur, k: st.k + 1 });
  const flipping = st.k > 0;
  const flap = { zIndex: 3, backfaceVisibility: 'hidden' };

  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, perspective: '900px', fontFamily: "'Anton', sans-serif", fontWeight: 400, fontSize: '72cqw', lineHeight: 1, color: urgent ? '#F2333F' : '#FFFFFF', fontVariantNumeric: 'tabular-nums lining-nums', transition: 'color 400ms', userSelect: 'none' }}>
      <Half s={st.cur} half="top" />
      <Half s={flipping ? st.prev : st.cur} half="bottom" />
      {flipping && (
        <>
          <Half key={`ft${st.k}`} s={st.prev} half="top" extra={{ ...flap, transformOrigin: '50% 100%', transform: 'rotateX(-90deg)', animation: 'gslFlipTop 240ms cubic-bezier(.55,0,.85,.35) both' }} />
          <Half key={`fb${st.k}`} s={st.cur} half="bottom" extra={{ ...flap, transformOrigin: '50% 0%', transform: 'rotateX(0deg)', animation: 'gslFlipBot 260ms 240ms cubic-bezier(.15,.7,.3,1) both' }} />
        </>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(50% - 1px)', height: 2, background: 'rgba(0,0,0,0.9)', zIndex: 4 }} />
      {pulse && flipping && (
        <div key={`p${st.k}`} style={{ ...overlay, opacity: 0, boxShadow: `inset 0 0 0 1px ${RED}, inset 0 0 ${urgent ? 60 : 34}px rgba(210,20,42,${urgent ? 0.6 : 0.35})`, background: `radial-gradient(ellipse at 50% 50%, rgba(210,20,42,${urgent ? 0.22 : 0.1}), transparent 70%)`, animation: `gslPulse ${urgent ? 700 : 900}ms ease-out both` }} />
      )}
      {urgent && <div style={{ ...overlay, boxShadow: `inset 0 0 0 2px ${RED}, inset 0 0 40px rgba(210,20,42,0.35)` }} />}
    </div>
  );
}

const cardBorder = { position: 'absolute', inset: 0, border: '1px solid rgba(242,51,63,0.8)', pointerEvents: 'none', zIndex: 6 };

// Desktop card: label sits as a tag on the card.
function GridCard({ label, children }) {
  return (
    <div style={{ flex: '1 1 0', minWidth: 0, position: 'relative', containerType: 'inline-size', aspectRatio: '0.78', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.7)' }}>
      {children}
      <div style={cardBorder} />
      <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 7, background: RED, color: '#FFFFFF', fontWeight: 700, fontSize: 'clamp(10px,7cqw,15px)', letterSpacing: '0.22em', padding: '0.35em 0.7em 0.3em' }}>{label}</div>
    </div>
  );
}

// Phone card: four in one row, label underneath.
function RowCard({ label, children }) {
  return (
    <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ position: 'relative', containerType: 'inline-size', aspectRatio: '0.64', overflow: 'hidden', boxShadow: '0 18px 40px rgba(0,0,0,0.7)' }}>
        {children}
        <div style={cardBorder} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: RED, zIndex: 7 }} />
      </div>
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: 'clamp(11px,1.1cqw,15px)', letterSpacing: '0.16em', textIndent: '0.16em', color: '#FFFFFF' }}>{label}</div>
    </div>
  );
}

function Logo({ style }) {
  return (
    <div style={{ position: 'relative', aspectRatio: '3.6', flex: 'none', ...style }}>
      <img src="/images/countdown/gsl-mark.png" alt="GTA Super League" style={{ position: 'absolute', left: '50%', top: '50%', display: 'block', width: '67%', maxWidth: 'none', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
    </div>
  );
}

function Headline() {
  return (
    <h1 style={{ margin: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0.35em', fontFamily: "'Anton', sans-serif", fontWeight: 400, fontSize: 'clamp(24px,3.6cqw,56px)', lineHeight: 1, letterSpacing: '0.02em', textTransform: 'uppercase', textAlign: 'center' }}>
      <span style={{ color: '#FFFFFF' }}>MAJOR ANNOUNCEMENT</span>
      <span style={{ background: RED, color: '#FFFFFF', padding: '0.08em 0.3em 0.04em' }}>COMING SOON</span>
    </h1>
  );
}

const slash = (side, offset, width, opacity) => (
  <div style={{ position: 'absolute', top: '-20%', [side]: offset, width, height: '140%', background: RED, transform: 'skewX(-18deg)', opacity }} />
);

function Backdrop({ urgent, total }) {
  const floorMask = 'linear-gradient(to top, #000 5%, transparent 80%)';
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'inline-size' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 55%, #3a0508 0%, #160203 45%, #060404 80%)' }} />
      <div style={{ position: 'absolute', left: '-30%', right: '-30%', bottom: '-20%', height: '75%', transform: 'perspective(800px) rotateX(60deg)', transformOrigin: '50% 100%', background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 5%, transparent 5% 10%)', WebkitMaskImage: floorMask, maskImage: floorMask }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 2, background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: '22%', aspectRatio: '1', transform: 'translate(-50%,-50%)', border: '2px solid rgba(255,255,255,0.1)', borderRadius: '50%' }} />
      </div>
      {slash('left', '-6cqw', '9cqw', 0.9)}
      {slash('left', '5cqw', '1.6cqw', 0.55)}
      {slash('right', '-6cqw', '9cqw', 0.9)}
      {slash('right', '5cqw', '1.6cqw', 0.55)}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '30%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)', animation: 'gslSweep 6s cubic-bezier(.6,0,.3,1) infinite' }} />
      <div style={{ position: 'absolute', left: '-20%', top: '10%', width: '80%', height: '80%', background: 'radial-gradient(ellipse at center, rgba(255,220,220,0.06), transparent 65%)', filter: 'blur(20px)', animation: 'gslDrift 30s ease-in-out infinite alternate' }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: urgent ? 1 : 0, transition: 'opacity 800ms', background: 'radial-gradient(ellipse 80% 70% at 50% 60%, rgba(210,20,42,0.28), rgba(210,20,42,0.08) 50%, transparent 75%)' }}>
        {urgent && total > 0 && <div key={`b${total}`} style={{ position: 'absolute', inset: 0, opacity: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 60%, rgba(210,20,42,0.3), transparent 70%)', animation: 'gslBeat 900ms ease-out both' }} />}
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 1px, transparent 1px 3px)', pointerEvents: 'none' }} />
    </div>
  );
}

const isPhone = () => window.innerWidth < 640;

export default function CountdownPage() {
  const [now, setNow] = useState(Date.now);
  const [row, setRow] = useState(isPhone);

  useEffect(() => {
    new Image().src = POSTER;
    const onResize = () => setRow(isPhone());
    window.addEventListener('resize', onResize);
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const total = PREVIEW_END ? 0 : Math.max(0, Math.ceil((TARGET - now) / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  const units = [
    ['DAYS', pad(Math.floor(total / 86400))],
    ['HOURS', pad(Math.floor((total % 86400) / 3600))],
    ['MINUTES', pad(Math.floor((total % 3600) / 60))],
    ['SECONDS', pad(total % 60)],
  ];
  const urgent = total <= 10;
  const Card = row ? RowCard : GridCard;
  const cards = units.map(([label, value]) => (
    <Card key={label} label={label}>
      <FlipNum value={value} pulse={label === 'SECONDS'} urgent={urgent} />
    </Card>
  ));
  const pair = { flex: '1 1 300px', display: 'flex', gap: GAP };

  return (
    <main className="gsl-countdown" style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#060404', color: '#FFFFFF', fontFamily: "'Barlow Condensed', sans-serif" }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&display=swap" />
      <style>{CSS}</style>
      <Backdrop urgent={urgent} total={total} />
      {/* Scrolls only when the screen is too short, e.g. a phone held sideways. */}
      <div style={{ position: 'absolute', inset: 0, overflowY: 'auto', containerType: 'inline-size' }}>
        <div style={{ boxSizing: 'border-box', minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'safe center', gap: 'clamp(16px,2.6cqw,36px)', padding: 'clamp(28px,4cqw,56px) clamp(14px,calc(11cqw - 28px),150px)' }}>
          {row ? (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(36px,10cqw,56px)', marginBottom: 'clamp(8px,4cqw,24px)' }}>
              <Logo style={{ width: 'clamp(120px,34cqw,180px)', marginBottom: 'clamp(28px,10cqw,48px)' }} />
              <Headline />
              <div style={{ width: '100%', maxWidth: 1180, display: 'flex', gap: 'clamp(6px,1.6cqw,22px)' }}>{cards}</div>
            </div>
          ) : (
            <>
              <Logo style={{ width: 'clamp(110px,11cqw,170px)', marginBottom: 'clamp(16px,2.4cqw,36px)' }} />
              <Headline />
              <div style={{ width: '100%', maxWidth: 1180, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: GAP }}>
                <div style={pair}>{cards.slice(0, 2)}</div>
                <div style={pair}>{cards.slice(2)}</div>
              </div>
            </>
          )}
          <p role="timer" aria-label={`${Number(units[0][1])} days, ${Number(units[1][1])} hours and ${Number(units[2][1])} minutes remaining. A new era begins December 10.`} style={{ margin: 0, fontWeight: 700, fontSize: 'clamp(18px,2.2cqw,34px)', letterSpacing: '0.04em', textTransform: 'uppercase', textAlign: 'center' }}>A new era begins December 10.</p>
        </div>
      </div>
      {total === 0 && <PosterScreen />}
    </main>
  );
}
