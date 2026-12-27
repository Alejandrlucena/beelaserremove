/* =========================================================
   BEE LÁSER REMOVE — capa de experiencia (2027)
   ========================================================= */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const config = window.BEE_SITE || {};
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Trazados vectoriales del logotipo (mismos que la escultura 3D). */
  const BEE_PATH_D = "M130.9 182.7C109.7 157.8 110.5 160.1 116.4 142.5C124.1 119.6 135.7 92.2 137.0 93.7C137.8 94.6 148.6 125.5 154.4 143.9C157.6 153.7 157.9 155.7 157.0 158.5C155.7 162.6 148.1 173.4 140.7 181.7L135.2 187.9L130.9 182.7ZM83.1 154.6C80.9 152.2 80.7 151.5 81.2 143.5C81.9 132.5 85.4 125.0 92.0 120.3C114.7 104.0 123.5 97.2 123.5 96.0C123.5 95.2 120.8 93.1 117.5 91.2C109.0 86.4 105.8 83.2 106.2 79.6C106.6 75.5 109.0 74.9 109.0 78.9C109.0 82.6 111.3 85.1 117.2 88.1C123.2 91.1 127.0 94.9 127.0 97.9C127.0 108.5 112.7 143.6 105.7 150.0C103.7 151.9 95.8 154.8 88.5 156.4C86.0 156.9 85.0 156.6 83.1 154.6ZM176.3 154.2C171.8 152.7 167.1 150.5 165.9 149.5C160.3 144.4 145.0 107.2 145.0 98.6C145.0 94.7 147.0 92.6 155.7 87.6C162.5 83.6 164.2 81.5 163.3 78.2C162.9 76.6 163.2 76.0 164.4 76.0C165.5 76.0 166.0 76.9 166.0 79.3C166.0 83.3 162.2 87.2 153.8 91.9C150.6 93.7 148.0 95.5 148.0 96.0C148.0 96.8 167.9 111.9 178.3 118.9C187.4 125.1 191.0 132.8 191.0 146.4C191.0 151.6 190.6 153.0 188.7 154.8C185.8 157.5 186.2 157.5 176.3 154.2ZM127.5 89.4C116.2 86.5 115.0 84.7 117.9 75.1C119.5 69.8 120.9 67.5 124.0 64.6C126.2 62.6 128.0 60.6 128.0 60.2C128.0 59.7 126.4 58.2 124.4 56.7C121.4 54.6 120.3 54.3 118.4 55.2C115.3 56.7 113.0 55.6 113.0 52.6C113.0 49.1 116.6 48.1 119.4 50.9C120.5 52.0 123.6 54.6 126.3 56.5C134.2 62.4 139.7 61.2 149.5 51.2C152.3 48.4 154.6 48.4 156.0 51.1C157.9 54.5 152.5 58.3 150.5 55.0C149.8 53.8 145.0 56.0 142.9 58.6C141.7 60.1 141.8 60.5 144.0 61.9C146.9 63.8 152.0 69.1 152.0 70.2C152.0 70.7 152.9 73.0 154.1 75.4C158.7 85.2 154.4 89.1 138.6 89.6C133.6 89.8 128.6 89.7 127.5 89.4Z";
  const FRAME_PATH_D = "M65.2 233.8C54.9 216.7 -0.0 118.6 0.2 117.6C0.4 117.0 15.4 90.2 33.5 58.2L66.5 0.1L134.0 0.1L201.5 0.1L234.2 57.9C253.9 92.4 267.0 116.7 267.0 118.2C267.0 119.8 253.8 144.0 234.1 178.6L201.3 236.5L134.2 236.8L67.2 237.0L65.2 233.8Z M230.3 175.5C247.9 144.7 262.3 119.0 262.3 118.4C262.3 117.9 248.0 92.1 230.4 61.2L198.5 5.0L134.0 5.0L69.5 5.0L37.6 61.2C20.0 92.1 5.7 117.8 5.7 118.4C5.8 119.3 64.4 223.1 68.6 229.8L70.1 232.0L134.2 231.8L198.4 231.5L230.3 175.5Z";

  /* ---------- Intro curtain (una vez por sesión) ---------- */

  const runIntro = () => {
    if (reduceMotion || !document.querySelector(".hero") || window.matchMedia("(max-width: 768px), (pointer: coarse)").matches) return;
    try {
      if (sessionStorage.getItem("bee-intro")) return;
      sessionStorage.setItem("bee-intro", "1");
    } catch (e) { /* storage bloqueado: seguimos igual */ }

    const intro = document.createElement("div");
    intro.className = "intro";
    intro.setAttribute("aria-hidden", "true");
    intro.innerHTML = `
      <div class="intro__inner">
        <img class="intro__mark" src="assets/bee-mark.svg" alt="" width="64" height="57">
        <span class="intro__count">0</span>
        <span class="intro__bar"><span></span></span>
      </div>`;
    document.body.appendChild(intro);
    document.documentElement.classList.add("intro-active");

    const count = intro.querySelector(".intro__count");
    const bar = intro.querySelector(".intro__bar span");
    const start = performance.now();
    const duration = 780;

    const tick = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      count.textContent = String(Math.round(eased * 100));
      bar.style.setProperty("--p", eased.toFixed(3));
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        intro.classList.add("is-done");
        document.documentElement.classList.remove("intro-active");
        setTimeout(() => intro.remove(), 1300);
      }
    };
    requestAnimationFrame(tick);
  };

  runIntro();

  /* ---------- Kinetic split headings ---------- */

  const splitHeadings = Array.from(document.querySelectorAll("[data-split]"));

  const splitNode = (node, counter) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
            return;
          }
          const outer = document.createElement("span");
          outer.className = "split-word";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--i", String(counter.i++));
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        splitNode(child, counter);
      }
    });
  };

  if (!reduceMotion && "IntersectionObserver" in window) {
    splitHeadings.forEach((heading) => {
      heading.setAttribute("aria-label", heading.textContent.replace(/\s+/g, " ").trim());
      splitNode(heading, { i: 0 });
    });

    const splitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-split-in", entry.isIntersecting);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    splitHeadings.forEach((h) => splitObserver.observe(h));
  }

  /* ---------- Count-up numbers ---------- */

  const counters = Array.from(document.querySelectorAll("[data-count-to]"));

  if (!reduceMotion && "IntersectionObserver" in window && counters.length) {
    const animateCount = (el) => {
      const to = Number(el.dataset.countTo);
      const from = Number(el.dataset.countFrom || 0);
      const start = performance.now();
      const duration = 1800;
      const step = (now) => {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = String(Math.round(lerp(from, to, eased)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          countObserver.unobserve(entry.target);
          animateCount(entry.target);
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach((el) => {
      el.textContent = el.dataset.countFrom || "0";
      countObserver.observe(el);
    });
  }

  /* ---------- Láser lab ---------- */

  const initLab = () => {
    const stage = document.querySelector("[data-lab]");
    const inkCanvas = stage?.querySelector("[data-lab-canvas]");
    if (!stage || !inkCanvas) return;

    const section = stage.closest(".lab");
    const frame = stage.querySelector(".lab__frame");
    const hint = stage.querySelector("[data-lab-hint]");
    const percentEl = document.querySelector("[data-lab-percent]");
    const pulsesEl = document.querySelector("[data-lab-pulses]");
    const meter = document.querySelector("[data-lab-meter]");
    const resetBtn = stage.querySelector("[data-lab-reset]");

    const hintText = hint?.querySelector("span:last-child");
    if (hintText) hintText.textContent = finePointer ? "Pasa el láser por encima" : "Desliza el dedo para borrar";

    /* Capas: piel → tinta → rojez → blanqueo → láser */
    const makeLayer = (cls, z, blend) => {
      const c = document.createElement("canvas");
      c.className = `lab__canvas ${cls}`;
      c.setAttribute("aria-hidden", "true");
      c.style.pointerEvents = "none";
      c.style.zIndex = String(z);
      if (blend) c.style.mixBlendMode = blend;
      return c;
    };

    const skinCanvas = makeLayer("lab__canvas--skin", 0);
    const redCanvas = makeLayer("lab__canvas--red", 2, "multiply");
    const frostCanvas = makeLayer("lab__canvas--frost", 3);
    const fxCanvas = makeLayer("lab__canvas--fx", 4);
    frame.insertBefore(skinCanvas, inkCanvas);
    inkCanvas.after(redCanvas, frostCanvas, fxCanvas);
    inkCanvas.style.zIndex = "1";
    inkCanvas.style.mixBlendMode = "multiply";

    const skin = skinCanvas.getContext("2d");
    const ink = inkCanvas.getContext("2d", { willReadFrequently: true });
    const red = redCanvas.getContext("2d");
    const frost = frostCanvas.getContext("2d");
    const fx = fxCanvas.getContext("2d");
    const layers = [skinCanvas, inkCanvas, redCanvas, frostCanvas, fxCanvas];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let spot = 20;
    let baseline = 1;
    let pulses = 0;
    let lastPoint = null;
    const pointer = { x: -999, y: -999, active: false };
    let flashes = [];
    let running = false;
    let visible = false;
    let measureTimer = 0;
    let complete = false;
    let lastTime = 0;
    let frostUntil = 0;
    let redUntil = 0;
    let session = 1;
    const treated = document.createElement("canvas");
    const sessionBtn = stage.querySelector("[data-lab-session]");
    const sessionEl = stage.querySelector("[data-lab-session-num]");

    const rnd = (a, b) => a + Math.random() * (b - a);
    const frostTmp = document.createElement("canvas");

    /* ---------- Piel (procedural) ---------- */

    const paintSkin = () => {
      const w = width;
      const h = height;
      skin.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Volumen de antebrazo: sombreado cilíndrico
      const base = skin.createLinearGradient(0, 0, 0, h);
      base.addColorStop(0, "#a8704f");
      base.addColorStop(0.16, "#cf9877");
      base.addColorStop(0.42, "#e4b394");
      base.addColorStop(0.6, "#e7b898");
      base.addColorStop(0.84, "#cd9575");
      base.addColorStop(1, "#9c6446");
      skin.fillStyle = base;
      skin.fillRect(0, 0, w, h);

      // Variación de tono (subsuperficie, venas muy suaves)
      for (let i = 0; i < 16; i += 1) {
        const x = rnd(0, w);
        const y = rnd(h * 0.1, h * 0.9);
        const r = rnd(60, 180);
        const g = skin.createRadialGradient(x, y, 0, x, y, r);
        const warm = Math.random() > 0.35;
        g.addColorStop(0, warm ? "rgba(214,120,100,0.07)" : "rgba(120,130,150,0.045)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        skin.fillStyle = g;
        skin.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // Líneas cutáneas (microrelieve en rombos)
      skin.lineWidth = 0.6;
      [-0.5, 0.42].forEach((ang, fam) => {
        const step = fam ? 11 : 8.5;
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const diag = Math.hypot(w, h);
        for (let d = -diag; d < diag; d += step + rnd(-2, 2)) {
          skin.strokeStyle = `rgba(112,58,38,${rnd(0.035, 0.075).toFixed(3)})`;
          skin.beginPath();
          for (let t = -diag; t <= diag; t += 14) {
            const wob = Math.sin(t * 0.05 + d) * 1.4;
            const x = w / 2 + cos * t - sin * (d + wob);
            const y = h / 2 + sin * t + cos * (d + wob);
            if (t === -diag) skin.moveTo(x, y);
            else skin.lineTo(x, y);
          }
          skin.stroke();
        }
      });

      // Grano de piel a nivel de píxel
      const W = skinCanvas.width;
      const H = skinCanvas.height;
      const img = skin.getImageData(0, 0, W, H);
      const px = img.data;
      for (let i = 0; i < px.length; i += 4) {
        const n = (Math.random() - 0.5) * 9;
        px[i] += n;
        px[i + 1] += n * 0.92;
        px[i + 2] += n * 0.85;
      }
      skin.putImageData(img, 0, 0);
      skin.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Poros
      const pores = Math.round((w * h) / 70);
      for (let i = 0; i < pores; i += 1) {
        const x = rnd(0, w);
        const y = rnd(0, h);
        const r = rnd(0.35, 1);
        skin.fillStyle = `rgba(105,52,34,${rnd(0.08, 0.22).toFixed(3)})`;
        skin.beginPath();
        skin.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
        skin.fill();
        skin.fillStyle = "rgba(255,232,214,0.07)";
        skin.beginPath();
        skin.arc(x - 0.5, y - 0.6, r * 0.6, 0, Math.PI * 2);
        skin.fill();
      }

      // Vello fino, siguiendo la dirección del antebrazo
      for (let i = 0; i < Math.round((w * h) / 4200); i += 1) {
        const x = rnd(0, w);
        const y = rnd(0, h);
        const len = rnd(7, 18);
        const a = rnd(-0.15, 0.45);
        skin.strokeStyle = `rgba(78,48,32,${rnd(0.12, 0.28).toFixed(3)})`;
        skin.lineWidth = rnd(0.35, 0.6);
        skin.beginPath();
        skin.moveTo(x, y);
        skin.quadraticCurveTo(
          x + Math.cos(a) * len * 0.5,
          y + Math.sin(a) * len * 0.5 - 1.6,
          x + Math.cos(a) * len,
          y + Math.sin(a) * len
        );
        skin.stroke();
      }

      // Pecas
      for (let i = 0; i < 5; i += 1) {
        const x = rnd(w * 0.05, w * 0.95);
        const y = rnd(h * 0.1, h * 0.9);
        const r = rnd(1.2, 2.6);
        const g = skin.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(130,72,44,0.32)");
        g.addColorStop(1, "rgba(130,72,44,0)");
        skin.fillStyle = g;
        skin.beginPath();
        skin.arc(x, y, r, 0, Math.PI * 2);
        skin.fill();
      }

      // Brillo especular suave
      const sheen = skin.createRadialGradient(w * 0.32, h * 0.34, 0, w * 0.32, h * 0.34, w * 0.6);
      sheen.addColorStop(0, "rgba(255,242,230,0.13)");
      sheen.addColorStop(1, "rgba(255,242,230,0)");
      skin.fillStyle = sheen;
      skin.fillRect(0, 0, w, h);
    };

    /* ---------- Tatuaje: logo en blackwork con dotwork ---------- */

    const SQ3 = Math.sqrt(3);
    const hexDist = (x, y) => Math.max(Math.abs(y) / (SQ3 / 2), Math.abs(x) + Math.abs(y) / SQ3);

    const drawTattoo = () => {
      const w = width;
      const h = height;
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min((0.9 * w) / 4, (0.86 * h) / 3.5);
      const k = R / 133.5;

      // Arte en una capa aparte para poder "difuminarlo" dentro de la piel
      const art = document.createElement("canvas");
      art.width = inkCanvas.width;
      art.height = inkCanvas.height;
      const a = art.getContext("2d");
      a.setTransform(dpr, 0, 0, dpr, 0, 0);
      const INK = "#121a22";
      a.fillStyle = INK;
      a.strokeStyle = INK;
      a.lineCap = "round";

      // Dotwork: degradado de puntos alrededor del hexágono
      let placed = 0;
      const target = Math.round(11000 * (R / 120) ** 2);
      let guard = 0;
      while (placed < target && guard < target * 8) {
        guard += 1;
        const x = rnd(-2.2 * R, 2.2 * R);
        const y = rnd(-2 * R, 2 * R);
        const u = hexDist(x, y) / R;
        if (u < 1.07 || u > 1.8) continue;
        const f = Math.pow(1 - (u - 1.07) / 0.73, 2.2);
        if (Math.random() > f) continue;
        a.globalAlpha = rnd(0.55, 1);
        a.beginPath();
        a.arc(cx + x, cy + y, rnd(0.45, 1.05) * (R / 120), 0, Math.PI * 2);
        a.fill();
        placed += 1;
      }
      a.globalAlpha = 1;

      // Hexágono exterior punteado + geometría fina
      const outer = 1.9 * R;
      const verts = [];
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        verts.push([cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer]);
      }
      for (let i = 0; i < 6; i += 1) {
        const [x1, y1] = verts[i];
        const [x2, y2] = verts[(i + 1) % 6];
        const len = Math.hypot(x2 - x1, y2 - y1);
        const n = Math.round(len / (5.2 * (R / 120)));
        for (let j = 0; j <= n; j += 1) {
          const t = j / n;
          a.beginPath();
          a.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 0.85 * (R / 120), 0, Math.PI * 2);
          a.fill();
        }
      }
      a.lineWidth = 0.9 * (R / 120);
      verts.forEach(([x, y], i) => {
        const ang = (i / 6) * Math.PI * 2;
        a.beginPath();
        a.moveTo(cx + Math.cos(ang) * R * 1.04, cy + Math.sin(ang) * R * 1.04);
        a.lineTo(x, y);
        a.stroke();
        a.beginPath();
        a.arc(x, y, 2.6 * (R / 120), 0, Math.PI * 2);
        a.fill();
      });

      // Logo: marco hexagonal + abeja (relleno sólido)
      a.save();
      a.translate(cx - 133.5 * k, cy - 118.5 * k);
      a.scale(k, k);
      a.fill(new Path2D(FRAME_PATH_D), "evenodd");
      const bk = 0.7;
      a.translate(133.5 * (1 - bk), 118.5 * (1 - bk) + 4);
      a.scale(bk, bk);
      a.fill(new Path2D(BEE_PATH_D));
      a.restore();

      // Composición en la "piel": halo de tinta migrada + trazo principal
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.globalCompositeOperation = "source-over";
      ink.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
      ink.filter = `blur(${(3.2 * dpr).toFixed(1)}px)`;
      ink.globalAlpha = 0.2;
      ink.drawImage(art, 0, 0);
      ink.filter = `blur(${(0.55 * dpr).toFixed(2)}px)`;
      ink.globalAlpha = 0.9;
      ink.drawImage(art, 0, 0);
      ink.filter = "none";
      ink.globalAlpha = 1;

      // Saturación irregular de un tatuaje cicatrizado
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 2600; i += 1) {
        ink.fillStyle = `rgba(0,0,0,${rnd(0.05, 0.16).toFixed(3)})`;
        ink.beginPath();
        ink.arc(cx + rnd(-2.3 * R, 2.3 * R), cy + rnd(-2 * R, 2 * R), rnd(0.6, 2.4), 0, Math.PI * 2);
        ink.fill();
      }
      ink.globalCompositeOperation = "source-over";

      measure(true);
    };

    /* ---------- Medición ---------- */

    const measure = (setBaseline = false) => {
      if (!inkCanvas.width || !inkCanvas.height) return;
      let data;
      try {
        data = ink.getImageData(0, 0, inkCanvas.width, inkCanvas.height).data;
      } catch (e) {
        return;
      }
      let sum = 0;
      for (let i = 3; i < data.length; i += 24) sum += data[i];
      if (setBaseline) {
        baseline = Math.max(sum, 1);
        complete = false;
        section?.classList.remove("is-complete");
      }
      const pct = clamp(Math.round((1 - sum / baseline) * 100), 0, 100);
      if (percentEl) percentEl.textContent = String(pct);
      if (meter) meter.style.setProperty("--p", (pct / 100).toFixed(3));
      if (pct >= 90 && !complete) {
        complete = true;
        section?.classList.add("is-complete");
      }
    };

    const scheduleMeasure = () => {
      if (measureTimer) return;
      measureTimer = window.setTimeout(() => {
        measureTimer = 0;
        measure();
      }, 160);
    };

    const clearReactions = () => {
      [red, frost, fx].forEach((c) => {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
      });
      flashes = [];
    };

    const resize = () => {
      // Tamaño de maquetación (ignora transformaciones de la animación de scroll)
      const w = inkCanvas.clientWidth;
      const h = inkCanvas.clientHeight;
      if (!w || !h) return;
      if (Math.abs(w - width) < 2 && Math.abs(h - height) < 2) return;
      if (width && pulses > 0 && Math.abs(w - width) < 40 && Math.abs(h - height) < 40) return;
      width = w;
      height = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      spot = Math.max(12, Math.min(w, h) * 0.04);
      [...layers, treated].forEach((c) => {
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
      });
      paintSkin();
      clearReactions();
      drawTattoo();
    };

    /* ---------- Pulso láser ---------- */

    const zap = (x, y) => {
      const r = spot;

      // 1) Frosting: blanqueo inmediato SOLO donde hay pigmento (se calcula antes de fragmentar)
      {
        const size = Math.ceil(r * 2.4 * dpr);
        const tmp = frostTmp;
        if (tmp.width !== size) {
          tmp.width = size;
          tmp.height = size;
        }
        const t = tmp.getContext("2d");
        t.setTransform(1, 0, 0, 1, 0, 0);
        t.globalCompositeOperation = "source-over";
        t.clearRect(0, 0, size, size);
        const c = size / 2;
        const fg = t.createRadialGradient(c, c, 0, c, c, r * dpr);
        fg.addColorStop(0, "rgba(252,250,247,0.95)");
        fg.addColorStop(0.65, "rgba(246,242,236,0.75)");
        fg.addColorStop(1, "rgba(246,242,236,0)");
        t.fillStyle = fg;
        t.fillRect(0, 0, size, size);
        // Microburbujas (aspecto granulado del frosting)
        for (let i = 0; i < 40; i += 1) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.sqrt(Math.random()) * r * 0.95 * dpr;
          t.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9).toFixed(2)})`;
          t.beginPath();
          t.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, rnd(0.5, 1.4) * dpr, 0, Math.PI * 2);
          t.fill();
        }
        // Máscara con la tinta presente
        t.globalCompositeOperation = "destination-in";
        t.drawImage(inkCanvas, x * dpr - c, y * dpr - c, size, size, 0, 0, size, size);
        frost.setTransform(1, 0, 0, 1, 0, 0);
        frost.drawImage(tmp, x * dpr - c, y * dpr - c);
      }

      // 2) Fragmentación: aclarado + granulado (no un borrado limpio)
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.globalCompositeOperation = "destination-out";
      const g = ink.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,0.2)");
      g.addColorStop(0.7, "rgba(0,0,0,0.12)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ink.fillStyle = g;
      ink.beginPath();
      ink.arc(x, y, r, 0, Math.PI * 2);
      ink.fill();
      for (let i = 0; i < 40; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * r * 0.9;
        ink.fillStyle = `rgba(0,0,0,${rnd(0.2, 0.55).toFixed(3)})`;
        ink.beginPath();
        ink.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(0.5, 1.8), 0, Math.PI * 2);
        ink.fill();
      }
      ink.globalCompositeOperation = "source-over";

      // Zona tratada en esta sesión (el cuerpo eliminará estos fragmentos)
      {
        const tc = treated.getContext("2d");
        tc.setTransform(dpr, 0, 0, dpr, 0, 0);
        const tg = tc.createRadialGradient(x, y, 0, x, y, r * 1.05);
        tg.addColorStop(0, "rgba(0,0,0,0.5)");
        tg.addColorStop(1, "rgba(0,0,0,0)");
        tc.fillStyle = tg;
        tc.beginPath();
        tc.arc(x, y, r * 1.05, 0, Math.PI * 2);
        tc.fill();
      }

      // 3) Eritema: rojez difusa alrededor de la zona tratada (desaparece despacio)
      red.setTransform(dpr, 0, 0, dpr, 0, 0);
      const er = red.createRadialGradient(x, y, 0, x, y, r * 2.2);
      er.addColorStop(0, "rgba(214,100,90,0.1)");
      er.addColorStop(1, "rgba(214,100,90,0)");
      red.fillStyle = er;
      red.beginPath();
      red.arc(x, y, r * 2.2, 0, Math.PI * 2);
      red.fill();

      // 4) Destello del impacto
      const bornAt = performance.now();
      flashes.push({ x, y, born: bornAt });
      frostUntil = bornAt + 6000;
      redUntil = bornAt + 20000;

      pulses += 1;
      if (pulsesEl) pulsesEl.textContent = pulses.toLocaleString("es-ES");
      scheduleMeasure();
    };

    // Impactos solapados ~20 % (como en un tratamiento real)
    const fireAlong = (x, y) => {
      if (!lastPoint) {
        zap(x, y);
        lastPoint = { x, y };
        return;
      }
      const dx = x - lastPoint.x;
      const dy = y - lastPoint.y;
      const dist = Math.hypot(dx, dy);
      const step = spot * 1.55;
      if (dist < step) return;
      const n = Math.min(Math.floor(dist / step), 30);
      for (let i = 1; i <= n; i += 1) {
        zap(lastPoint.x + (dx * i) / n, lastPoint.y + (dy * i) / n);
      }
      lastPoint = { x: lastPoint.x + (dx * n) / Math.max(n, 1), y: lastPoint.y + (dy * n) / Math.max(n, 1) };
      lastPoint = { x, y };
    };

    /* ---------- Bucle de render ---------- */

    const fade = (ctx, amount) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${amount.toFixed(4)})`;
      ctx.fillRect(0, 0, inkCanvas.width, inkCanvas.height);
      ctx.globalCompositeOperation = "source-over";
    };

    const render = (time) => {
      if (!running) return;
      const dt = lastTime ? Math.min(time - lastTime, 64) : 16;
      lastTime = time;

      // Blanqueo: ~4 s · Rojez: ~14 s
      const now = performance.now();
      if (now < frostUntil) fade(frost, 0.012 * (dt / 16));
      else if (frostUntil) { frost.setTransform(1, 0, 0, 1, 0, 0); frost.clearRect(0, 0, inkCanvas.width, inkCanvas.height); frostUntil = 0; }
      if (now < redUntil) fade(red, 0.0032 * (dt / 16));
      else if (redUntil) { red.setTransform(1, 0, 0, 1, 0, 0); red.clearRect(0, 0, inkCanvas.width, inkCanvas.height); redUntil = 0; }

      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx.clearRect(0, 0, width, height);

      flashes = flashes.filter((f) => now - f.born < 140);
      flashes.forEach((f) => {
        const k = 1 - (now - f.born) / 140;
        const fl = fx.createRadialGradient(f.x, f.y, 0, f.x, f.y, spot * 1.3);
        fl.addColorStop(0, `rgba(255,255,255,${(0.85 * k).toFixed(3)})`);
        fl.addColorStop(0.35, `rgba(225,240,255,${(0.35 * k).toFixed(3)})`);
        fl.addColorStop(1, "rgba(225,240,255,0)");
        fx.fillStyle = fl;
        fx.beginPath();
        fx.arc(f.x, f.y, spot * 1.3, 0, Math.PI * 2);
        fx.fill();
      });

      // Haz guía (diodo rojo del aplicador) + diámetro del spot
      if (pointer.active) {
        const { x, y } = pointer;
        const aim = fx.createRadialGradient(x, y, 0, x, y, spot * 0.9);
        aim.addColorStop(0, "rgba(255,40,30,0.55)");
        aim.addColorStop(0.18, "rgba(255,40,30,0.22)");
        aim.addColorStop(1, "rgba(255,40,30,0)");
        fx.fillStyle = aim;
        fx.beginPath();
        fx.arc(x, y, spot * 0.9, 0, Math.PI * 2);
        fx.fill();

        fx.strokeStyle = "rgba(255,255,255,0.32)";
        fx.lineWidth = 1;
        fx.setLineDash([2, 3]);
        fx.beginPath();
        fx.arc(x, y, spot, 0, Math.PI * 2);
        fx.stroke();
        fx.setLineDash([]);

        fx.fillStyle = "#ff3b2f";
        fx.shadowColor = "rgba(255,40,30,0.9)";
        fx.shadowBlur = 8;
        fx.beginPath();
        fx.arc(x, y, 1.8, 0, Math.PI * 2);
        fx.fill();
        fx.shadowBlur = 0;
      }

      requestAnimationFrame(render);
    };

    const start = () => {
      if (running) return;
      running = true;
      lastTime = 0;
      requestAnimationFrame(render);
    };

    const stop = () => {
      running = false;
    };

    const localPoint = (event) => {
      if (!width) {
        resize();
        start();
      }
      const rect = inkCanvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * width,
        y: ((event.clientY - rect.top) / rect.height) * height
      };
    };

    let pressing = false;

    inkCanvas.addEventListener("pointerenter", (event) => {
      pointer.active = true;
      lastPoint = null;
      hint?.classList.add("is-hidden");
      Object.assign(pointer, localPoint(event));
    });

    inkCanvas.addEventListener("pointerleave", () => {
      measure();
      pointer.active = false;
      pressing = false;
      lastPoint = null;
    });

    inkCanvas.addEventListener("pointerdown", (event) => {
      pressing = true;
      pointer.active = true;
      hint?.classList.add("is-hidden");
      inkCanvas.setPointerCapture?.(event.pointerId);
      const p = localPoint(event);
      Object.assign(pointer, p);
      lastPoint = null;
      fireAlong(p.x, p.y);
    });

    inkCanvas.addEventListener("pointermove", (event) => {
      const p = localPoint(event);
      Object.assign(pointer, p);
      pointer.active = true;
      // Ratón: dispara al pasar por encima. Táctil/lápiz: al arrastrar.
      if (event.pointerType === "mouse" || pressing) fireAlong(p.x, p.y);
    });

    const release = () => {
      pressing = false;
      lastPoint = null;
      measure();
    };
    inkCanvas.addEventListener("pointerup", (event) => {
      release();
      if (event.pointerType !== "mouse") pointer.active = false;
    });
    inkCanvas.addEventListener("pointercancel", release);

    const setSessionUI = () => {
      if (sessionEl) sessionEl.textContent = String(session);
      const healNum = stage.querySelector("[data-lab-heal-num]");
      if (healNum) healNum.textContent = String(session);
    };

    const nextSession = () => {
      if (!width) return;
      // Entre sesiones el sistema linfático elimina el pigmento fragmentado
      const tc = treated;
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.globalCompositeOperation = "destination-out";
      ink.globalAlpha = 0.9;
      ink.drawImage(tc, 0, 0);
      ink.globalAlpha = 1;
      ink.globalCompositeOperation = "source-over";
      // Ligero difuminado de lo que queda (tinta más tenue y menos definida)
      const copy = document.createElement("canvas");
      copy.width = inkCanvas.width;
      copy.height = inkCanvas.height;
      copy.getContext("2d").drawImage(inkCanvas, 0, 0);
      ink.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
      ink.filter = `blur(${(0.5 * dpr).toFixed(2)}px)`;
      ink.drawImage(copy, 0, 0);
      ink.filter = "none";
      tc.getContext("2d").clearRect(0, 0, tc.width, tc.height);
      clearReactions();
      frostUntil = 0;
      redUntil = 0;
      session += 1;
      setSessionUI();
      frame.classList.remove("is-healing");
      void frame.offsetWidth;
      frame.classList.add("is-healing");
      measure();
    };

    sessionBtn?.addEventListener("click", nextSession);

    resetBtn?.addEventListener("click", () => {
      pulses = 0;
      session = 1;
      setSessionUI();
      if (pulsesEl) pulsesEl.textContent = "0";
      treated.getContext("2d").clearRect(0, 0, treated.width, treated.height);
      clearReactions();
      drawTattoo();
      hint?.classList.remove("is-hidden");
    });

    // Inicialización perezosa: dibuja cuando la sección se acerca.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible) {
            resize();
            start();
          } else {
            stop();
          }
        });
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(frame);

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => visible && resize()).observe(frame);
    }
  };

  initLab();

  /* ---------- Floating WhatsApp ---------- */

  const initFab = () => {
    const number = (config.whatsapp || "").replace(/[^\d]/g, "");
    if (!number) return;
    const message = config.whatsappMessage || "Hola, me gustaría información sobre vuestros tratamientos.";

    const fab = document.createElement("a");
    fab.className = "fab";
    fab.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    fab.target = "_blank";
    fab.rel = "noopener";
    fab.setAttribute("aria-label", "Escríbenos por WhatsApp");
    fab.setAttribute("data-magnetic", "");
    fab.innerHTML = `
      <span class="fab__text">Pide tu valoración</span>
      <span class="fab__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
      </span>`;
    document.body.appendChild(fab);

    const hero = document.querySelector(".hero");
    const contact = document.querySelector("#contacto");
    const footer = document.querySelector(".site-footer");
    let pastHero = false;
    let nearEnd = false;

    const update = () => fab.classList.toggle("is-visible", pastHero && !nearEnd);

    if ("IntersectionObserver" in window) {
      if (hero) {
        new IntersectionObserver(([e]) => {
          pastHero = !e.isIntersecting;
          update();
        }, { threshold: 0.15 }).observe(hero);
      }
      const endObserver = new IntersectionObserver((entries) => {
        nearEnd = entries.some((e) => e.isIntersecting);
        update();
      }, { threshold: 0.25 });
      [contact, footer].forEach((el) => el && endObserver.observe(el));
    }
  };

  initFab();

  /* ---------- Spotlight on dark sections ---------- */

  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".section--dark, .site-footer").forEach((section) => {
      const light = document.createElement("div");
      light.className = "spotlight";
      light.setAttribute("aria-hidden", "true");
      section.prepend(light);
      section.addEventListener("pointermove", (event) => {
        const rect = section.getBoundingClientRect();
        section.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        section.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */

  if (finePointer && !reduceMotion) {
    const magnets = document.querySelectorAll(".button, .header-cta, .lab__reset, [data-magnetic]");
    magnets.forEach((el) => {
      el.style.transition = `${getComputedStyle(el).transition}, translate 0.5s cubic-bezier(0.16, 1, 0.3, 1)`;
      el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        el.style.translate = `${(x * 0.22).toFixed(1)}px ${(y * 0.32).toFixed(1)}px`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.translate = "0 0";
      });
    });
  }

  /* ---------- Custom cursor ---------- */

  if (finePointer && !reduceMotion) {
    const ring = document.createElement("div");
    ring.className = "cursor";
    ring.setAttribute("aria-hidden", "true");
    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };
    let shown = false;

    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!shown) {
        shown = true;
        current.x = target.x;
        current.y = target.y;
        document.documentElement.classList.add("has-cursor");
      }

      const el = event.target instanceof Element ? event.target : null;
      const overLab = el?.closest(".lab__canvas");
      const onDark = el?.closest(".section--dark, .site-footer, .marquee, .mobile-menu");
      const interactive = el?.closest("a, button, summary");

      ring.classList.toggle("is-hidden", Boolean(overLab));
      dot.classList.toggle("is-hidden", Boolean(overLab));
      ring.classList.toggle("on-dark", Boolean(onDark));
      dot.classList.toggle("on-dark", Boolean(onDark));
      ring.classList.toggle("is-hover", Boolean(interactive));
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      ring.classList.add("is-hidden");
      dot.classList.add("is-hidden");
    });
    document.addEventListener("pointerenter", () => {
      ring.classList.remove("is-hidden");
      dot.classList.remove("is-hidden");
    });

    const loop = () => {
      current.x = lerp(current.x, target.x, 0.18);
      current.y = lerp(current.y, target.y, 0.18);
      ring.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Marquee reacts to scroll velocity ---------- */

  const track = document.querySelector(".marquee__track");
  if (track && !reduceMotion && track.getAnimations) {
    let lastY = window.scrollY;
    let velocity = 0;
    let rate = 1;

    const loop = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      velocity = lerp(velocity, delta, 0.12);
      const targetRate = clamp(1 + velocity * 0.35, -6, 8);
      rate = lerp(rate, targetRate, 0.1);
      const anim = track.getAnimations()[0];
      if (anim && Math.abs(anim.playbackRate - rate) > 0.01) anim.playbackRate = rate;
      track.style.setProperty("--skew", `${clamp(-velocity * 0.25, -10, 10).toFixed(2)}deg`);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Visual generativo por tratamiento ---------- */

  const initTreatmentVisuals = () => {
    const items = Array.from(document.querySelectorAll(".treatment"));
    if (!items.length) return;

    const captions = ["Fragmentación del pigmento", "Pigmento cosmético", "Colágeno y textura", "Carbón activo + luz"];
    const rand = (a, b) => a + Math.random() * (b - a);
    const visuals = [];

    items.forEach((item, index) => {
      const inner = item.querySelector(".treatment__panel-inner");
      if (!inner) return;
      const box = document.createElement("div");
      box.className = "treatment__visual";
      box.setAttribute("aria-hidden", "true");
      box.innerHTML = `<canvas></canvas><span class="treatment__visual-cap"><span>0${index + 1}</span>${captions[index] || ""}</span>`;
      inner.appendChild(box);
      const canvas = box.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      visuals.push({ item, box, canvas, ctx, mode: index % 4, w: 0, h: 0, state: null });
    });

    const setup = (v) => {
      const w = v.canvas.clientWidth;
      const h = v.canvas.clientHeight;
      if (!w || !h) return false;
      if (w === v.w && h === v.h && v.state) return true;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      v.canvas.width = Math.round(w * dpr);
      v.canvas.height = Math.round(h * dpr);
      v.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      v.w = w;
      v.h = h;
      v.state = createState(v.mode, w, h);
      return true;
    };

    const createState = (mode, w, h) => {
      if (mode === 0) {
        // Mancha de tinta formada por partículas
        const dots = [];
        for (let i = 0; i < 520; i += 1) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.sqrt(Math.random());
          const wobble = 1 + Math.sin(a * 3) * 0.18 + Math.sin(a * 5 + 1) * 0.08;
          dots.push({
            hx: w / 2 + Math.cos(a) * r * w * 0.3 * wobble,
            hy: h / 2 + Math.sin(a) * r * h * 0.34 * wobble,
            s: rand(1.2, 2.8),
            hit: -1,
            vx: 0,
            vy: 0
          });
        }
        return { dots };
      }
      if (mode === 1) {
        // Ceja de micropigmentación: trazos tipo pelo
        const hairs = [];
        for (let i = 0; i < 90; i += 1) {
          const t = i / 89;
          const x = w * (0.16 + t * 0.68);
          const arch = Math.sin(Math.min(t * 1.35, 1) * Math.PI) * h * 0.16;
          const thick = (1 - Math.abs(t - 0.35)) * h * 0.13;
          hairs.push({
            x: x + rand(-4, 4),
            y: h * 0.62 - arch + rand(-thick, thick) * 0.6,
            len: rand(10, 20) * (1 - t * 0.35),
            ang: -0.5 - t * 0.9 + rand(-0.15, 0.15),
            t
          });
        }
        return { hairs };
      }
      if (mode === 2) {
        // Piel en trazo crema, láser fraccionado disparo a disparo y regeneración de colágeno
        let seed = 20271;
        const rnd = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        const r = (a, b) => a + rnd() * (b - a);
        const cols = Math.max(4, Math.round(w / 68));
        const rows = 3;
        const tw = w / cols;
        const th = h / rows;
        const grid = [];
        const tiles = [];
        for (let row = 0; row < rows; row += 1) {
          grid.push([]);
          for (let k = 0; k < cols; k += 1) {
            const col = row % 2 ? cols - 1 - k : k;
            tiles.push({ x: col * tw, y: row * th, col, row, heal: 0 });
          }
        }
        const step = 0.42 / tiles.length;
        tiles.forEach((tl, i) => {
          tl.ts = 0.08 + i * step;
          grid[tl.row][tl.col] = tl;
          tl.dots = [];
          for (let y = tl.y + 6; y < tl.y + th - 3; y += 9) {
            for (let x = tl.x + 6; x < tl.x + tw - 3; x += 9) tl.dots.push([x, y]);
          }
        });
        const tileOf = (x, y) =>
          grid[clamp(Math.floor(y / th), 0, rows - 1)][clamp(Math.floor(x / tw), 0, cols - 1)];
        const relief = [];
        for (let i = 0; i < 380; i += 1) {
          const x = r(0, w);
          const y = r(0, h);
          const ang = (rnd() > 0.5 ? 0.62 : -0.62) + r(-0.18, 0.18);
          const len = r(5, 12);
          relief.push({ x, y, dx: Math.cos(ang) * len, dy: Math.sin(ang) * len, tl: tileOf(x, y) });
        }
        const pores = [];
        for (let i = 0; i < 190; i += 1) {
          const x = r(0, w);
          const y = r(0, h);
          pores.push({ x, y, pr: r(0.7, 1.8), tl: tileOf(x, y) });
        }
        const wrinkles = [
          [h * 0.38, w * 0.03, w * 0.97, 7, 1],
          [h * 0.63, w * 0.16, w * 0.8, 5, 0.75],
          [h * 0.18, w * 0.44, w * 0.94, 4, 0.55]
        ].map(([y0, x0, x1, amp, depth]) => {
          const pts = [];
          for (let x = x0; x <= x1; x += 5) {
            const k = (x - x0) / (x1 - x0);
            const wave = Math.sin(k * Math.PI * 1.4 + 0.4) * amp + Math.sin(x * 0.09) * 0.8;
            pts.push({ x, y0, wave, taper: Math.pow(Math.sin(Math.PI * k), 0.6), tl: tileOf(x, y0 + wave) });
          }
          return { pts, depth };
        });
        // Colágeno nuevo: haces de fibras paralelas, ligeramente onduladas
        const fibers = [];
        const lanes = 15;
        for (let i = 0; i < lanes; i += 1) {
          const y = 12 + (i / (lanes - 1)) * (h - 24);
          let x = r(-30, 10);
          while (x < w) {
            const len = r(70, 150);
            fibers.push({ x, y: y + r(-3, 3), len, phase: r(0, 6), amp: r(1, 2.4), tl: tileOf(clamp(x, 0, w - 1), y) });
            x += len + r(8, 22);
          }
        }
        return { tiles, step, relief, pores, wrinkles, fibers };
      }
      const dust = [];
      for (let i = 0; i < 900; i += 1) {
        dust.push({ x: Math.random() * w, y: Math.random() * h, s: rand(0.6, 1.8), o: rand(0.4, 0.95) });
      }
      return { dust };
    };

    const cream = (a) => `rgba(243,229,201,${a.toFixed(3)})`;
    const laser = (a) => `rgba(157,245,180,${a.toFixed(3)})`;

    const draw = (v, time) => {
      const { ctx, w, h, state } = v;
      const t = time * 0.001;
      ctx.clearRect(0, 0, w, h);

      if (v.mode === 0) {
        const cycle = 5.2;
        const p = (t % cycle) / cycle;
        const beamX = -20 + p * 1.6 * (w + 40);
        state.dots.forEach((d) => {
          if (d.hit < 0 && p <= 0.72 && beamX > d.hx) {
            d.hit = t;
            const a = Math.random() * Math.PI * 2;
            d.vx = Math.cos(a) * rand(4, 16);
            d.vy = Math.sin(a) * rand(4, 16);
          }
          if (p > 0.72 && d.hit >= 0) d.hit = -1;
          let x = d.hx;
          let y = d.hy;
          let alpha = 0.9;
          let size = d.s;
          if (d.hit >= 0) {
            const k = Math.min((t - d.hit) / 1.6, 1);
            const e = 1 - Math.pow(1 - k, 3);
            x += d.vx * e;
            y += d.vy * e;
            alpha = 0.9 * (1 - k);
            size = d.s * (1 - k * 0.7);
            // Fragmentos diminutos
            for (let j = 0; j < 2; j += 1) {
              ctx.fillStyle = cream(alpha * 0.6);
              ctx.fillRect(x + (j ? 3 : -3) * e, y + (j ? -2 : 2) * e, size * 0.5, size * 0.5);
            }
          } else if (p > 0.72) {
            alpha = 0.9 * Math.min((p - 0.72) / 0.15, 1);
          }
          ctx.fillStyle = cream(alpha);
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        });
        if (beamX > 0 && beamX < w) {
          const g = ctx.createLinearGradient(beamX - 30, 0, beamX + 4, 0);
          g.addColorStop(0, laser(0));
          g.addColorStop(1, laser(0.35));
          ctx.fillStyle = g;
          ctx.fillRect(beamX - 30, 0, 34, h);
          ctx.fillStyle = laser(0.95);
          ctx.fillRect(beamX, 0, 1.5, h);
        }
      } else if (v.mode === 1) {
        const scan = (t * 0.35) % 1.4;
        state.hairs.forEach((hr) => {
          const dist = scan - hr.t;
          const fade = dist > 0 && dist < 1 ? 0.25 + (1 - Math.min(dist * 2.2, 1)) * 0.1 : 1;
          const alpha = (dist > 0 ? Math.max(0.18, 1 - dist * 2.4) : 0.85) * fade;
          ctx.strokeStyle = cream(Math.min(alpha, 0.85));
          ctx.lineWidth = 1.3;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hr.x, hr.y);
          ctx.quadraticCurveTo(
            hr.x + Math.cos(hr.ang) * hr.len * 0.5 + 3,
            hr.y + Math.sin(hr.ang) * hr.len * 0.5,
            hr.x + Math.cos(hr.ang) * hr.len,
            hr.y + Math.sin(hr.ang) * hr.len
          );
          ctx.stroke();
        });
        const sx = w * (0.16 + Math.min(scan, 1) * 0.68);
        if (scan <= 1) {
          ctx.strokeStyle = laser(0.8);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, h * 0.52, 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = laser(0.9);
          ctx.beginPath();
          ctx.arc(sx, h * 0.52, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (v.mode === 2) {
        const cycle = 9;
        const p = (t % cycle) / cycle;
        const sm = (e0, e1, x) => {
          const k = clamp((x - e0) / (e1 - e0), 0, 1);
          return k * k * (3 - 2 * k);
        };
        const live = 1 - sm(0.93, 1, p);
        state.tiles.forEach((tl) => {
          tl.heal = sm(tl.ts + 0.05, tl.ts + 0.36, p) * live;
        });

        // Microrrelieve
        ctx.lineCap = "round";
        ctx.lineWidth = 0.8;
        state.relief.forEach((s2) => {
          const a = 0.15 * (1 - 0.6 * s2.tl.heal);
          ctx.strokeStyle = cream(a);
          ctx.beginPath();
          ctx.moveTo(s2.x, s2.y);
          ctx.lineTo(s2.x + s2.dx, s2.y + s2.dy);
          ctx.stroke();
        });

        // Poros que se cierran
        state.pores.forEach((po) => {
          const hl = po.tl.heal;
          ctx.fillStyle = cream(0.46 * (1 - 0.6 * hl));
          ctx.beginPath();
          ctx.arc(po.x, po.y, po.pr * (1 - 0.45 * hl), 0, Math.PI * 2);
          ctx.fill();
        });

        // Colágeno nuevo: fibras que crecen donde ya ha pasado el láser
        ctx.lineWidth = 0.9;
        const settle = 1 - 0.45 * sm(0.8, 0.92, p);
        state.fibers.forEach((f) => {
          const g = f.tl.heal;
          if (g <= 0.01) return;
          const end = f.x + f.len * g;
          ctx.strokeStyle = cream(0.34 * g * settle);
          ctx.beginPath();
          for (let x = f.x; x <= end; x += 4) {
            const y = f.y + Math.sin(x * 0.05 + f.phase) * f.amp;
            if (x === f.x) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          if (g < 0.98) {
            ctx.fillStyle = laser(0.8 * (1 - g));
            ctx.fillRect(end - 1, f.y + Math.sin(end * 0.05 + f.phase) * f.amp - 1, 2, 2);
          }
        });

        // Arrugas que se rellenan
        ctx.lineCap = "butt";
        ctx.lineJoin = "round";
        state.wrinkles.forEach((wr) => {
          for (let i = 0; i < wr.pts.length - 1; i += 1) {
            const p0 = wr.pts[i];
            const p1 = wr.pts[i + 1];
            const hl = p0.tl.heal;
            const d = wr.depth * p0.taper;
            ctx.strokeStyle = cream((0.1 + 0.72 * d) * (1 - 0.82 * hl));
            ctx.lineWidth = 0.7 + 1.7 * d * (1 - 0.7 * hl);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y0 + p0.wave * (1 - 0.7 * hl));
            ctx.lineTo(p1.x, p1.y0 + p1.wave * (1 - 0.7 * p1.tl.heal));
            ctx.stroke();
          }
        });

        // Microzonas del láser fraccionado
        let current = null;
        state.tiles.forEach((tl) => {
          if (p < tl.ts || live < 1) return;
          const dt = p - tl.ts;
          if (dt < state.step) current = tl;
          const flash = 1 - clamp(dt / (state.step * 1.6), 0, 1);
          tl.dots.forEach(([x, y]) => {
            if (flash > 0) {
              ctx.fillStyle = laser(0.25 + 0.7 * flash);
              ctx.fillRect(x - 1, y - 1, 2, 2);
            } else {
              const a = 0.32 * (1 - tl.heal);
              if (a < 0.02) return;
              ctx.fillStyle = cream(a);
              ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
            }
          });
        });

        // Cabezal: marco del disparo
        if (current) {
          const tw = w / Math.max(4, Math.round(w / 68));
          const th = h / 3;
          const { x, y } = current;
          const k = (p - current.ts) / state.step;
          ctx.fillStyle = laser(0.1 * (1 - k));
          ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);
          ctx.strokeStyle = laser(0.95);
          ctx.lineWidth = 1.2;
          const c = 9;
          ctx.beginPath();
          [[x + 2, y + 2, 1, 1], [x + tw - 2, y + 2, -1, 1], [x + 2, y + th - 2, 1, -1], [x + tw - 2, y + th - 2, -1, -1]].forEach(([cx, cy, sx, sy]) => {
            ctx.moveTo(cx + sx * c, cy);
            ctx.lineTo(cx, cy);
            ctx.lineTo(cx, cy + sy * c);
          });
          ctx.stroke();
        }

        // Luz final
        const glow = sm(0.6, 0.88, p) * live;
        if (glow > 0.01) {
          const sheen = ctx.createRadialGradient(w * 0.4, h * 0.3, 0, w * 0.4, h * 0.3, Math.max(w, h) * 0.75);
          sheen.addColorStop(0, cream(0.08 * glow));
          sheen.addColorStop(1, cream(0));
          ctx.fillStyle = sheen;
          ctx.fillRect(0, 0, w, h);
        }

        // Rótulo de fase
        ctx.font = "600 8px Manrope, sans-serif";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "1.4px";
        let label = "ANTES";
        let col = cream(0.6);
        if (p >= 0.08 && p < 0.5) {
          label = "LÁSER FRACCIONADO";
          col = laser(0.9);
        } else if (p >= 0.5 && p < 0.84) {
          label = "REGENERANDO COLÁGENO";
          col = cream(0.75);
        } else if (p >= 0.84 && live > 0.5) {
          label = "DESPUÉS";
          col = laser(0.9);
        }
        const lw = ctx.measureText(label).width;
        ctx.fillStyle = "rgba(13,30,17,0.72)";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(w - lw - 26, 7, lw + 16, 17, 8.5);
        else ctx.rect(w - lw - 26, 7, lw + 16, 17);
        ctx.fill();
        ctx.textAlign = "right";
        ctx.fillStyle = col;
        ctx.fillText(label, w - 18, 18.5);
        ctx.textAlign = "left";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      } else {
        const cycle = 6;
        const p = (t % cycle) / cycle;
        const sweep = p * 1.5 * w;
        const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
        glow.addColorStop(0, "rgba(255,226,170,0.55)");
        glow.addColorStop(0.5, "rgba(201,166,107,0.22)");
        glow.addColorStop(1, "rgba(201,166,107,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        state.dust.forEach((d) => {
          const cleared = d.x < sweep;
          const back = p > 0.85 ? (p - 0.85) / 0.15 : 0;
          const a = cleared ? d.o * back : d.o;
          if (a <= 0.01) return;
          ctx.fillStyle = `rgba(10,18,12,${a.toFixed(3)})`;
          ctx.fillRect(d.x, d.y, d.s, d.s);
        });
        if (sweep < w) {
          ctx.fillStyle = cream(0.85);
          ctx.fillRect(sweep, 0, 1.2, h);
          for (let i = 0; i < 6; i += 1) {
            ctx.fillStyle = "rgba(255,236,190,0.9)";
            ctx.beginPath();
            ctx.arc(sweep + rand(-6, 2), rand(0, h), rand(0.6, 1.8), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    if (reduceMotion) {
      visuals.forEach((v) => {
        if (setup(v)) draw(v, 2400);
      });
      return;
    }

    items.forEach((item, i) => {
      item.querySelector(".treatment__trigger")?.addEventListener("click", () => {
        requestAnimationFrame(() => {
          const v = visuals[i];
          if (v && setup(v)) draw(v, performance.now());
        });
      });
    });

    let sectionVisible = false;
    const section = document.querySelector("#tratamientos");
    if (section && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        sectionVisible = e.isIntersecting;
      }).observe(section);
    }

    const loop = (time) => {
      if (sectionVisible) {
        visuals.forEach((v) => {
          if (!v.item.classList.contains("is-open")) return;
          if (setup(v)) draw(v, time);
        });
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  initTreatmentVisuals();

  /* ---------- Mapa estilizado de la zona ---------- */

  const initAreaMap = () => {
    const svg = document.querySelector("[data-area-map]");
    if (!svg) return;

    const studio = { name: "Bee Láser Remove", lat: 40.3081321, lon: -3.8656496 };
    const towns = [
      { name: "Madrid", lat: 40.4169, lon: -3.7035, big: true },
      { name: "Alcorcón", lat: 40.3458, lon: -3.8249 },
      { name: "Fuenlabrada", lat: 40.2842, lon: -3.7942 },
      { name: "Arroyomolinos", lat: 40.2695, lon: -3.9196 },
      { name: "Villaviciosa de Odón", lat: 40.3575, lon: -3.9003, faint: true },
      { name: "Leganés", lat: 40.3272, lon: -3.7635, faint: true }
    ];

    const cx = 300;
    const cy = 292;
    const scale = 22; // px por km
    const kmX = Math.cos((studio.lat * Math.PI) / 180) * 111.32;
    const kmY = 110.57;
    const project = (p) => ({
      x: cx + (p.lon - studio.lon) * kmX * scale,
      y: cy - (p.lat - studio.lat) * kmY * scale
    });
    const haversine = (a, b) => {
      const R = 6371;
      const dLat = ((b.lat - a.lat) * Math.PI) / 180;
      const dLon = ((b.lon - a.lon) * Math.PI) / 180;
      const h = Math.sin(dLat / 2) ** 2 +
        Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(h));
    };

    const ns = "http://www.w3.org/2000/svg";
    const el = (tag, attrs = {}, parent = svg) => {
      const node = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      parent.appendChild(node);
      return node;
    };

    const defs = el("defs");
    const grad = el("radialGradient", { id: "areaSweep", cx: "0", cy: "0", r: "1", gradientUnits: "userSpaceOnUse", gradientTransform: `translate(${cx} ${cy}) scale(360)` }, defs);
    el("stop", { offset: "0", "stop-color": "#9df5b4", "stop-opacity": "0.22" }, grad);
    el("stop", { offset: "1", "stop-color": "#9df5b4", "stop-opacity": "0" }, grad);

    // Retícula de puntos
    const grid = el("g", { class: "area__grid" });
    for (let x = 20; x < 800; x += 32) {
      for (let y = 18; y < 460; y += 32) {
        el("circle", { cx: x, cy: y, r: 0.9 }, grid);
      }
    }

    // Anillos de distancia
    [5, 10, 15].forEach((km) => {
      el("circle", { class: "area__ring", cx, cy, r: km * scale });
      el("text", { class: "area__ring-label", x: cx + km * scale * 0.707 + 6, y: cy + km * scale * 0.707 - 4 }).textContent = `${km} km`;
    });

    // Barrido tipo radar
    const sweep = el("g", { class: "area__sweep" });
    el("path", { d: `M${cx} ${cy} L${cx + 360} ${cy} A360 360 0 0 0 ${cx + 360 * Math.cos(-0.5)} ${cy + 360 * Math.sin(-0.5)} Z`, fill: "url(#areaSweep)" }, sweep);
    if (!reduceMotion) {
      el("animateTransform", { attributeName: "transform", type: "rotate", from: `0 ${cx} ${cy}`, to: `-360 ${cx} ${cy}`, dur: "9s", repeatCount: "indefinite" }, sweep);
    }

    // Conexiones y ciudades
    towns.forEach((town, i) => {
      const p = project(town);
      const km = haversine(studio, town);
      const g = el("g", { class: `area__town${town.faint ? " is-faint" : ""}${town.big ? " is-big" : ""}` });
      if (!town.faint) {
        const line = el("line", { class: "area__link", x1: cx, y1: cy, x2: p.x, y2: p.y }, g);
        line.style.setProperty("--d", `${i * 0.25}s`);
        const mx = (cx + p.x) / 2;
        const my = (cy + p.y) / 2;
        el("text", { class: "area__km", x: mx + 6, y: my - 6 }, g).textContent = `${km.toFixed(km < 10 ? 1 : 0).replace(".", ",")} km`;
      }
      el("circle", { class: "area__dot", cx: p.x, cy: p.y, r: town.big ? 5 : 3.2 }, g);
      const right = p.x < 560 && !town.big;
      el("text", { class: "area__name", x: p.x + (right ? 11 : -11), y: p.y + 4, "text-anchor": right ? "start" : "end" }, g).textContent = town.name;
    });

    // Estudio
    const pin = el("g", { class: "area__pin" });
    [0, 1].forEach((k) => {
      const c = el("circle", { cx, cy, r: 8, class: "area__pulse" }, pin);
      if (!reduceMotion) {
        el("animate", { attributeName: "r", from: 8, to: 46, dur: "2.6s", begin: `${k * 1.3}s`, repeatCount: "indefinite" }, c);
        el("animate", { attributeName: "opacity", from: 0.7, to: 0, dur: "2.6s", begin: `${k * 1.3}s`, repeatCount: "indefinite" }, c);
      }
    });
    el("circle", { cx, cy, r: 15, class: "area__core" }, pin);
    const bee = el("path", { d: BEE_PATH_D, class: "area__bee", transform: `translate(${cx - 10.5} ${cy - 11}) scale(0.08)` }, pin);
    bee.setAttribute("aria-hidden", "true");
    el("text", { class: "area__studio", x: cx - 24, y: cy + 4, "text-anchor": "end" }, pin).textContent = "Estudio · Móstoles";
  };

  initAreaMap();

  // En pantallas estrechas el mapa se encuadra más cerca.
  const areaSvg = document.querySelector("[data-area-map]");
  if (areaSvg) {
    const mq = window.matchMedia("(max-width: 600px)");
    const frameMap = () => areaSvg.setAttribute("viewBox", mq.matches ? "92 8 560 420" : "0 0 800 460");
    frameMap();
    mq.addEventListener?.("change", frameMap);
  }

  /* ---------- Opiniones (solo con datos reales en config.js) ---------- */

  const initVoices = () => {
    const section = document.querySelector("[data-voices]");
    const list = Array.isArray(config.testimonials)
      ? config.testimonials.filter((t) => t && String(t.text || "").trim())
      : [];
    if (!section || !list.length) return;

    section.hidden = false;
    const quote = section.querySelector("[data-voices-quote]");
    const author = section.querySelector("[data-voices-author]");
    const bar = section.querySelector("[data-voices-bar]");
    const count = section.querySelector("[data-voices-count]");
    const DURATION = 7000;
    let index = 0;
    let started = performance.now();
    let paused = false;

    const render = () => {
      const item = list[index];
      quote.textContent = item.text;
      author.innerHTML = "";
      const name = document.createElement("strong");
      name.textContent = item.author || "";
      author.appendChild(name);
      if (item.detail) {
        const d = document.createElement("span");
        d.textContent = item.detail;
        author.appendChild(d);
      }
      count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
      quote.classList.remove("is-split-in");
      if (!reduceMotion) {
        splitNode(quote, { i: 0 });
        requestAnimationFrame(() => requestAnimationFrame(() => quote.classList.add("is-split-in")));
      }
      started = performance.now();
    };

    const go = (dir) => {
      index = (index + dir + list.length) % list.length;
      render();
    };

    section.querySelector("[data-voices-prev]").addEventListener("click", () => go(-1));
    section.querySelector("[data-voices-next]").addEventListener("click", () => go(1));
    section.addEventListener("pointerenter", () => { paused = true; });
    section.addEventListener("pointerleave", () => { paused = false; started = performance.now() - parseFloat(bar.dataset.p || 0) * DURATION; });

    let touchX = null;
    section.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    section.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      touchX = null;
    });

    quote.setAttribute("data-split", "");
    render();

    if (list.length > 1 && !reduceMotion) {
      const tick = (now) => {
        if (!paused) {
          const p = clamp((now - started) / DURATION, 0, 1);
          bar.style.transform = `scaleX(${p})`;
          bar.dataset.p = String(p);
          if (p >= 1) go(1);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  };

  initVoices();

  /* ---------- Confianza: nota de Google + disponibilidad (solo datos reales) ---------- */

  const initTrust = () => {
    const box = document.querySelector("[data-trust]");
    if (!box) return;
    const rating = String(config.googleRating || "").trim();
    const reviews = String(config.googleReviews || "").trim();
    const url = String(config.googleReviewsUrl || "").trim();
    const availability = String(config.availability || "").trim();
    if (!rating && !availability) return;

    if (rating) {
      const value = parseFloat(rating.replace(",", ".")) || 0;
      const el = document.createElement(url ? "a" : "span");
      el.className = "trust__rating";
      if (url) {
        el.href = url;
        el.target = "_blank";
        el.rel = "noopener";
      }
      const stars = document.createElement("span");
      stars.className = "trust__stars";
      stars.style.setProperty("--v", String(clamp(value / 5, 0, 1)));
      stars.setAttribute("aria-hidden", "true");
      stars.textContent = "★★★★★";
      const text = document.createElement("span");
      text.textContent = `${rating} en Google${reviews ? ` · ${reviews} reseñas` : ""}`;
      el.append(stars, text);
      el.setAttribute("aria-label", `Valoración ${rating} sobre 5 en Google${reviews ? `, ${reviews} reseñas` : ""}`);
      box.appendChild(el);
    }
    if (availability) {
      const a = document.createElement("span");
      a.className = "trust__availability";
      a.innerHTML = '<span class="lab__live"></span>';
      a.append(document.createTextNode(availability));
      box.appendChild(a);
    }
    box.hidden = false;
  };

  initTrust();

  /* ---------- Asistente de valoración ---------- */

  const initAssess = () => {
    const dialog = document.querySelector("[data-assess-dialog]");
    const form = dialog?.querySelector("[data-assess-form]");
    const number = (config.whatsapp || "").replace(/[^\d]/g, "");
    if (!dialog || !form || typeof dialog.showModal !== "function" || !number) return;

    const steps = Array.from(form.querySelectorAll(".assess__step"));
    const dots = Array.from(form.querySelectorAll(".assess__steps span"));
    const back = form.querySelector("[data-assess-back]");
    const next = form.querySelector("[data-assess-next]");
    const nextLabel = form.querySelector("[data-next-label]");
    const photoInput = form.querySelector("[data-photo]");
    const preview = form.querySelector("[data-preview]");
    const summary = form.querySelector("[data-summary]");
    const shareHint = form.querySelector("[data-share-hint]");
    let step = 0;
    let photo = null;
    let previewUrl = "";

    const typeNames = { tattoo: "eliminación de un tatuaje", micro: "eliminación de micropigmentación", facial: "un tratamiento facial" };

    const value = (name) => form.querySelector(`[name="${name}"]:checked`)?.value || "";
    const visibleGroups = () => {
      const type = value("type");
      form.querySelectorAll("[data-show-for]").forEach((g) => {
        const show = g.dataset.showFor.split(" ").includes(type);
        g.hidden = !show;
        if (!show) g.querySelectorAll("input").forEach((i) => { i.checked = false; });
      });
    };

    const buildMessage = () => {
      const lines = [`Hola${form.name.value.trim() ? `, soy ${form.name.value.trim()}` : ""}. Me gustaría una valoración para ${typeNames[value("type")] || "un tratamiento"}.`];
      const add = (label, v) => v && lines.push(`• ${label}: ${v}`);
      add(value("type") === "facial" ? "Tratamiento" : "Zona", value("zone"));
      add("Colores", value("color"));
      add("Antigüedad", value("age"));
      add("Tratado antes con láser", value("before"));
      add("Objetivo", value("goal"));
      if (form.notes.value.trim()) add("Comentarios", form.notes.value.trim());
      if (photo) lines.push("(Te adjunto una foto)");
      return lines.join("\n");
    };

    const canShareFile = () => {
      if (!photo || !navigator.canShare) return false;
      try {
        return navigator.canShare({ files: [photo] });
      } catch (e) {
        return false;
      }
    };

    const render = () => {
      steps.forEach((el, i) => el.classList.toggle("is-active", i === step));
      dots.forEach((d, i) => d.classList.toggle("is-active", i <= Math.min(step, 2)));
      back.style.visibility = step === 0 ? "hidden" : "visible";
      if (step === 3) {
        summary.textContent = buildMessage();
        const sharing = canShareFile();
        nextLabel.textContent = "Enviar por WhatsApp";
        shareHint.textContent = photo
          ? (sharing
            ? "Al enviar, elige WhatsApp: la foto y el mensaje irán juntos."
            : "Se abrirá WhatsApp con el mensaje. Adjunta allí la foto que has elegido.")
          : "Se abrirá WhatsApp con este mensaje listo para enviar.";
      } else {
        nextLabel.textContent = step === 2 ? "Revisar mensaje" : "Continuar";
      }
      next.disabled = step === 0 && !value("type");
      steps[step].setAttribute("tabindex", "-1");
      steps[step].focus({ preventScroll: true });
    };

    const open = (preset) => {
      form.reset();
      photo = null;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      preview.hidden = true;
      form.querySelector("[data-drop]").classList.remove("has-photo");
      if (preset) {
        const radio = form.querySelector(`[name="type"][value="${preset}"]`);
        if (radio) radio.checked = true;
      }
      visibleGroups();
      step = preset ? 1 : 0;
      dialog.showModal();
      document.documentElement.classList.add("assess-open");
      requestAnimationFrame(() => dialog.classList.add("is-open"));
      render();
    };

    const close = () => {
      dialog.classList.remove("is-open");
      document.documentElement.classList.remove("assess-open");
      setTimeout(() => dialog.close(), reduceMotion ? 0 : 350);
    };

    const send = async () => {
      const text = buildMessage();
      if (canShareFile()) {
        try {
          await navigator.share({ files: [photo], text });
          close();
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      close();
    };

    document.querySelectorAll("[data-assess]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        open(btn.dataset.assessType || "");
      });
    });

    form.addEventListener("change", (event) => {
      if (event.target.name === "type") {
        visibleGroups();
        next.disabled = false;
        if (step === 0) setTimeout(() => { step = 1; render(); }, reduceMotion ? 0 : 260);
      }
    });

    photoInput.addEventListener("change", () => {
      const file = photoInput.files?.[0];
      if (!file || !file.type.startsWith("image/")) return;
      photo = file;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(file);
      preview.src = previewUrl;
      preview.hidden = false;
      form.querySelector("[data-drop]").classList.add("has-photo");
    });

    next.addEventListener("click", () => {
      if (step === 0 && !value("type")) return;
      if (step < 3) {
        step += 1;
        render();
      } else {
        send();
      }
    });

    back.addEventListener("click", () => {
      if (step > 0) {
        step -= 1;
        render();
      }
    });

    form.querySelector("[data-assess-close]").addEventListener("click", close);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      close();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) close();
    });
  };

  initAssess();

  /* ---------- Modo claro / oscuro ---------- */

  const initTheme = () => {
    const root = document.documentElement;
    const toggles = Array.from(document.querySelectorAll("[data-theme-toggle]"));
    const meta = document.querySelector('meta[name="theme-color"]');
    const system = window.matchMedia("(prefers-color-scheme: dark)");

    const stored = () => {
      try {
        return localStorage.getItem("bee-theme");
      } catch (e) {
        return null;
      }
    };

    const sync = () => {
      const dark = root.dataset.theme === "dark";
      toggles.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(dark));
        if (btn.classList.contains("theme-toggle")) {
          btn.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
        }
        const label = btn.querySelector("[data-theme-label]");
        if (label) label.textContent = dark ? "Modo claro" : "Modo oscuro";
      });
      if (meta) meta.setAttribute("content", dark ? "#0a170d" : "#152d1a");
    };

    const apply = (theme) => {
      root.dataset.theme = theme;
      sync();
    };

    const switchTo = (theme, origin) => {
      try {
        localStorage.setItem("bee-theme", theme);
      } catch (e) { /* sin almacenamiento: solo esta visita */ }

      if (!document.startViewTransition || reduceMotion) {
        apply(theme);
        return;
      }
      const x = origin ? origin.x : window.innerWidth - 40;
      const y = origin ? origin.y : 40;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      root.classList.add("theme-switching");
      const transition = document.startViewTransition(() => apply(theme));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
      transition.finished.finally(() => root.classList.remove("theme-switching"));
    };

    toggles.forEach((btn) => {
      btn.addEventListener("click", () => {
        const rect = btn.getBoundingClientRect();
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        switchTo(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      });
    });

    // Si el visitante no ha elegido, seguimos al sistema en tiempo real.
    system.addEventListener?.("change", (e) => {
      if (!stored()) apply(e.matches ? "dark" : "light");
    });

    sync();
  };

  initTheme();
})();
