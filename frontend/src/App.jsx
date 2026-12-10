'use client';

import { useEffect, useRef, useState } from 'react';
import { EMAIL, GITHUB, ROLES, VIBES, PILLARS, STACK, PROJECTS, GRAPHIC_DESIGNS } from './data.js';

const pad = (n) => String(n).padStart(2, '0');

function Loader({ onDone }) {
  const [out, setOut] = useState(false);
  const numberRef = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduce ? 100 : 800;
    const start = performance.now();
    let lastValue = -1;
    let raf;
    let doneTimer;
    const tick = (t) => {
      const progress = Math.min((t - start) / duration, 1);
      const value = Math.round((1 - Math.pow(1 - progress, 3)) * 100);
      if (value !== lastValue && numberRef.current) {
        numberRef.current.textContent = pad(value);
        lastValue = value;
      }
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setOut(true);
        doneTimer = setTimeout(onDone, 450);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(doneTimer);
    };
  }, [onDone]);
  return (
    <div className={'loader' + (out ? ' out' : '')} role="status" aria-label="Loading">
      <div className="loader-top"><span>Sameer Miya</span><span>Portfolio</span></div>
      <div ref={numberRef} className="loader-num">00</div>
      <div className="loader-bar"><i /></div>
    </div>
  );
}

function PixelPortrait({ onReady }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      console.error('Unable to initialize the hero portrait canvas.');
      return;
    }

    const image = new Image();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cellSize = 4;
    let pointer = null;
    let bounds = null;
    let lastClientPosition = null;
    let boundsFrame = null;
    let pixels = [];
    let hasRendered = false;

    const draw = () => {
      frameRef.current = null;
      if (!width || !height || !pixels.length) return;
      ctx.clearRect(0, 0, width, height);

      let settling = false;
      const dotSize = cellSize * 0.68;
      for (const pixel of pixels) {
        let targetX = 0;
        let targetY = 0;
        if (pointer && !reduceMotion) {
          const dx = pixel.centerX - pointer.x;
          const dy = pixel.centerY - pointer.y;
          const distance = Math.hypot(dx, dy);
          const radius = 210;
          if (distance < radius) {
            const force = (1 - distance / radius) * 54;
            const angle = distance ? Math.atan2(dy, dx) : 0;
            targetX = Math.cos(angle) * force;
            targetY = Math.sin(angle) * force;
          }
        }

        pixel.offsetX += (targetX - pixel.offsetX) * 0.22;
        pixel.offsetY += (targetY - pixel.offsetY) * 0.22;
        if (Math.abs(targetX - pixel.offsetX) > 0.1 || Math.abs(targetY - pixel.offsetY) > 0.1) {
          settling = true;
        } else {
          pixel.offsetX = targetX;
          pixel.offsetY = targetY;
        }

        ctx.globalAlpha = pixel.alpha;
        ctx.fillStyle = pixel.color;
        ctx.fillRect(
          pixel.centerX + pixel.offsetX - dotSize / 2,
          pixel.centerY + pixel.offsetY - dotSize / 2,
          dotSize,
          dotSize,
        );
      }

      ctx.globalAlpha = 1;
      if (settling) frameRef.current = requestAnimationFrame(draw);
    };

    const scheduleDraw = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(draw);
    };

    const updatePointer = (clientX, clientY) => {
      if (!bounds) return;
      const x = (clientX - bounds.left) / (bounds.width / width || 1);
      const y = (clientY - bounds.top) / (bounds.height / height || 1);
      const nextPointer = x >= 0 && x <= width && y >= 0 && y <= height ? { x, y } : null;
      if (nextPointer || pointer) {
        pointer = nextPointer;
        scheduleDraw();
      }
    };

    const refreshBounds = () => {
      boundsFrame = null;
      bounds = canvas.getBoundingClientRect();
      if (lastClientPosition) {
        updatePointer(lastClientPosition.x, lastClientPosition.y);
      }
    };

    const scheduleBoundsRefresh = () => {
      if (!boundsFrame) boundsFrame = requestAnimationFrame(refreshBounds);
    };

    const buildPixels = () => {
      if (!width || !height || !image.complete || !image.naturalWidth) return;
      cellSize = Math.max(10, Math.ceil(Math.sqrt((width * height) / 8000)));
      const columns = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = columns;
      sampleCanvas.height = rows;
      const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!sampleCtx) {
        console.error('Unable to sample the hero portrait pixels.');
        return;
      }

      const scale = Math.max(columns / image.naturalWidth, rows / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      const left = (columns - imageWidth) / 2;
      const top = (rows - imageHeight) * 0.38;
      sampleCtx.drawImage(image, left, top, imageWidth, imageHeight);
      const { data } = sampleCtx.getImageData(0, 0, columns, rows);
      const nextPixels = [];

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const offset = (row * columns + column) * 4;
          const alpha = data[offset + 3] / 255;
          if (alpha < 0.04) continue;
          const gray = Math.round(data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722);
          const x = column * cellSize;
          const y = row * cellSize;
          nextPixels.push({
            x,
            y,
            centerX: x + cellSize / 2,
            centerY: y + cellSize / 2,
            alpha,
            color: `rgb(${gray}, ${gray}, ${gray})`,
            offsetX: 0,
            offsetY: 0,
          });
        }
      }

      pixels = nextPixels;
      draw();
      if (!hasRendered) {
        hasRendered = true;
        onReady();
      }
    };

    const pointerTarget = canvas.parentElement;
    if (!pointerTarget) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bounds = canvas.getBoundingClientRect();
      buildPixels();
    });
    observer.observe(canvas);

    const onPointerMove = (event) => {
      lastClientPosition = { x: event.clientX, y: event.clientY };
      updatePointer(event.clientX, event.clientY);
    };
    const onPointerLeave = () => {
      lastClientPosition = null;
      pointer = null;
      scheduleDraw();
    };

    pointerTarget.addEventListener('pointermove', onPointerMove, { passive: true });
    pointerTarget.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', scheduleBoundsRefresh, { passive: true });
    window.addEventListener('resize', scheduleBoundsRefresh, { passive: true });

    image.onload = buildPixels;
    image.onerror = () => console.error('Unable to load /img/l.webp for the hero portrait.');
    image.src = '/img/l.webp';

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (boundsFrame) cancelAnimationFrame(boundsFrame);
      observer.disconnect();
      pointerTarget.removeEventListener('pointermove', onPointerMove);
      pointerTarget.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', scheduleBoundsRefresh);
      window.removeEventListener('resize', scheduleBoundsRefresh);
    };
  }, []);

  return <canvas ref={canvasRef} className="portrait-canvas" aria-hidden="true" />;
}

function Hero() {
  const [i, setI] = useState(0);
  const [pixelReady, setPixelReady] = useState(false);
  useEffect(() => { const t = setInterval(() => setI((v) => (v + 1) % ROLES.length), 2200); return () => clearInterval(t); }, []);
  return (
    <header className={`hero${pixelReady ? ' pixel-ready' : ''}`} id="top">
      <img className="hero-photo" src="/img/l.webp" alt="Portrait of Sameer Miya" fetchPriority="high" decoding="async" />
      <div className="hero-stars" aria-hidden="true" />
      <PixelPortrait onReady={() => setPixelReady(true)} />
      <div className="hero-heading">
        <p className="hero-kicker">Hi, I'm</p>
        <h1><span className="line"><span>Sameer Miya.</span></span></h1>
      </div>
      <div className="hero-copy">
        <div className="roles" aria-live="polite"><span key={i} className="pill">{ROLES[i]}</span></div>
        <p className="hero-sub">Building at the intersection of clean code, intuitive design and bold visuals. I turn complex ideas into seamless digital experiences that solve real-world problems.</p>
        <div className="hero-cta"><a className="btn" href="#work">See my work</a><a className="btn ghost" href="#contact">Get in touch</a><a className="btn ghost github-btn" href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a></div>
      </div>
    </header>
  );
}

function About() {
  return (
    <section id="about" className="sec">
      <h2 className="sec-title">About</h2>
      <div className="about-grid">
        <div className="prose">
          <p>I don't just build websites. I engineer digital experiences from the first wireframe to the final deployment.</p>
          <p><b>As a web developer,</b> I focus on writing clean, scalable and purposeful code. Whether I'm architecting full-stack MERN applications, integrating AI and RAG pipelines, or tinkering with low-level systems, I believe in understanding every layer of the stack rather than relying on shortcuts.</p>
          <p><b>As a UI/UX and graphic designer,</b> I bring a sharp eye for minimalism, geometric typography and visual hierarchy. Great engineering falls flat if the interface feels clunky, so I design with empathy, bridging raw technical power and effortless user interaction. From brand logos and posters to responsive dark-mode interfaces, I make sure every pixel earns its place.</p>
          <p><b>At my core, I'm a relentless tech enthusiast.</b> Whether I'm building custom voice-controlled desktop assistants, deploying home servers, or experimenting with new frameworks, I learn by building, constantly pushing myself to turn curiosity into working software.</p>
        </div>
        <ul className="pillars">{PILLARS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="sec">
      <h2 className="sec-title">Selected work</h2>
      <p className="work-intro">A few things I’ve been building lately.</p>
      <div className="projects-list">
        {PROJECTS.map((project) => (
          <article key={project.id} className="project-showcase">
            <div className="project-artwork">
              {project.imgs.length ? <img src={project.imgs[0]} alt={`${project.title} project preview`} loading="lazy" decoding="async" /> : <span>{project.title}</span>}
            </div>
            <div className="project-card-body">
              <div className="project-card-heading">
                <div className="project-card-title">{project.mark && <img className="project-mark" src={project.mark} alt="" loading="lazy" decoding="async" />}<h3>{project.title}</h3></div>
              </div>
              <p>{project.blurb}</p>
              <ul className="tags">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <div className="links"><a href={project.link} target="_blank" rel="noreferrer">Source code</a>{project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo</a>}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Graphics() {
  const renderDesign = (design) => (
    <figure className="graphic-card" key={design.id}>
      <div className="graphic-frame"><img src={design.src} alt={design.alt} loading="lazy" decoding="async" /></div>
      <figcaption><h3>{design.title}</h3><span>{design.category}</span></figcaption>
    </figure>
  );
  return (
    <section id="graphics" className="sec graphics">
      <h2 className="sec-title">Graphic design</h2>
      <p className="graphics-intro">A selection of visual identities, campaign concepts and artwork I’ve designed.</p>
      <div className="graphics-rail" role="region" aria-label="Graphic design portfolio">
        <div className="graphics-track">
          <div className="graphics-group">{GRAPHIC_DESIGNS.map(renderDesign)}</div>
          <div className="graphics-group" aria-hidden="true">{GRAPHIC_DESIGNS.map(renderDesign)}</div>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="sec">
      <h2 className="sec-title">Tools I build with</h2>
      <div className="stack">{Object.entries(STACK).map(([g, items]) => (
        <div key={g}><h3>{g}</h3>        <ul className="tags big">{items.map((t) => <li key={t}>{t}</li>)}</ul></div>
      ))}</div>
    </section>
  );
}

function Marquee() {
  const row = [...VIBES, ...VIBES];
  return <div className="marquee" aria-hidden="true"><div>{row.map((v, i) => <span key={i}>{v}</span>)}</div></div>;
}

function Contact() {
  const [s, setS] = useState({ status: 'idle', msg: '' });
  const submit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    setS({ status: 'sending', msg: '' });
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fd) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Something went wrong.');
      e.currentTarget.reset();
      setS({ status: 'ok', msg: 'Message sent. I will reply to your email soon.' });
    } catch (err) {
      setS({ status: 'err', msg: `${err.message} You can also email ${EMAIL} directly.` });
    }
  };
  return (
    <section id="contact" className="sec contact">
      <h2 className="sec-title big">Let's build something people remember.</h2>
      <div className="contact-grid">
        <form onSubmit={submit} noValidate>
          <label>Name<input name="name" required maxLength="80" autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required maxLength="120" autoComplete="email" /></label>
          <label>Project details<textarea name="message" required rows="5" maxLength="2000" /></label>
          <input name="website" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true" />
          <button className="btn" disabled={s.status === 'sending'}>{s.status === 'sending' ? 'Sending…' : 'Send message'}</button>
          {s.msg && <p className={'form-msg ' + s.status} role="status">{s.msg}</p>}
        </form>
        <div className="direct">
          <p>Prefer email?</p>
          <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <p><a href={GITHUB} target="_blank" rel="noreferrer">GitHub ↗</a></p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.body.classList.toggle('loading', !ready);
    return () => document.body.classList.remove('loading');
  }, [ready]);
  useEffect(() => {
    const fontStylesheet = document.createElement('link');
    fontStylesheet.rel = 'stylesheet';
    fontStylesheet.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap';
    fontStylesheet.media = 'print';
    const applyFonts = () => { fontStylesheet.media = 'all'; };
    fontStylesheet.addEventListener('load', applyFonts, { once: true });
    document.head.append(fontStylesheet);
    return () => fontStylesheet.remove();
  }, []);
  return (
    <>
      <div className="starfield" aria-hidden="true" />
      {!ready && <Loader onDone={() => setReady(true)} />}
      <div className={'site' + (ready ? ' ready' : '')}>
        <nav className="nav"><a href="#top" className="logo">SM</a><div><a href="#about">About</a><a href="#work">Work</a><a href="#graphics">Design</a><a href="#skills">Skills</a><a href="#contact">Contact</a></div></nav>
        <main>
          <Hero /><Marquee /><About /><Work /><Graphics /><Skills /><Contact />
        </main>
        <footer className="foot"><span>© Sameer Miya</span><a href="#top">Back to top</a></footer>
      </div>
    </>
  );
}
