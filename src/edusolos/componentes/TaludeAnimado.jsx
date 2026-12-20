import { useEffect, useRef } from 'react';
import { fTalude } from '../logica/inicio.js';

const W = 620;
const H_VIEW = 420;
const Y_BASE = 360;
const X_CREST = 480;
const L_FACE = 330;
const PHI_DEG = 32;
const DEG = Math.PI / 180;

// Resolução da malha que descreve a massa (não é desenhada: só deixa as curvas mais suaves)
const N_SURF = 160;
const N_ESTRATO = 90;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const smoothstep = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

const prefereMenosMovimento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Geometria do talude e do arco circular de ruptura para um ângulo b (graus).
 * Mesma geometria de `fTalude` em ../logica/inicio.js.
 */
function geometriaTalude(b) {
  const r = b * DEG;
  const H = L_FACE * Math.sin(r);
  const xt = X_CREST - L_FACE * Math.cos(r);
  const yc = Y_BASE - H;
  const xc = Math.min(596, X_CREST + 26 + 0.32 * H);
  const ox = xt + 0.3 * (xc - xt);
  const oy = ((xc - ox) ** 2 + yc * yc - (xt - ox) ** 2 - Y_BASE * Y_BASE) / (2 * (yc - Y_BASE));
  const R = Math.hypot(xt - ox, Y_BASE - oy);
  const fs = Math.tan(PHI_DEG * DEG) / Math.tan(r);
  const aToe = Math.atan2(Y_BASE - oy, xt - ox);
  const aCrest = Math.atan2(yc - oy, xc - ox);
  return { b, r, H, xt, yc, xc, ox, oy, R, fs, aToe, aCrest };
}

function ySuperficieIntacta(x, g) {
  if (x <= g.xt) return Y_BASE;
  if (x >= X_CREST) return g.yc;
  const t = (x - g.xt) / (X_CREST - g.xt);
  return Y_BASE - t * g.H;
}

function yArcoRuptura(x, g) {
  if (x <= g.xt || x >= g.xc) return null;
  const dx = x - g.ox;
  const inside = g.R * g.R - dx * dx;
  if (inside <= 0) return null;
  return g.oy + Math.sqrt(inside);
}

/**
 * Campo contínuo de deslocamento (rotação circular + cisalhamento + espraiamento no pé).
 *   u in [0, 1]: do pé (xt) até a trinca de tração (xc)
 *   v in [0, 1]: da superfície superior (0) até o arco de ruptura (1)
 *   prog in [0, 1]: progresso do escorregamento
 */
function deslocaPonto(u, v, g, prog) {
  const x0 = g.xt + u * (g.xc - g.xt);
  const yTop = ySuperficieIntacta(x0, g);
  const yBot = yArcoRuptura(x0, g) ?? yTop;
  const espessura = Math.max(0, yBot - yTop);
  const y0 = yTop + v * espessura;

  if (prog <= 0.0001) return { x: x0, y: y0, onGround: 0 };

  const excesso = clamp((g.b - PHI_DEG) / (60 - PHI_DEG), 0, 1);
  // Alcance total do escorregamento cresce continuamente com o excesso acima de 32°
  const sMax = 20 + 142 * Math.pow(excesso, 0.78);

  // Cisalhamento interno: a superfície anda um pouco mais que a base;
  // a extremidade traseira (u = 1) fica exatamente sobre o arco de ruptura
  // Transição larga (u de 0,55 a 1) para não formar degrau perto da trinca
  const fatorBorda = 1 - smoothstep((u - 0.55) / 0.45);
  const shear = 1 + fatorBorda * (0.16 * (1 - v) - 0.08 * v + 0.12 * (1 - u));
  const s = sMax * prog * shear;

  const dx = x0 - g.ox;
  const dy = y0 - g.oy;
  const r0 = Math.hypot(dx, dy);
  const theta1 = Math.atan2(dy, dx) + s / Math.max(65, r0);

  const xRot = g.ox + r0 * Math.cos(theta1);
  const yRot = g.oy + r0 * Math.sin(theta1);

  // Passou do pé do talude: deflete suavemente sobre o plano horizontal
  const overAng = Math.max(0, theta1 - g.aToe);
  if (overAng > 0) {
    const smoothPast = smoothstep(overAng / 0.24);
    const xGround = g.xt - overAng * r0 * (0.94 + 0.22 * (1 - v));

    // Perfil do depósito (tálus): mais alto perto de xt e afinando para a frente
    const runoutSpan = Math.max(24, sMax * prog * 1.18);
    const distLeft = Math.max(0, g.xt - xGround);
    const perfil = Math.max(0, 1 - distLeft / (runoutSpan * 1.12));
    const altMaxPe = Math.min(g.H * 0.24, 10 + 42 * excesso * prog);
    const yGround = Y_BASE - altMaxPe * Math.pow(perfil, 1.25) * (1 - v * 0.88);

    return {
      x: clamp(xRot * (1 - smoothPast) + xGround * smoothPast, 14, W - 8),
      y: Math.min(Y_BASE - 1.2 * (1 - v), yRot * (1 - smoothPast) + yGround * smoothPast),
      onGround: smoothPast,
    };
  }

  return {
    x: clamp(xRot, 14, W - 8),
    y: Math.min(Y_BASE - 1.2 * (1 - v), yRot),
    onGround: 0,
  };
}

function geraPontos(g, prog, v, n) {
  const pts = new Array(n + 1);
  for (let i = 0; i <= n; i++) pts[i] = deslocaPonto(i / n, v, g, prog);
  return pts;
}

/** Curva suave pelos pontos (spline quadrática pelos pontos médios). */
function tracaCurvaSuave(ctx, pts) {
  if (!pts.length) return;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) * 0.5;
    const my = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

/**
 * Talude interativo: a massa de solo é uma superfície contínua (sem pontos nem grãos visíveis).
 * - Enquanto o seletor se move, só a inclinação intacta acompanha; o deslizamento começa
 *   depois de `delayMs` sem mudança.
 * - A cada mudança de ângulo o solo volta ao estado intacto e, acima de 32°, rompe do zero.
 */
export function TaludeAnimado({ angulo, delayMs = 420, replayKey = 0, onFaseChange }) {
  const canvasRef = useRef(null);
  const onFaseRef = useRef(onFaseChange);
  onFaseRef.current = onFaseChange;

  const estadoRef = useRef({
    bAlvo: angulo,
    bAtual: angulo,
    fase: angulo > PHI_DEG ? 'aguardando' : 'estavel', // 'estavel' | 'aguardando' | 'deslizando' | 'rompido'
    prog: 0,
    tempoSlide: 0,
    esperaInicioTs: performance.now(),
    esperaDuracao: delayMs,
  });

  // Ângulo ou replayKey mudou: volta ao estado intacto e aplica o atraso
  useEffect(() => {
    const st = estadoRef.current;
    st.bAlvo = angulo;
    st.prog = 0;
    st.tempoSlide = 0;
    st.esperaDuracao = delayMs;

    if (angulo <= PHI_DEG) {
      st.fase = 'estavel';
      onFaseRef.current?.('estavel');
      return;
    }

    if (prefereMenosMovimento()) {
      st.bAtual = angulo;
      st.prog = 1;
      st.fase = 'rompido';
      onFaseRef.current?.('rompido');
      return;
    }

    st.fase = 'aguardando';
    st.esperaInicioTs = performance.now();
    onFaseRef.current?.('aguardando');

    const timer = setTimeout(() => {
      st.fase = 'deslizando';
      st.prog = 0;
      st.tempoSlide = 0;
      onFaseRef.current?.('deslizando');
    }, delayMs);

    return () => clearTimeout(timer);
  }, [angulo, delayMs, replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduzido = prefereMenosMovimento();
    let rafId = 0;
    let ultimoTs = performance.now();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H_VIEW * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desenha = (ts) => {
      const dt = clamp((ts - ultimoTs) / 1000, 0.001, 0.05);
      ultimoTs = ts;

      const st = estadoRef.current;

      // Suaviza só a inclinação visual enquanto o usuário arrasta o controle
      if (reduzido) {
        st.bAtual = st.bAlvo;
      } else {
        st.bAtual += (st.bAlvo - st.bAtual) * (1 - Math.exp(-18 * dt));
        if (Math.abs(st.bAlvo - st.bAtual) < 0.01) st.bAtual = st.bAlvo;
      }

      // Evolução do deslizamento (só depois do atraso)
      if (st.fase === 'deslizando') {
        const excesso = clamp((st.bAlvo - PHI_DEG) / (60 - PHI_DEG), 0, 1);
        // Taludes mais íngremes rompem mais rápido (1,45 s a 2,15 s)
        const duracao = 2.15 - 0.7 * Math.pow(excesso, 0.65);
        st.tempoSlide += dt;
        const uT = clamp(st.tempoSlide / duracao, 0, 1);

        // 1) abertura lenta (fratura); 2) aceleração; 3) frenagem por atrito até o repouso
        if (uT < 0.12) {
          const k = uT / 0.12;
          st.prog = 0.025 * k * k;
        } else {
          const k = (uT - 0.12) / 0.88;
          st.prog = 0.025 + 0.975 * (1 - Math.pow(1 - Math.pow(k, 1.35), 2.8));
        }

        if (uT >= 1) {
          st.prog = 1;
          st.fase = 'rompido';
          onFaseRef.current?.('rompido');
        }
      }

      const g = geometriaTalude(st.bAtual);
      const tInfo = fTalude(st.bAlvo);
      const prog = st.prog;

      ctx.clearRect(0, 0, W, H_VIEW);

      // 1) Maciço firme (imóvel) abaixo do arco de ruptura
      ctx.beginPath();
      ctx.moveTo(0, Y_BASE);
      ctx.lineTo(g.xt, Y_BASE);
      ctx.arc(g.ox, g.oy, g.R, g.aToe, g.aCrest, true);
      ctx.lineTo(W, g.yc);
      ctx.lineTo(W, H_VIEW);
      ctx.lineTo(0, H_VIEW);
      ctx.closePath();
      ctx.fillStyle = '#cf9653';
      ctx.fill();

      // Estratos horizontais discretos no maciço firme
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(138, 86, 36, 0.15)';
      ctx.lineWidth = 2;
      for (let y = Math.floor(g.yc / 26) * 26; y < H_VIEW; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y + Math.sin(y * 0.09) * 2.5);
        ctx.stroke();
      }
      ctx.restore();

      // 2) Superfície superior deformada
      const ptsSurf = geraPontos(g, prog, 0, N_SURF);
      const ptCrest = ptsSurf[ptsSurf.length - 1];
      const ptToe = ptsSurf[0];
      const thetaTop = Math.atan2(ptCrest.y - g.oy, ptCrest.x - g.ox);

      // 3) Sombra na escarpa exposta (cicatriz) quando o solo desce
      if (prog > 0.015) {
        ctx.save();
        ctx.strokeStyle = 'rgba(118, 62, 22, 0.42)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(g.ox, g.oy, g.R - 1, thetaTop, g.aCrest, true);
        ctx.stroke();
        ctx.restore();
      }

      // 4) Massa deslizante: limitada pela superfície deformada e pelo arco
      ctx.save();
      ctx.beginPath();
      tracaCurvaSuave(ctx, ptsSurf);
      ctx.arc(g.ox, g.oy, g.R, thetaTop, g.aToe, false);
      if (ptToe.x < g.xt) ctx.lineTo(ptToe.x, Y_BASE);
      ctx.closePath();

      const gradSolo = ctx.createLinearGradient(0, g.yc, 0, Y_BASE + 10);
      gradSolo.addColorStop(0, '#eab974');
      gradSolo.addColorStop(1, '#d5994f');
      ctx.fillStyle = gradSolo;
      ctx.fill();

      // Faixas internas que giram e cisalham junto com o solo
      ctx.clip();
      ctx.strokeStyle = 'rgba(148, 92, 36, 0.22)';
      ctx.lineWidth = 2.2;
      for (const vNivel of [0.28, 0.54, 0.78]) {
        ctx.beginPath();
        tracaCurvaSuave(ctx, geraPontos(g, prog, vNivel, N_ESTRATO));
        ctx.stroke();
      }
      ctx.restore();

      // 5) Grama fixa antes do pé e no platô depois da trinca
      ctx.save();
      ctx.strokeStyle = '#4f9a3a';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, Y_BASE);
      ctx.lineTo(Math.min(g.xt, ptToe.x), Y_BASE);
      ctx.moveTo(g.xc, g.yc);
      ctx.lineTo(W, g.yc);
      ctx.stroke();
      ctx.restore();

      // 6) Grama sobre a massa: contínua; no depósito do pé ela se rompe em tufos
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#479134';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      tracaCurvaSuave(ctx, ptsSurf);
      ctx.stroke();

      // Trechos de areia aflorando onde o solo já espalhou no pé (comprimento fixo em px)
      ctx.strokeStyle = '#c98e46';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'butt';
      let acum = 0;
      for (let i = 0; i < ptsSurf.length - 1; i++) {
        const a = ptsSurf[i];
        const b = ptsSurf[i + 1];
        const seg = Math.hypot(b.x - a.x, b.y - a.y);
        const noPe = (a.onGround + b.onGround) * 0.5;
        if (noPe > 0.55 && Math.floor(acum / 8) % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        acum += seg;
      }
      ctx.restore();

      // 7) Trinca de tração no topo (abre perto do limite e no início da ruptura)
      if ((g.fs < 1.2 || st.bAlvo > PHI_DEG) && prog < 0.28) {
        const kF = clamp((1.2 - g.fs) / 0.25, 0, 1);
        const prof = 10 + kF * 28 + prog * 24;
        const x0 = g.xc - 2;
        ctx.save();
        ctx.fillStyle = '#5c341a';
        ctx.globalAlpha =
          clamp(kF * 0.85 + (st.fase === 'aguardando' ? 0.35 : 0), 0.25, 1) *
          (1 - smoothstep((prog - 0.08) / 0.2));
        ctx.beginPath();
        ctx.moveTo(x0 - 4, g.yc - 2);
        ctx.lineTo(x0 - 1, g.yc + prof * 0.55);
        ctx.lineTo(x0 + 1, g.yc + prof);
        ctx.lineTo(x0 + 4.5, g.yc + prof * 0.48);
        ctx.lineTo(x0 + 6, g.yc - 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 8) Perfil original tracejado
      if (prog > 0.015) {
        ctx.save();
        ctx.strokeStyle = '#14213d';
        ctx.globalAlpha = Math.min(0.55, prog * 1.1);
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(g.xt, Y_BASE);
        ctx.lineTo(X_CREST, g.yc);
        ctx.lineTo(g.xc, g.yc);
        ctx.stroke();
        ctx.restore();
      }

      // 9) Arco da superfície de ruptura
      ctx.save();
      ctx.strokeStyle = '#b23410';
      ctx.globalAlpha = clamp(0.22 + (1.2 - g.fs) * 1.45 + prog * 0.3, 0.22, 0.92);
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(g.ox, g.oy, g.R, g.aToe, g.aCrest, true);
      ctx.stroke();
      ctx.restore();

      // 10) Arco e rótulo do ângulo β no pé
      ctx.save();
      ctx.strokeStyle = '#14213d';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(g.xt, Y_BASE, 54, 0, -g.r, true);
      ctx.stroke();
      ctx.fillStyle = '#14213d';
      ctx.font = '700 19px Outfit, "Segoe UI", sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(tInfo.bTxt, g.xt + 62, Y_BASE - 10);
      ctx.restore();

      // 11) Cartão com FS
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(20, 33, 61, 0.08)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      const bx = 22;
      const by = 22;
      const bw = 152;
      const bh = 54;
      const br = 14;
      ctx.beginPath();
      ctx.moveTo(bx + br, by);
      ctx.lineTo(bx + bw - br, by);
      ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + br);
      ctx.lineTo(bx + bw, by + bh - br);
      ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - br, by + bh);
      ctx.lineTo(bx + br, by + bh);
      ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - br);
      ctx.lineTo(bx, by + br);
      ctx.quadraticCurveTo(bx, by, bx + br, by);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.fillStyle = tInfo.corFS;
      ctx.font = '700 26px Outfit, "Segoe UI", sans-serif';
      ctx.fillText(tInfo.fsTxt, 38, 58);

      // Barra de contagem do atraso enquanto espera o usuário soltar o seletor
      if (st.fase === 'aguardando') {
        const frac = clamp((ts - st.esperaInicioTs) / Math.max(1, st.esperaDuracao), 0, 1);
        ctx.fillStyle = 'rgba(178, 52, 16, 0.14)';
        ctx.fillRect(bx + 12, by + bh - 6, bw - 24, 3);
        ctx.fillStyle = '#b23410';
        ctx.fillRect(bx + 12, by + bh - 6, (bw - 24) * frac, 3);
      }
      ctx.restore();

      rafId = requestAnimationFrame(desenha);
    };

    rafId = requestAnimationFrame(desenha);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Talude arenoso que gira ao longo de uma superfície curva e se acumula no pé quando a inclinação passa de 32 graus"
      style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: `${W} / ${H_VIEW}` }}
    />
  );
}
