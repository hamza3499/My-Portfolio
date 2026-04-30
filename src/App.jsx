import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactLenis from 'lenis/react';
import {
  motion, AnimatePresence, useScroll, useTransform,
  useVelocity, useAnimationFrame, useSpring, useMotionValue,
  useAnimation, useInView, motionValue, animate
} from 'framer-motion';
import {
  Github, Linkedin, Instagram, ArrowDown, ExternalLink,
  Globe, Smartphone, BrainCircuit, ShoppingCart, Building2,
  Palette, Copy, Check, Zap, Code2, Rocket
} from 'lucide-react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointMaterial, Points, Float, MeshDistortMaterial, Sphere } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm';
import * as THREE from 'three';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) { return twMerge(clsx(inputs)); }
const wrapFn = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/* ═══════════════════════════════════════════════════
   GLOBAL STYLES (injected once)
═══════════════════════════════════════════════════ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Bebas+Neue&family=JetBrains+Mono:wght@300;400;700&display=swap');

    :root {
      --cyan:   #00f5ff;
      --purple: #bf00ff;
      --pink:   #ff006e;
      --bg:     #050508;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    html { scroll-behavior: smooth; }

    body {
      background: var(--bg);
      color: #fff;
      font-family: 'Space Grotesk', sans-serif;
      cursor: none;
      overflow-x: hidden;
    }

    /* ── Scrollbar ── */
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: #000; }
    ::-webkit-scrollbar-thumb { background: var(--cyan); border-radius: 10px; box-shadow: 0 0 8px var(--cyan); }

    /* ── Selection ── */
    ::selection { background: var(--cyan); color: #000; }

    /* ── Utility glows ── */
    .glow-cyan   { text-shadow: 0 0 20px var(--cyan),  0 0 40px var(--cyan);  }
    .glow-purple { text-shadow: 0 0 20px var(--purple), 0 0 40px var(--purple); }
    .glow-pink   { text-shadow: 0 0 20px var(--pink),  0 0 40px var(--pink);  }

    .box-glow-cyan   { box-shadow: 0 0 20px rgba(0,245,255,.5),  0 0 60px rgba(0,245,255,.2);  }
    .box-glow-purple { box-shadow: 0 0 20px rgba(191,0,255,.5),  0 0 60px rgba(191,0,255,.2);  }
    .box-glow-pink   { box-shadow: 0 0 20px rgba(255,0,110,.5),  0 0 60px rgba(255,0,110,.2);  }

    /* ── Glass ── */
    .glass {
      background: rgba(255,255,255,.03);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,.05);
      will-change: backdrop-filter;
    }

    /* ── Display font ── */
    .font-display { font-family: 'Bebas Neue', sans-serif; letter-spacing: .04em; }
    .font-mono    { font-family: 'JetBrains Mono', monospace; }

    /* ── 3D card util ── */
    .preserve-3d  { transform-style: preserve-3d; }
    .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
    .perspective-1000 { perspective: 1000px; }
    .rotate-y-180 { transform: rotateY(180deg); }

    /* ── Stroke text ── */
    .stroke-text {
      -webkit-text-stroke: 1.5px currentColor;
      color: transparent;
    }

    /* ── Animated gradient border ── */
    @keyframes border-spin {
      from { --angle: 0deg; }
      to   { --angle: 360deg; }
    }
    @property --angle {
      syntax: '<angle>';
      initial-value: 0deg;
      inherits: false;
    }
    .animated-border {
      background: conic-gradient(from var(--angle), var(--cyan), var(--purple), var(--pink), var(--cyan));
      animation: border-spin 4s linear infinite;
      padding: 2px;
      border-radius: 50%;
    }

    /* ── Matrix rain ── */
    @keyframes matrixFall {
      0%   { transform: translateY(-100%); opacity: 0; }
      5%   { opacity: .7; }
      95%  { opacity: .7; }
      100% { transform: translateY(120vh); opacity: 0; }
    }

    /* ── Scanline ── */
    @keyframes scanline {
      from { background-position: 0 0; }
      to   { background-position: 0 100vh; }
    }
    .scanlines {
      background: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent 2px,
        rgba(0,245,255,.015) 2px,
        rgba(0,245,255,.015) 4px
      );
      animation: scanline 8s linear infinite;
      pointer-events: none;
    }

    /* ── Noise ── */
    .noise {
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
      opacity: .04;
      mix-blend-mode: overlay;
    }

    /* ── Hologram flicker ── */
    @keyframes hologram {
      0%,100% { opacity: 1; clip-path: inset(0 0 0 0); }
      92%      { clip-path: inset(0 0 0 0); }
      93%      { clip-path: inset(30% 0 50% 0); transform: skew(2deg); }
      94%      { clip-path: inset(60% 0 10% 0); transform: skew(-2deg); }
      95%      { clip-path: inset(0 0 0 0); transform: skew(0); }
    }
    .hologram { animation: hologram 6s linear infinite; }

    /* ── Glitch text ── */
    @keyframes glitch1 {
      0%,100% { clip-path: inset(0 0 95% 0); transform: translate(-2px,0); }
      50%      { clip-path: inset(30% 0 50% 0); transform: translate(2px,0); }
    }
    @keyframes glitch2 {
      0%,100% { clip-path: inset(50% 0 20% 0); transform: translate(2px,0); }
      50%      { clip-path: inset(80% 0 5% 0);  transform: translate(-2px,0); }
    }
    .glitch-wrap { position: relative; }
    .glitch-wrap::before,
    .glitch-wrap::after {
      content: attr(data-text);
      position: absolute; inset: 0;
      font: inherit; letter-spacing: inherit;
    }
    .glitch-wrap::before {
      color: var(--cyan);
      animation: glitch1 3s steps(1) infinite;
    }
    .glitch-wrap::after {
      color: var(--pink);
      animation: glitch2 3s steps(1) infinite .5s;
    }

    /* ── Float ── */
    @keyframes floatY {
      0%,100% { transform: translateY(0); }
      50%      { transform: translateY(-18px); }
    }
    .float { animation: floatY 4s ease-in-out infinite; }

    /* ── Pulse ring ── */
    @keyframes pulseRing {
      0%   { transform: scale(.8); opacity: .8; }
      100% { transform: scale(2.5); opacity: 0; }
    }

    /* ── Progress bar shimmer ── */
    @keyframes shimmer {
      from { background-position: -200% center; }
      to   { background-position: 200% center; }
    }

    /* ── Service card hover ── */
    .service-card:hover .front { transform: rotateY(-180deg); }
    .service-card:hover .back  { transform: rotateY(0deg); }
    .front, .back {
      transition: transform .7s cubic-bezier(.4,0,.2,1);
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }
    .back { transform: rotateY(180deg); }

    /* ── Magnetic button ── */
    .mag-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 1rem 2.5rem;
      border-radius: 9999px;
      font-family: 'Bebas Neue', sans-serif;
      letter-spacing: .12em;
      font-size: 1.1rem;
      cursor: none;
      overflow: hidden;
      transition: color .3s;
      z-index: 0;
    }
    .mag-btn-primary {
      border: 2px solid var(--cyan);
      color: var(--cyan);
    }
    .mag-btn-primary .mag-fill {
      position: absolute; inset: 0;
      background: var(--cyan);
      transform: translateY(101%);
      transition: transform .4s cubic-bezier(.16,1,.3,1);
      z-index: -1;
    }
    .mag-btn-primary:hover .mag-fill { transform: translateY(0); }
    .mag-btn-primary:hover { color: #000; }

    .mag-btn-ghost {
      border: 1px solid rgba(255,255,255,.2);
      color: rgba(255,255,255,.8);
      background: rgba(255,255,255,.04);
    }
    .mag-btn-ghost:hover { background: rgba(255,255,255,.1); color: #fff; }

    /* ── Input labels ── */
    .field-wrap { position: relative; }
    .field-wrap input,
    .field-wrap textarea,
    .field-wrap select {
      width: 100%;
      background: transparent;
      border: none;
      border-bottom: 1px solid rgba(255,255,255,.2);
      padding: 1rem 0 .6rem;
      color: #fff;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1rem;
      outline: none;
      cursor: none;
    }
    .field-wrap select option { background: #0a0a12; }
    .field-wrap label {
      position: absolute;
      left: 0; top: 1rem;
      color: rgba(255,255,255,.4);
      font-size: .95rem;
      transition: all .3s;
      pointer-events: none;
    }
    .field-wrap input:focus ~ label,
    .field-wrap input:not(:placeholder-shown) ~ label,
    .field-wrap textarea:focus ~ label,
    .field-wrap textarea:not(:placeholder-shown) ~ label {
      top: -.2rem; font-size: .7rem; color: var(--cyan);
    }
    .field-line {
      position: absolute;
      bottom: 0; left: 0;
      height: 2px;
      width: 0;
      transition: width .5s cubic-bezier(.16,1,.3,1);
      border-radius: 2px;
    }
    .field-wrap:focus-within .field-line { width: 100%; }

    /* ── Marquee ── */
    @keyframes marqueeLeft  { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @keyframes marqueeRight { from { transform: translateX(-50%); } to { transform: translateX(0); } }
    .marquee-left  { animation: marqueeLeft  20s linear infinite; }
    .marquee-right { animation: marqueeRight 20s linear infinite; }

    /* ── Section title reveal ── */
    .title-reveal { overflow: hidden; }
    .title-reveal span { display: inline-block; }

    /* ── Stats counter ── */
    @keyframes countUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  `}</style>
);

/* ═══════════════════════════════════════════════════
   CUSTOM CURSOR
═══════════════════════════════════════════════════ */
const CustomCursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);
  const trail = useRef([]);
  const pos = useRef({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    const move = e => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (dot.current) {
        dot.current.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 4}px)`;
      }
    };
    const over = e => {
      const t = e.target;
      setHovering(!!(t.closest('a') || t.closest('button') || t.closest('[data-hover]') || t.tagName === 'A' || t.tagName === 'BUTTON'));
    };
    const down = () => setClicking(true);
    const up = () => setClicking(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, []);

  return (
    <>
      {/* Dot */}
      <div
        ref={dot}
        style={{
          position: 'fixed', top: 0, left: 0, zIndex: 9999,
          width: 8, height: 8,
          background: '#fff',
          borderRadius: '50%',
          pointerEvents: 'none',
          willChange: 'transform',
        }}
      />
      {/* Ring */}
      <motion.div
        style={{
          position: 'fixed', top: 0, left: 0, zIndex: 9998,
          pointerEvents: 'none',
        }}
        animate={{
          x: pos.current.x - (hovering ? 28 : clicking ? 8 : 16),
          y: pos.current.y - (hovering ? 28 : clicking ? 8 : 16),
          width: hovering ? 56 : clicking ? 16 : 32,
          height: hovering ? 56 : clicking ? 16 : 32,
          borderColor: hovering ? '#ff006e' : clicking ? '#bf00ff' : '#00f5ff',
          boxShadow: hovering
            ? '0 0 20px rgba(255,0,110,.6)'
            : clicking
              ? '0 0 15px rgba(191,0,255,.8)'
              : '0 0 12px rgba(0,245,255,.5)',
          mixBlendMode: 'screen',
        }}
        transition={{ type: 'spring', mass: .1, stiffness: 600, damping: 40 }}
        className="rounded-full border-2"
      />
    </>
  );
};

/* ═══════════════════════════════════════════════════
   3D HERO PARTICLES (Three.js)
═══════════════════════════════════════════════════ */
function HeroParticles() {
  const ref = useRef();
  const ref2 = useRef();
  const sphere = random.inSphere(new Float32Array(1200), { radius: 1.8 });
  const sphere2 = random.inSphere(new Float32Array(400), { radius: 2.8 });

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.x = t * 0.04;
      ref.current.rotation.y = t * 0.06;
    }
    if (ref2.current) {
      ref2.current.rotation.x = -t * 0.02;
      ref2.current.rotation.y = -t * 0.03;
    }
  });

  return (
    <>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial transparent color="#00f5ff" size={0.004} sizeAttenuation depthWrite={false} opacity={0.7} />
      </Points>
      <Points ref={ref2} positions={sphere2} stride={3} frustumCulled={false}>
        <PointMaterial transparent color="#bf00ff" size={0.003} sizeAttenuation depthWrite={false} opacity={0.4} />
      </Points>
    </>
  );
}

function FloatingOrb() {
  const meshRef = useRef();
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * 0.3;
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Sphere ref={meshRef} args={[0.4, 32, 32]} position={[1.2, 0, 0]}>
        <MeshDistortMaterial
          color="#00f5ff"
          attach="material"
          distort={0.5}
          speed={2}
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.15}
          wireframe
        />
      </Sphere>
    </Float>
  );
}

const AmbientBackground = () => (
  <div className="fixed inset-0 z-0 pointer-events-none">
    <div style={{ opacity: .5, width: '100%', height: '100%' }}>
      <Canvas camera={{ position: [0, 0, 1] }}>
        <HeroParticles />
        <FloatingOrb />
      </Canvas>
    </div>
    <div className="absolute inset-0" style={{
      background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,245,255,.06) 0%, transparent 70%)',
    }} />
    <div className="absolute inset-0" style={{
      background: 'radial-gradient(ellipse 60% 40% at 80% 80%, rgba(191,0,255,.05) 0%, transparent 60%)',
    }} />
    <div className="absolute inset-0 scanlines" />
    <div className="absolute inset-0 noise" />
  </div>
);

/* ═══════════════════════════════════════════════════
   LOADING SCREEN
═══════════════════════════════════════════════════ */
const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState(0); // 0=typing, 1=logo, 2=done
  const fullText = 'INITIALIZING SYSTEM... LOADING PORTFOLIO';

  useEffect(() => {
    let idx = 0;
    const typing = setInterval(() => {
      if (idx <= fullText.length) {
        setText(fullText.slice(0, idx++));
      } else clearInterval(typing);
    }, 45);

    const start = Date.now();
    const dur = 3000;
    const prog = setInterval(() => {
      const p = Math.min(Math.floor(((Date.now() - start) / dur) * 100), 100);
      setProgress(p);
      if (p === 100) {
        clearInterval(prog);
        setPhase(1);
        setTimeout(() => { setPhase(2); setTimeout(onComplete, 800); }, 1000);
      }
    }, 30);

    return () => { clearInterval(typing); clearInterval(prog); };
  }, [onComplete]);

  const cols = Array.from({ length: 30 }, (_, i) => (
    <div key={i} className="absolute top-0 font-mono text-[10px] leading-4"
      style={{
        left: `${(i / 30) * 100}%`,
        color: 'rgba(0,245,255,.25)',
        animation: `matrixFall ${(Math.random() * 3 + 1).toFixed(1)}s linear infinite`,
        animationDelay: `${(Math.random() * 3).toFixed(1)}s`,
      }}>
      {Array.from({ length: 25 }, (_, j) => (
        <div key={j}>{Math.random() > .5 ? '1' : '0'}</div>
      ))}
    </div>
  ));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(30px)', transition: { duration: 1, ease: 'easeInOut' } }}
      className="fixed inset-0 z-[300] bg-black flex flex-col items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden">{cols}</div>
      <div className="absolute inset-0 scanlines" />

      <div className="relative z-10 flex flex-col items-center w-full max-w-sm px-6 gap-6">
        {/* Terminal text */}
        <div className="w-full glass rounded-xl p-4 min-h-[56px]">
          <p className="font-mono text-xs tracking-widest" style={{ color: 'var(--cyan)' }}>
            {'>'} {text}
            <span className="inline-block w-2 h-3 ml-1 align-middle animate-pulse" style={{ background: 'var(--cyan)' }} />
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-full">
          <div className="flex justify-between font-mono text-xs mb-2" style={{ color: 'rgba(255,255,255,.4)' }}>
            <span>LOADING</span><span>{progress}%</span>
          </div>
          <div className="w-full h-[2px] rounded-full" style={{ background: 'rgba(255,255,255,.08)' }}>
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              style={{
                background: 'linear-gradient(90deg, var(--cyan), var(--purple))',
                boxShadow: '0 0 12px var(--cyan)',
              }}
            />
          </div>
        </div>

        {/* Logo reveal */}
        <AnimatePresence>
          {phase >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: .8, filter: 'blur(20px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              className="font-display text-7xl glow-cyan text-white mt-4"
            >
              MHG
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════════
   MAGNETIC BUTTON
═══════════════════════════════════════════════════ */
const MagBtn = ({ children, variant = 'primary', href, onClick, className }) => {
  const ref = useRef();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const move = e => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * .25);
    y.set((e.clientY - (r.top + r.height / 2)) * .25);
  };
  const reset = () => { x.set(0); y.set(0); };
  const Tag = href ? 'a' : 'button';

  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={reset} style={{ x, y, display: 'inline-block' }}>
      <Tag
        href={href}
        onClick={onClick}
        data-hover
        className={cn(`mag-btn mag-btn-${variant}`, className)}
      >
        <span className="mag-fill" />
        <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
      </Tag>
    </motion.div>
  );
};

/* ═══════════════════════════════════════════════════
   TYPEWRITER
═══════════════════════════════════════════════════ */
const Typewriter = ({ texts, speed = 90, pause = 2200 }) => {
  const [display, setDisplay] = useState('');
  const [idx, setIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const cur = texts[idx];
    const timer = setTimeout(() => {
      if (deleting) {
        setDisplay(d => d.slice(0, -1));
        if (display.length <= 1) { setDeleting(false); setIdx(i => (i + 1) % texts.length); }
      } else {
        setDisplay(cur.slice(0, display.length + 1));
        if (display.length === cur.length) setTimeout(() => setDeleting(true), pause);
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timer);
  }, [display, deleting, idx, texts, speed, pause]);

  return (
    <span className="font-mono text-lg md:text-2xl" style={{ color: 'var(--cyan)' }}>
      {display}<span className="animate-pulse" style={{ borderRight: '2px solid var(--cyan)', marginLeft: 1 }}>&nbsp;</span>
    </span>
  );
};

/* ═══════════════════════════════════════════════════
   3D PROFILE IMAGE
═══════════════════════════════════════════════════ */
const PhoneMockup = () => {
  const ref = useRef(null);
  const [rx, setRx] = useState(0);
  const [ry, setRy] = useState(0);

  const onMove = e => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setRx(((e.clientY - cy) / (r.height / 2)) * -10);
    setRy(((e.clientX - cx) / (r.width / 2)) * 10);
  };

  return (
    <div className="relative mx-auto lg:mx-0 w-[280px] h-[580px] md:w-[320px] md:h-[650px] flex-shrink-0" style={{ perspective: 1200 }}>
      <motion.div ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => { setRx(0); setRy(0); }}
        animate={{ rotateX: rx, rotateY: ry }}
        transition={{ type: 'spring', stiffness: 250, damping: 28 }}
        className="relative w-full h-full rounded-[3.5rem] bg-[#050508] border-[10px] border-[#1a1a1a] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.8)] overflow-hidden will-change-transform"
        style={{ zIndex: 10, outline: '2px solid rgba(255,255,255,0.05)', transform: 'translateZ(0)' }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-8 bg-[#1a1a1a] rounded-b-[2rem] z-20 flex items-center justify-center gap-3">
          <div className="w-12 h-1.5 bg-[#0a0a0a] rounded-full" />
          <div className="w-2.5 h-2.5 bg-[#0a0a0a] rounded-full" />
        </div>

        {/* Screen */}
        <div className="w-full h-full relative p-1">
          <img
            src="/hamza-fancy.png"
            alt="Muhammad Hamza Ghaffar"
            className="w-full h-full object-cover rounded-[2.8rem]"
          />
          {/* Subtle reflection overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent pointer-events-none" />
        </div>
      </motion.div>

      {/* Background glow behind phone */}
      <div className="absolute inset-[-60px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--cyan) 0%, transparent 70%)', opacity: 0.25, zIndex: 0 }}
      />
    </div>
  );
};

/* ═══════════════════════════════════════════════════
   HERO SECTION
═══════════════════════════════════════════════════ */
const HeroSection = () => {
  const roles = ['AI-Powered Developer', 'Full Stack Engineer', 'Digital Product Builder', 'I Build The Future'];

  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 md:px-12 lg:px-24 pt-24 pb-16 z-10 overflow-hidden bg-[#050508]">
      {/* Optimized Background Nebula */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none will-change-transform transform-gpu">
        <img
          src="/hamza-fancy.png"
          className="w-full h-full object-cover blur-[60px] scale-125 rotate-6 opacity-40"
          alt=""
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050508]/90 via-transparent to-[#050508]" />
      </div>

      {/* Nav bar elements */}
      <div className="absolute top-8 left-6 md:left-12 font-display text-4xl tracking-tighter text-cyan-400 drop-shadow-[0_0_15px_rgba(0,245,255,0.4)] z-20 select-none">
        MHG
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-8 right-6 md:right-12 glass px-5 py-2.5 rounded-full flex items-center gap-3 text-sm z-20 border border-white/5"
      >
        <div className="relative w-2.5 h-2.5">
          <div className="w-full h-full rounded-full bg-green-500 shadow-[0_0_12px_#22c55e]" />
          <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-60" />
        </div>
        <span className="text-white/90 font-medium tracking-wide">Available for Projects</span>
      </motion.div>

      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
        {/* Left Content */}
        <div className="flex flex-col">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm self-start border border-white/10"
          >
            <span className="text-white/70 tracking-wide">✨ Hi, my name is</span>
          </motion.div>

          <h1 className="font-display flex flex-col leading-[0.85] tracking-tighter mb-10 uppercase select-none" style={{ fontSize: 'clamp(4rem, 9vw, 8rem)' }}>
            <motion.span
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              MUHAMMAD
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
              className="text-cyan-400 drop-shadow-[0_0_35px_rgba(0,245,255,0.6)]"
            >
              HAMZA
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              GHAFFAR
            </motion.span>
          </h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex items-center gap-5 mb-8"
          >
            <span className="text-2xl font-display text-white/90 tracking-tight">Digital Prod |</span>
            <div className="flex items-center gap-1.5 h-10 px-4 glass rounded-2xl border border-white/5">
              {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4, 0.6, 0.3].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [`${h * 100}%`, `${Math.min(1, h * 1.6) * 100}%`, `${h * 100}%`] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                  className="w-1 bg-cyan-400 rounded-full shadow-[0_0_12px_rgba(0,245,255,0.5)]"
                />
              ))}
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mb-12 text-xl font-light leading-relaxed max-w-xl text-white/50"
          >
            I don't just write code. I craft digital experiences that think, breathe, and convert —{' '}
            <span className="text-white font-medium">powered by AI.</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="flex flex-wrap gap-6 mb-14"
          >
            <button
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 rounded-full bg-transparent border-2 border-cyan-400 text-white font-display uppercase tracking-widest text-sm hover:bg-cyan-400/10 transition-all shadow-[0_0_30px_rgba(0,245,255,0.25)] hover:shadow-[0_0_40px_rgba(0,245,255,0.4)]"
            >
              Get In Touch
            </button>
            <button
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 rounded-full bg-white/5 border border-white/10 text-white/80 font-display uppercase tracking-widest text-sm hover:bg-white/10 transition-all"
            >
              View My Work
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="flex gap-8 pl-2"
          >
            {[
              { Icon: Github, href: "https://github.com/MuhammadHamzaGhaffar" },
              { Icon: Linkedin, href: "https://linkedin.com/in/muhammad-hamza-ghaffar" },
              { Icon: Instagram, href: "https://instagram.com/muhammad-hamza-ghaffar" }
            ].map(({ Icon, href }, i) => (
              <a key={i} href={href} target="_blank" rel="noreferrer" className="text-white/30 hover:text-cyan-400 transition-all hover:scale-110">
                <Icon size={28} />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right Side - Premium Phone Mockup */}
        <motion.div
          initial={{ opacity: 0, x: 100, rotateY: -15 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 1.2, delay: 0.5, type: 'spring', damping: 20 }}
          className="hidden lg:flex justify-center"
        >
          <PhoneMockup />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-10"
      >
        <div className="relative w-20 h-20 flex items-center justify-center">
          <motion.svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full"
            style={{ color: 'rgba(255,255,255,.3)' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}>
            <path id="c" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" fill="none" />
            <text fontSize="10" fill="currentColor" fontFamily="JetBrains Mono, monospace" letterSpacing="3">
              <textPath href="#c">SCROLL TO EXPLORE • SCROLL TO EXPLORE • </textPath>
            </text>
          </motion.svg>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
            <ArrowDown size={20} style={{ color: 'var(--cyan)' }} />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   MARQUEE TICKER
═══════════════════════════════════════════════════ */
const MarqueeTicker = () => {
  const row1 = 'AI Developer ✦ Full Stack ✦ Web Apps ✦ Mobile Apps ✦ E-Commerce ✦ React ✦ Node.js ✦ ';
  const row2 = 'Next.js ✦ Firebase ✦ MongoDB ✦ AI Integration ✦ UI/UX Design ✦ Automation ✦ Stripe ✦ ';

  return (
    <section className="relative w-full py-10 overflow-hidden z-10"
      style={{ borderTop: '1px solid rgba(255,255,255,.06)', borderBottom: '1px solid rgba(255,255,255,.06)', background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(20px)' }}>
      <div className="overflow-hidden mb-3" style={{ transform: 'rotate(-1.5deg) scale(1.05)' }}>
        <div className="flex whitespace-nowrap marquee-left" style={{ width: 'max-content' }}>
          {[0, 1, 2, 3].map(i => (
            <span key={i} className="font-display text-7xl md:text-9xl mr-0" style={{ color: 'var(--cyan)', textShadow: '0 0 30px rgba(0,245,255,.4)' }}>
              {row1}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-hidden" style={{ transform: 'rotate(1.5deg) scale(1.05)' }}>
        <div className="flex whitespace-nowrap marquee-right" style={{ width: 'max-content' }}>
          {[0, 1, 2, 3].map(i => (
            <span key={i} className="font-display text-7xl md:text-9xl stroke-text mr-0" style={{ color: 'var(--purple)', WebkitTextStroke: '1.5px var(--purple)' }}>
              {row2}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   ABOUT SECTION
═══════════════════════════════════════════════════ */
const AboutSection = () => {
  const ref = useRef();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const skills = ['React', 'Next.js', 'Node.js', 'React Native', 'AI/ML', 'Figma', 'Firebase', 'MongoDB', 'Stripe', 'REST APIs', 'TypeScript', 'PostgreSQL'];
  const skillColors = ['var(--cyan)', 'var(--purple)', 'var(--pink)'];

  return (
    <section ref={ref}
      onMouseMove={e => {
        const r = ref.current.getBoundingClientRect();
        setMouse({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      className="relative min-h-screen w-full flex items-center py-24 px-6 md:px-12 lg:px-24 z-10 overflow-hidden"
    >
      {/* Spotlight */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(500px circle at ${mouse.x}px ${mouse.y}px, rgba(0,245,255,.05), transparent 40%)`,
        transition: 'background .1s',
        zIndex: 0,
      }} />

      {/* Giant "02" */}
      <motion.div style={{ y }}
        className="absolute top-1/2 left-4 -translate-y-1/2 font-display pointer-events-none select-none stroke-text"
        style={{ fontSize: 'clamp(10rem,30vw,24rem)', color: 'transparent', WebkitTextStroke: '1px rgba(255,255,255,.04)', y }}>
        02
      </motion.div>

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10 relative">
        {/* Left text */}
        <div>
          <motion.h2
            initial={{ y: 80, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: .9, ease: 'easeOut' }}
            className="font-display leading-none mb-6"
            style={{ fontSize: 'clamp(2.8rem,6vw,5rem)', color: '#fff' }}
          >
            I BUILD WHAT{' '}
            <span className="glow-cyan" style={{ color: 'var(--cyan)' }}>OTHERS</span>
            {" CAN'T "}
            <span className="glow-pink" style={{ color: 'var(--pink)' }}>IMAGINE.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: .3, duration: .8 }}
            className="text-lg leading-relaxed mb-8"
            style={{ color: 'rgba(255,255,255,.5)', maxWidth: '480px' }}
          >
            From a bakery in your neighborhood to a full real-estate empire — I turn any idea into a fully operational digital product using the raw power of AI. Web. Mobile. Automated. Delivered.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: .5 }}
            className="flex items-center gap-3"
          >
            <Code2 size={18} style={{ color: 'var(--cyan)' }} />
            <span className="font-mono text-sm" style={{ color: 'rgba(255,255,255,.4)' }}>
              Full Stack + AI + Mobile = One Developer
            </span>
          </motion.div>
        </div>

        {/* Right - Rotating 3D card */}
        <div className="flex items-center justify-center" style={{ height: 520, perspective: 1200 }}>
          <motion.div
            animate={{ rotateY: [0, 8, 0, -8, 0], rotateX: [0, -4, 0, 4, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-full max-w-md rounded-3xl glass p-8 flex flex-col items-center gap-4"
            style={{ transformStyle: 'preserve-3d', boxShadow: '0 0 60px rgba(191,0,255,.15), inset 0 0 40px rgba(0,245,255,.03)' }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
              className="absolute rounded-3xl pointer-events-none"
              style={{ inset: 8, border: '1px dashed rgba(0,245,255,.2)' }}
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute rounded-3xl pointer-events-none"
              style={{ inset: 20, border: '1px dashed rgba(191,0,255,.12)' }}
            />

            <h3 className="font-display text-3xl tracking-widest mb-2 glow-cyan" style={{ color: 'var(--cyan)', transform: 'translateZ(40px)' }}>
              ARSENAL
            </h3>

            <div className="flex flex-wrap gap-2.5 justify-center" style={{ transform: 'translateZ(60px)' }}>
              {skills.map((skill, i) => (
                <motion.span key={i}
                  initial={{ opacity: 0, scale: .5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.15, y: -4 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * .06, type: 'spring' }}
                  data-hover
                  className="px-3 py-1.5 rounded-full text-sm font-medium"
                  style={{
                    background: `${skillColors[i % 3]}18`,
                    color: skillColors[i % 3],
                    border: `1px solid ${skillColors[i % 3]}50`,
                    boxShadow: `0 0 12px ${skillColors[i % 3]}20`,
                    cursor: 'none',
                  }}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   STATS SECTION
═══════════════════════════════════════════════════ */
const AnimCounter = ({ to, suffix = '' }) => {
  const ref = useRef();
  const inView = useInView(ref, { once: true, margin: '-80px' });
  useEffect(() => {
    if (!inView || isNaN(to)) return;
    const ctrl = animate(0, to, {
      duration: 2.2,
      ease: [.16, 1, .3, 1],
      onUpdate: v => { if (ref.current) ref.current.textContent = Math.floor(v) + suffix; },
    });
    return ctrl.stop;
  }, [inView, to, suffix]);
  return <span ref={ref}>{isNaN(to) ? to : 0}{isNaN(to) ? '' : suffix}</span>;
};

const StatsSection = () => {
  const stats = [
    { icon: '🚀', num: 5, suffix: '+', label: 'Projects Delivered', color: 'var(--cyan)' },
    { icon: '⚡', num: 5, suffix: '', label: 'Industries Served', color: 'var(--purple)' },
    { icon: '🤖', num: 100, suffix: '%', label: 'AI-Powered Workflow', color: 'var(--pink)' },
    { icon: '💻', num: NaN, suffix: '', label: 'Web + Mobile Expert', color: 'var(--cyan)', display: '2-IN-1' },
  ];

  return (
    <section className="relative w-full py-20 px-6 md:px-12 lg:px-24 z-10">
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 60, rotateX: 20 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: i * .12, duration: .8, type: 'spring', stiffness: 90 }}
            whileHover={{ y: -8, boxShadow: `0 20px 60px ${s.color}25` }}
            className="relative group glass rounded-2xl p-6 flex flex-col items-center justify-center text-center overflow-hidden"
            style={{ minHeight: 180 }}
          >
            {/* Background glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: `radial-gradient(ellipse at 50% 50%, ${s.color}10, transparent 70%)` }} />

            {/* Animated top border */}
            <div className="absolute top-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-700"
              style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />

            {/* Floating inner particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
              {[...Array(4)].map((_, j) => (
                <motion.div key={j}
                  animate={{ y: [0, -80], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.5 + j * .3, repeat: Infinity, delay: j * .4 }}
                  className="absolute w-1 h-1 rounded-full"
                  style={{ background: s.color, left: `${20 + j * 20}%`, bottom: 0, boxShadow: `0 0 6px ${s.color}` }}
                />
              ))}
            </div>

            <div className="text-3xl mb-3 relative z-10">{s.icon}</div>
            <div className="font-display text-5xl mb-1 relative z-10" style={{ color: s.color, textShadow: `0 0 20px ${s.color}` }}>
              {s.display
                ? <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * .12 + .5 }}>{s.display}</motion.span>
                : <AnimCounter to={s.num} suffix={s.suffix} />
              }
            </div>
            <p className="text-xs uppercase tracking-widest font-medium relative z-10" style={{ color: 'rgba(255,255,255,.45)' }}>
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   PROJECTS SECTION
═══════════════════════════════════════════════════ */
const PROJECTS = [
  { id: '01', title: 'Bakery Website', desc: 'Full online bakery with menu, custom ordering & delivery system', tech: ['React', 'Node.js', 'MongoDB', 'Stripe'], img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=1000' },
  { id: '02', title: 'Real Estate Platform', desc: 'Property listings, search filters, agent booking & virtual tours', tech: ['Next.js', 'Tailwind', 'PostgreSQL', 'Prisma'], img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1000' },
  { id: '03', title: 'Home Services App', desc: 'Book plumbing, electrical & renovation services on demand', tech: ['React Native', 'Firebase', 'Google Maps'], img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=1000' },
  { id: '04', title: 'Rent a Car System', desc: 'Car listings, real-time availability, booking & payment gateway', tech: ['React', 'Express', 'MongoDB', 'Tailwind'], img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1000' },
  { id: '05', title: 'E-Commerce Store', desc: 'Full shopping experience with cart, checkout & order tracking', tech: ['Next.js', 'Stripe', 'Sanity CMS'], img: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=1000' },
];

const ProjectCard = ({ project }) => {
  const cardRef = useRef();
  const [rx, setRx] = useState(0);
  const [ry, setRy] = useState(0);

  const onMove = e => {
    const r = cardRef.current.getBoundingClientRect();
    setRx(((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * -8);
    setRy(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 8);
  };

  return (
    <motion.div ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={() => { setRx(0); setRy(0); }}
      animate={{ rotateX: rx, rotateY: ry }}
      transition={{ type: 'spring', stiffness: 250, damping: 28 }}
      className="relative w-full group overflow-hidden rounded-3xl"
      style={{
        height: '550px',
        transformStyle: 'preserve-3d',
        perspective: 1200,
      }}
    >
      {/* Image */}
      <img src={project.img} alt={project.title}
        className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        style={{ filter: 'brightness(.45) saturate(.8)', transform: 'scale(1.05)' }}
      />
      {/* Overlay */}
      <div className="absolute inset-0 transition-opacity duration-500"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,.95) 0%, rgba(0,0,0,.5) 50%, rgba(0,0,0,.1) 100%)' }} />

      {/* Animated neon border */}
      {['top', 'right', 'bottom', 'left'].map((side, i) => (
        <div key={side} className="absolute rounded-3xl pointer-events-none"
          style={{
            inset: 0,
            borderRadius: '1.5rem',
            overflow: 'hidden',
          }}>
          <div className={`absolute bg-primary opacity-0 group-hover:opacity-100`}
            style={{
              ...(side === 'top' ? { top: 0, left: 0, height: 2, width: 0 } : {}),
              ...(side === 'right' ? { top: 0, right: 0, width: 2, height: 0 } : {}),
              ...(side === 'bottom' ? { bottom: 0, right: 0, height: 2, width: 0 } : {}),
              ...(side === 'left' ? { bottom: 0, left: 0, width: 2, height: 0 } : {}),
              background: 'var(--cyan)',
              boxShadow: '0 0 12px var(--cyan)',
              transition: `all .5s ease ${i * .12}s`,
              ...((['top', 'bottom'].includes(side)) && { width: '100%' }),
              ...((['left', 'right'].includes(side)) && { height: '100%' }),
            }}
          />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
        <div className="absolute top-8 left-8 font-display stroke-text select-none"
          style={{ fontSize: '7rem', WebkitTextStroke: '1.5px rgba(255,255,255,.15)', color: 'transparent', lineHeight: 1, transition: 'all .5s' }}>
          {project.id}
        </div>

        <div className="translate-y-6 group-hover:translate-y-0 transition-transform duration-500 ease-out">
          <h3 className="font-display text-4xl text-white uppercase tracking-wide mb-2 group-hover:glow-cyan" style={{ transition: 'text-shadow .4s' }}>
            {project.title}
          </h3>
          <div className="flex flex-wrap gap-1.5 mb-0 h-0 overflow-hidden opacity-0 group-hover:h-auto group-hover:mb-3 group-hover:opacity-100 transition-all duration-500 delay-75">
            {project.tech.map((t, i) => (
              <span key={i} className="font-mono text-xs px-2 py-1 rounded"
                style={{ background: 'rgba(0,245,255,.08)', border: '1px solid rgba(0,245,255,.3)', color: 'var(--cyan)' }}>
                {t}
              </span>
            ))}
          </div>
          <div className="h-0 overflow-hidden opacity-0 group-hover:h-auto group-hover:opacity-100 transition-all duration-500 delay-100">
            <p className="text-sm mb-4 leading-relaxed" style={{ color: 'rgba(255,255,255,.65)' }}>{project.desc}</p>
            <button data-hover onClick={() => window.open('https://github.com/MuhammadHamzaGhaffar', '_blank')} className="flex items-center gap-2 font-bold uppercase tracking-widest text-sm" style={{ color: 'var(--cyan)' }}>
              Visit Site <ExternalLink size={15} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectsSection = () => {
  const targetRef = useRef();
  const titleRef = useRef();
  const titleInView = useInView(titleRef, { once: true, margin: '-80px' });

  return (
    <section id="projects" ref={targetRef} className="relative z-10 py-32" style={{ background: 'linear-gradient(180deg, rgba(5,5,8,0) 0%, rgba(5,5,8,.8) 10%, rgba(5,5,8,.8) 90%, rgba(5,5,8,0) 100%)' }}>
      <div className="px-6 md:px-12 lg:px-24 mb-16" ref={titleRef}>
        <h2 className="font-display flex overflow-hidden" style={{ fontSize: 'clamp(3rem,8vw,7rem)', color: '#fff' }}>
          {'THE ARTWORKS'.split('').map((ch, i) => (
            <motion.span key={i}
              initial={{ y: 100, opacity: 0 }}
              animate={titleInView ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: .5, delay: i * .04, type: 'spring', stiffness: 110 }}
              className={cn(ch === ' ' ? 'w-6' : 'hover:glow-cyan hover:text-cyan-400 transition-colors cursor-none')}
            >
              {ch}
            </motion.span>
          ))}
        </h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={titleInView ? { opacity: 1 } : {}}
          transition={{ delay: .8 }}
          className="font-mono text-sm mt-2" style={{ color: 'rgba(255,255,255,.35)' }}>
          Scroll to explore the artworks ↓
        </motion.p>
      </div>

      <div className="px-6 md:px-12 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {PROJECTS.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 50, x: -30 }}
              whileInView={{ opacity: 1, y: 0, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, type: "spring", stiffness: 100, delay: (i % 3) * 0.15 }}
            >
              <ProjectCard project={p} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   SERVICES SECTION
═══════════════════════════════════════════════════ */
const SERVICES = [
  { icon: Globe, title: 'Website Dev', desc: 'Lightning-fast, SEO-optimized web apps built with React & Next.js. Engineered to scale and designed to convert.', color: 'var(--cyan)' },
  { icon: Smartphone, title: 'Mobile Apps', desc: 'Cross-platform native experiences built with React Native to dominate both iOS & Android markets seamlessly.', color: 'var(--purple)' },
  { icon: BrainCircuit, title: 'AI Integration', desc: 'Supercharge your business with custom AI solutions: intelligent chatbots, automated workflows & predictive analytics.', color: 'var(--pink)' },
  { icon: ShoppingCart, title: 'E-Commerce', desc: 'High-conversion storefronts with seamless checkout, inventory management & personalised shopping experiences.', color: 'var(--cyan)' },
  { icon: Building2, title: 'Real Estate', desc: 'Comprehensive property platforms with advanced search, virtual tours & automated agent workflows at scale.', color: 'var(--purple)' },
  { icon: Palette, title: 'UI/UX Design', desc: 'Interfaces that feel alive. Cinematic aesthetics fused with psychological design principles for unforgettable journeys.', color: 'var(--pink)' },
];

const ServicesSection = () => {
  const titleRef = useRef();
  const inView = useInView(titleRef, { once: true, margin: '-80px' });

  return (
    <section className="relative w-full py-28 px-6 md:px-12 lg:px-24 z-10" style={{ background: 'rgba(0,0,0,.4)', backdropFilter: 'blur(10px)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-20 text-center">
          <h2 ref={titleRef} className="font-display inline-block relative" style={{ fontSize: 'clamp(3rem,7vw,5.5rem)', color: '#fff' }}>
            WHAT I BUILD
            <motion.div
              initial={{ width: 0 }}
              animate={inView ? { width: '100%' } : {}}
              transition={{ duration: 1.2, delay: .2, ease: 'easeInOut' }}
              className="absolute rounded-full"
              style={{ bottom: -8, left: 0, height: 3, background: 'linear-gradient(90deg, var(--cyan), var(--purple))', boxShadow: '0 0 15px var(--cyan)' }}
            />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <motion.div key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * .1, duration: .6, type: 'spring', stiffness: 80 }}
                className="perspective-1000 service-card"
                style={{ height: 300, cursor: 'none' }}
              >
                <div className="preserve-3d relative w-full h-full">
                  {/* Front */}
                  <div className="front absolute inset-0 glass rounded-2xl flex flex-col items-center justify-center p-8 text-center"
                    style={{ border: `1px solid ${svc.color}30`, boxShadow: `0 0 30px ${svc.color}10` }}>
                    <div className="mb-5 p-4 rounded-2xl" style={{ background: `${svc.color}15`, boxShadow: `0 0 20px ${svc.color}25` }}>
                      <Icon size={40} style={{ color: svc.color }} />
                    </div>
                    <h3 className="font-display text-2xl uppercase tracking-wide text-white">{svc.title}</h3>
                    <div className="mt-4 font-mono text-xs" style={{ color: svc.color }}>hover to learn →</div>
                  </div>
                  {/* Back */}
                  <div className="back absolute inset-0 rounded-2xl flex items-center justify-center p-8"
                    style={{ background: `linear-gradient(135deg, ${svc.color}15, rgba(0,0,0,.9))`, border: `2px solid ${svc.color}60`, boxShadow: `0 0 40px ${svc.color}20` }}>
                    <p className="text-center text-base leading-relaxed" style={{ color: 'rgba(255,255,255,.8)', fontWeight: 300 }}>
                      {svc.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   MANIFESTO SECTION
═══════════════════════════════════════════════════ */
const MANIFESTO = [
  { id: '01', label: 'STRATEGY', title: 'VISION BEFORE CODE', desc: "We don't write a single line of code until the architectural blueprint is flawless. Every digital product must have a clear ROI path.", img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200' },
  { id: '02', label: 'TECH', title: 'AI-POWERED ARCHITECTURE', desc: 'Leveraging the latest in AI to write cleaner code, automate complex workflows, and build systems that learn and adapt autonomously.', img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200' },
  { id: '03', label: 'UX & UI', title: 'INTERFACES THAT FEEL ALIVE', desc: 'Static is dead. We craft cinematic digital experiences with micro-interactions and animations that guide every user journey.', img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200' },
  { id: '04', label: 'FUTURE', title: 'BUILD ONCE. SCALE FOREVER.', desc: 'Scalability is the foundation, not an afterthought. Infrastructure designed to handle exponential growth from day zero.', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200' },
];

const ManifestoSection = () => (
  <section className="relative w-full py-16 z-10">
    {MANIFESTO.map((item, i) => {
      const [hovered, setHovered] = useState(false);
      return (
        <div key={i}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{ borderTop: '1px solid rgba(255,255,255,.07)', cursor: 'none' }}
        >
          <motion.div
            animate={{ height: hovered ? 380 : 110 }}
            transition={{ duration: .65, ease: [.16, 1, .3, 1] }}
            className="relative overflow-hidden"
          >
            {/* BG image */}
            <AnimatePresence>
              {hovered && (
                <motion.div
                  initial={{ opacity: 0, x: 80, scale: 1.1 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ duration: .7 }}
                  className="absolute inset-0 z-0"
                >
                  <div className="absolute inset-0 z-10" style={{ background: 'linear-gradient(90deg, rgba(5,5,8,1) 30%, rgba(5,5,8,.7) 60%, rgba(5,5,8,.2) 100%)' }} />
                  <img src={item.img} alt="" className="w-full h-full object-cover" style={{ filter: 'brightness(.6) saturate(.7) mix-blend-mode: luminosity' }} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative z-10 px-6 md:px-12 lg:px-24 flex flex-col justify-center h-full">
              <motion.div
                animate={{ x: hovered ? -12 : 0 }}
                transition={{ duration: .5 }}
                className="flex items-center gap-6 py-7"
              >
                <span className="font-display text-5xl transition-colors duration-500"
                  style={{ color: hovered ? 'var(--cyan)' : 'rgba(255,255,255,.2)', minWidth: 72 }}>
                  {item.id}
                </span>
                <div>
                  <div className="font-mono text-xs mb-1 tracking-[.2em]" style={{ color: hovered ? 'var(--cyan)' : 'rgba(255,255,255,.35)' }}>
                    {item.label}
                  </div>
                  <h3 className="font-display tracking-wider transition-all duration-300"
                    style={{ fontSize: 'clamp(1.6rem,3.5vw,3rem)', color: '#fff' }}>
                    {item.title.split('').map((ch, j) => (
                      <motion.span key={j}
                        animate={hovered ? { y: [0, -6, 0] } : { y: 0 }}
                        transition={{ duration: .3, delay: j * .018 }}
                        className={ch === ' ' ? 'inline-block w-2' : 'inline-block'}
                      >{ch}</motion.span>
                    ))}
                  </h3>
                </div>
              </motion.div>

              <AnimatePresence>
                {hovered && (
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: .2, duration: .5 }}
                    className="text-lg font-light leading-relaxed pb-10 max-w-xl ml-[calc(72px+1.5rem)]"
                    style={{ color: 'rgba(255,255,255,.6)' }}
                  >
                    {item.desc}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      );
    })}
  </section>
);

/* ═══════════════════════════════════════════════════
   CONTACT SECTION
═══════════════════════════════════════════════════ */
const ContactSection = () => {
  const [copied, setCopied] = useState(false);
  const [btnText, setBtnText] = useState('Send Message');
  const [particles, setParticles] = useState([]);
  const btnRef = useRef();
  const email = 'hamzaghaffar205@gmail.com';

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = e => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const burst = Array.from({ length: 18 }, (_, i) => ({
      id: Date.now() + i,
      x: px, y: py,
      angle: (Math.PI * 2 * i) / 18,
      speed: 60 + Math.random() * 80,
      color: ['var(--cyan)', 'var(--purple)', 'var(--pink)'][i % 3],
    }));
    setParticles(p => [...p, ...burst]);
    setTimeout(() => setParticles(p => p.filter(x => !burst.find(b => b.id === x.id))), 900);
    setBtnText('Sent!');
    setTimeout(() => setBtnText('Send Message'), 3000);
  };

  return (
    <section id="contact" className="relative w-full min-h-screen py-28 px-6 md:px-12 lg:px-24 z-10 overflow-hidden flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,.7)' }}>
      {/* Wireframe globe */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: .07 }}>
        <motion.div
          animate={{ rotateY: 360, rotateX: 20 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          className="rounded-full"
          style={{ width: 700, height: 700, border: '1px solid rgba(0,245,255,.6)', transformStyle: 'preserve-3d' }}
        >
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute inset-0 rounded-full" style={{ border: '1px solid rgba(0,245,255,.4)', transform: `rotateY(${i * 22.5}deg)` }} />
          ))}
          {[...Array(5)].map((_, i) => (
            <div key={i} className="absolute inset-0 rounded-full" style={{ border: '1px solid rgba(0,245,255,.4)', transform: `rotateX(${i * 30}deg)` }} />
          ))}
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
        {/* Left */}
        <div className="flex flex-col justify-center">
          <h2 className="font-display leading-[.88] mb-8" style={{ fontSize: 'clamp(3.5rem,8vw,6.5rem)' }}>
            {['GOT AN IDEA?', "LET'S BUILD IT."].map((line, li) => (
              <div key={li} className="overflow-hidden">
                <div>
                  {line.split('').map((ch, i) => (
                    <motion.span key={i}
                      initial={{ y: 90, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: (li * line.length + i) * .035, type: 'spring', stiffness: 100 }}
                      className={cn(li === 0 ? 'text-white' : 'glow-cyan', ch === ' ' ? 'inline-block w-4' : 'inline-block')}
                      style={{ color: li === 0 ? '#fff' : 'var(--cyan)' }}
                    >{ch}</motion.span>
                  ))}
                </div>
              </div>
            ))}
          </h2>

          <button data-hover onClick={copyEmail}
            className="group flex items-center gap-3 mb-10 self-start"
            style={{ cursor: 'none', background: 'none', border: 'none' }}
          >
            <span className="font-mono text-xl md:text-2xl transition-colors duration-300 group-hover:text-cyan-400" style={{ color: 'rgba(255,255,255,.7)' }}>
              {email}
            </span>
            <span className="transition-all duration-300" style={{ color: copied ? '#4ade80' : 'rgba(255,255,255,.3)' }}>
              {copied ? <Check size={20} /> : <Copy size={20} />}
            </span>
          </button>

          <div className="flex gap-5">
            {[
              { Icon: Github, href: "https://github.com/MuhammadHamzaGhaffar" },
              { Icon: Linkedin, href: "https://linkedin.com/in/muhammad-hamza-ghaffar" },
              { Icon: Instagram, href: "https://instagram.com/muhammad-hamza-ghaffar" }
            ].map(({ Icon, href }, i) => (
              <motion.a key={i} href={href} target="_blank" rel="noreferrer" data-hover
                whileHover={{ y: -6, scale: 1.15 }}
                style={{ color: 'rgba(255,255,255,.35)', transition: 'color .3s' }}
                className="hover:text-cyan-400"
              >
                <Icon size={28} />
              </motion.a>
            ))}
          </div>
        </div>

        {/* Right form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: .9 }}
          className="glass rounded-3xl p-8 relative overflow-hidden"
          style={{ boxShadow: '0 0 60px rgba(0,245,255,.08)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, rgba(0,245,255,.05), transparent 70%)', filter: 'blur(30px)' }} />

          <div className="flex flex-col gap-7 relative z-10">
            {[
              { id: 'name', label: 'Your Name', color: 'var(--cyan)' },
              { id: 'email', label: 'Your Email', color: 'var(--purple)', type: 'email' },
            ].map(f => (
              <div key={f.id} className="field-wrap">
                <input id={f.id} type={f.type || 'text'} placeholder=" " required />
                <label htmlFor={f.id}>{f.label}</label>
                <div className="field-line" style={{ background: f.color, boxShadow: `0 0 8px ${f.color}` }} />
              </div>
            ))}

            <div className="field-wrap">
              <select id="type" defaultValue="">
                <option value="" disabled>Project Type</option>
                <option value="web">Web Application</option>
                <option value="mobile">Mobile App</option>
                <option value="ai">AI Integration</option>
                <option value="other">Other</option>
              </select>
              <div className="field-line" style={{ background: 'var(--pink)', boxShadow: '0 0 8px var(--pink)' }} />
            </div>

            <div className="field-wrap">
              <textarea id="msg" rows={3} placeholder=" " required style={{ resize: 'none' }} />
              <label htmlFor="msg">Tell me about your project...</label>
              <div className="field-line" style={{ background: 'var(--cyan)', boxShadow: '0 0 8px var(--cyan)' }} />
            </div>

            <div className="relative mt-2">
              <motion.button ref={btnRef}
                onClick={handleSubmit}
                data-hover
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: .97 }}
                className="w-full py-4 rounded-xl font-display tracking-widest text-lg uppercase relative overflow-hidden group"
                style={{ border: '1px solid rgba(255,255,255,.15)', background: 'rgba(255,255,255,.04)', color: '#fff', cursor: 'none' }}
              >
                <span className="absolute inset-0 opacity-0 group-hover:opacity-90 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, var(--cyan), var(--purple), var(--pink))' }} />
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Rocket size={18} /> {btnText}
                </span>
              </motion.button>

              {particles.map(p => (
                <motion.div key={p.id}
                  initial={{ x: p.x, y: p.y, opacity: 1, scale: 1 }}
                  animate={{ x: p.x + Math.cos(p.angle) * p.speed, y: p.y + Math.sin(p.angle) * p.speed, opacity: 0, scale: 0 }}
                  transition={{ duration: .8, ease: 'easeOut' }}
                  className="absolute w-2 h-2 rounded-full pointer-events-none"
                  style={{ background: p.color, boxShadow: `0 0 8px ${p.color}`, top: 0, left: 0 }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════ */
const Footer = () => {
  const ticker = 'Design ✦ Build ✦ Deploy ✦ AI-Powered ✦ Web ✦ Mobile ✦ React ✦ Node.js ✦ ';
  return (
    <footer className="relative z-10" style={{ borderTop: '1px solid rgba(255,255,255,.07)', background: 'rgba(0,0,0,.9)', backdropFilter: 'blur(20px)' }}>
      <div className="py-8 overflow-hidden">
        <div className="flex whitespace-nowrap marquee-left" style={{ width: 'max-content' }}>
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i} className="font-display mr-0" style={{ fontSize: '3rem', color: 'rgba(255,255,255,.12)', letterSpacing: '.04em' }}>
              {ticker}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="font-display text-4xl glow-cyan mb-1" style={{ color: 'var(--cyan)' }}>MHG</div>
          <p className="font-mono text-xs" style={{ color: 'rgba(255,255,255,.3)' }}>
            © 2025 Muhammad Hamza Ghaffar. All rights reserved.
          </p>
        </div>
        <motion.button
          data-hover
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          whileHover={{ y: -6 }}
          className="flex flex-col items-center gap-1"
          style={{ background: 'none', border: 'none', cursor: 'none' }}
        >
          <div className="w-11 h-11 rounded-full glass flex items-center justify-center text-xl transition-all duration-300"
            style={{ border: '1px solid rgba(255,255,255,.15)' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 20px rgba(0,245,255,.5)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}>
            🚀
          </div>
          <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'rgba(255,255,255,.3)' }}>Top</span>
        </motion.button>
      </div>
    </footer>
  );
};

/* ═══════════════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════════════ */
export default function App() {
  const [loading, setLoading] = useState(true);
  return (
    <>
      <GlobalStyles />
      <ReactLenis root options={{ lerp: 0.07, duration: 1.4, smoothWheel: true }}>
        <CustomCursor />

        {/* Fixed overlays */}
        <div className="fixed inset-0 noise z-50 pointer-events-none" />
        <div className="fixed inset-0 scanlines z-50 pointer-events-none" style={{ opacity: .4 }} />

        <main style={{ background: 'var(--bg)', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
          <AmbientBackground />

          <AnimatePresence mode="wait">
            {loading ? (
              <LoadingScreen key="loader" onComplete={() => setLoading(false)} />
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: .6 }}
                style={{ position: 'relative', zIndex: 10 }}
              >
                <HeroSection />
                <MarqueeTicker />
                <AboutSection />
                <StatsSection />
                <ProjectsSection />
                <ServicesSection />
                <ManifestoSection />
                <ContactSection />
                <Footer />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </ReactLenis>
    </>
  );
}