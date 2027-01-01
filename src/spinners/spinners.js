// Loading spinners: small drawings that say "wait", each with an idea of its own.
// One canvas each, drawn in the colour of the text around it. No dependencies.

const TAU = Math.PI * 2;
/** The weight of a line, where the whole drawing is 2 across. */
const W = 0.12;
/** How much of the ink is left in what only hints: a path, a guide, a shadow. */
const FAINT = 0.24;

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const lerp = (a, b, k) => a + (b - a) * k;
/** Where `x` is between `from` and `to`, from 0 to 1. */
const span = (x, from, to) => clamp((x - from) / (to - from), 0, 1);
/** Slow out of one place and slow into the next. */
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Arrives a little too far and comes back. */
const back = (x) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
/** Where `t` is in a turn that lasts `period` seconds, from 0 to 1. */
const loop = (t, period) => (((t % period) + period) % period) / period;
const mod = (x, n) => ((x % n) + n) % n;

const disc = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
  g.fill();
};
const ring = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.stroke();
};
const line = (g, x1, y1, x2, y2) => {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
};
const block = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  g.fill();
};
/** Takes away what `draw` covers, so that what comes next passes in front with air around it. */
const cut = (g, draw) => {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = 1;
  draw();
  g.restore();
};

/** The teeth of a gear around a hole, as one path. */
function gear(g, teeth, pitch, turn) {
  const step = TAU / teeth, out = pitch + 0.075, root = pitch - 0.075;
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = turn + i * step;
    g.arc(0, 0, out, a - step * 0.17, a + step * 0.17);
    g.arc(0, 0, root, a + step * 0.33, a + step * 0.67);
  }
  g.closePath();
  g.moveTo(pitch * 0.36, 0);
  g.arc(0, 0, pitch * 0.36, 0, TAU, true);
  g.fill('evenodd');
}

/** How far the edge of a shape with `sides` is from its middle, looking toward `a`. No sides is a circle. */
const edge = (sides, a) => {
  if (!sides) return 1;
  const slice = TAU / sides;
  return Math.cos(Math.PI / sides) / Math.cos(mod(a, slice) - Math.PI / sides);
};

/** The way of the pixel snake: once through every square of a board of four by four. */
const WAY = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [2, 1], [1, 1], [1, 2], [2, 2], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
/** The squares around the middle of a board of three by three, clockwise. */
const AROUND = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
/** The eight dots of a braille letter, clockwise. */
const DOTS = [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [0, 3], [0, 2], [0, 1]];

/**
 * The designs. Each draws one moment: `g` is a canvas context whose middle is 0,0 and whose sides are at -1 and 1,
 * `t` is the time in seconds, `c.ink` is the colour and `c.accent` the colour of the one detail that may differ.
 */
export const spinnerDesigns = {
  /** A moon goes round its planet: behind it, then in front. */
  orbit(g, t, c) {
    const a = (t / 2.6) * TAU, rx = 0.82, ry = 0.25;
    const x = rx * Math.cos(a), y = ry * Math.sin(a), near = Math.sin(a);
    const moon = 0.125 + 0.035 * near;
    const way = (from, to) => {
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, from, to);
      g.stroke();
    };
    const drawMoon = () => {
      g.fillStyle = c.accent;
      disc(g, x, y, moon);
      g.fillStyle = c.ink;
    };
    g.rotate(-0.38);
    g.lineWidth = W * 0.5;
    g.globalAlpha = FAINT;
    way(Math.PI, TAU);
    g.globalAlpha = 1;
    if (near < 0) drawMoon();
    disc(g, 0, 0, 0.37);
    cut(g, () => {
      g.lineWidth = W * 1.5;
      way(0, Math.PI);
    });
    g.globalAlpha = FAINT;
    way(0, Math.PI);
    g.globalAlpha = 1;
    if (near >= 0) {
      cut(g, () => disc(g, x, y, moon + W * 0.55));
      drawMoon();
    }
  },

  /** The moon fills and empties; the stars come out when it is dark. */
  phases(g, t, c) {
    const p = loop(t, 3.8), R = 0.64;
    const dark = Math.pow((1 + Math.cos(p * TAU)) / 2, 1.5);
    [[0.8, -0.62, 0.05], [-0.84, -0.3, 0.038], [0.66, 0.72, 0.034]].forEach(([x, y, r], i) => {
      g.globalAlpha = dark * (0.65 + 0.35 * Math.sin(t * 3 + i * 2));
      disc(g, x, y, r);
    });
    g.rotate(-0.35);
    g.globalAlpha = FAINT;
    g.lineWidth = W * 0.5;
    ring(g, 0, 0, R);
    g.globalAlpha = 1;
    let a = p * TAU;
    if (a > Math.PI) {
      a = TAU - a;
      g.scale(-1, 1);
    }
    const k = Math.cos(a);
    g.beginPath();
    g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
    g.ellipse(0, 0, Math.abs(k) * R, R, 0, Math.PI / 2, Math.PI * 1.5, k > 0);
    g.fill();
  },

  /** Two strands turn around each other. */
  helix(g, t, c) {
    const n = 7, turn = (t / 3) * TAU, beads = [];
    g.lineWidth = W * 0.4;
    g.globalAlpha = FAINT;
    for (let i = 0; i < n; i++) {
      const x = -0.78 + (1.56 * i) / (n - 1), a = turn + i * 0.62;
      const y = 0.48 * Math.sin(a), z = Math.cos(a);
      line(g, x, -y, x, y);
      beads.push([x, y, z, c.ink], [x, -y, -z, c.accent]);
    }
    beads.sort((one, other) => one[2] - other[2]);
    for (const [x, y, z, colour] of beads) {
      g.globalAlpha = 0.4 + 0.6 * (z * 0.5 + 0.5);
      g.fillStyle = colour;
      disc(g, x, y, 0.09 + 0.035 * z);
    }
  },

  /** Newton's cradle: one ball leaves, the one at the other end answers. */
  cradle(g, t, c) {
    const swing = 0.56 * Math.sin((t / 1.8) * TAU), top = -0.5, len = 0.82, r = 0.105, gap = 0.225;
    g.lineWidth = W;
    line(g, -0.72, top, 0.72, top);
    for (let i = 0; i < 5; i++) {
      const a = i === 0 ? Math.min(0, swing) : i === 4 ? Math.max(0, swing) : 0;
      const x0 = (i - 2) * gap, x = x0 + len * Math.sin(a), y = top + len * Math.cos(a);
      g.lineWidth = W * 0.32;
      g.globalAlpha = 0.5;
      line(g, x0, top, x, y);
      g.globalAlpha = 1;
      g.fillStyle = i === 0 || i === 4 ? c.accent : c.ink;
      disc(g, x, y, r);
    }
  },

  /** The sand runs down, the glass turns over. */
  hourglass(g, t, c) {
    const u = loop(t, 3.2), flow = span(u, 0.02, 0.74), left = Math.sqrt(1 - flow);
    const w = 0.5, h = 0.72, neck = 0.1, floor = 0.58, side = 0.31, tall = floor - neck;
    g.rotate(Math.PI * ease(span(u, 0.78, 0.98)));
    g.fillStyle = c.accent;
    g.beginPath(); // what is left above
    g.moveTo(0, -neck);
    g.lineTo(side * left, -neck - tall * left);
    g.lineTo(-side * left, -neck - tall * left);
    g.closePath();
    g.fill();
    g.beginPath(); // what has gathered below
    g.moveTo(-side, floor);
    g.lineTo(side, floor);
    g.lineTo(side * left, neck + tall * left);
    g.lineTo(-side * left, neck + tall * left);
    g.closePath();
    g.fill();
    if (flow > 0 && flow < 1) {
      g.strokeStyle = c.accent;
      g.lineWidth = W * 0.4;
      line(g, 0, -neck, 0, neck + tall * left);
    }
    g.strokeStyle = c.ink;
    g.lineWidth = W * 0.75;
    g.beginPath();
    g.moveTo(-w, -h);
    g.lineTo(w, -h);
    g.lineTo(0.06, 0);
    g.lineTo(w, h);
    g.lineTo(-w, h);
    g.lineTo(-0.06, 0);
    g.closePath();
    g.stroke();
    g.lineWidth = W;
    line(g, -w - 0.1, -h, w + 0.1, -h);
    line(g, -w - 0.1, h, w + 0.1, h);
  },

  /** A metronome keeps the time. */
  metronome(g, t, c) {
    const a = 0.5 * Math.sin((t / 2.1) * TAU);
    g.lineWidth = W * 0.8;
    g.beginPath();
    g.moveTo(-0.22, -0.34);
    g.lineTo(0.22, -0.34);
    g.lineTo(0.52, 0.74);
    g.lineTo(-0.52, 0.74);
    g.closePath();
    g.stroke();
    g.translate(0, 0.46);
    disc(g, 0, 0, 0.085);
    g.rotate(a);
    g.lineWidth = W * 0.7;
    line(g, 0, 0, 0, -1.22);
    g.fillStyle = c.accent;
    block(g, -0.15, -0.86, 0.3, 0.17, 0.05);
  },

  /** Two gears, teeth in teeth. */
  gears(g, t, c) {
    const big = [-0.27, 0.16, 10, 0.5], small = [0.43, -0.23, 6, 0.3];
    const toward = Math.atan2(small[1] - big[1], small[0] - big[0]);
    const stepBig = TAU / big[2], stepSmall = TAU / small[2];
    const turn = (t / 7) * TAU;
    g.save();
    g.translate(big[0], big[1]);
    gear(g, big[2], big[3], turn);
    g.restore();
    g.translate(small[0], small[1]);
    g.fillStyle = c.accent;
    gear(g, small[2], small[3], toward + Math.PI - stepSmall / 2 + (toward - turn) * (stepSmall / stepBig));
  },

  /** A row of pendulums, each a little faster than the one before: they fall out of step and find it again. */
  wave(g, t, c) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x = -0.76 + (1.52 * i) / (n - 1);
      disc(g, x, 0.52 * Math.sin((t * TAU * (6 + i)) / 13), 0.1);
    }
  },

  /** One shape turns into the next as it spins. */
  morph(g, t, c) {
    const shapes = [[0, 0.58], [4, 0.74], [3, 0.9], [5, 0.68]]; // sides, and the size at which they weigh the same
    const at = t / 1.15, i = Math.floor(at), k = ease(span(at - i, 0.3, 1));
    const from = shapes[mod(i, 4)], to = shapes[mod(i + 1, 4)];
    g.rotate(t * 0.55 - Math.PI / 2);
    g.beginPath();
    for (let s = 0; s < 144; s++) {
      const a = (s / 144) * TAU, r = lerp(from[1] * edge(from[0], a), to[1] * edge(to[0], a), k);
      g.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    g.closePath();
    g.lineWidth = W * 0.7;
    g.fill();
    g.stroke();
  },

  /** A line chases itself along a knot. */
  knot(g, t, c) {
    const at = (s) => [0.275 * (Math.sin(s) + 2 * Math.sin(2 * s)), 0.13 - 0.275 * (Math.cos(s) - 2 * Math.cos(2 * s))];
    const trace = (from, to) => {
      g.beginPath();
      for (let s = 0; s <= 90; s++) g.lineTo(...at(lerp(from, to, s / 90)));
      g.stroke();
    };
    const head = (t / 2.6) * TAU;
    g.lineWidth = W * 0.5;
    g.globalAlpha = FAINT;
    trace(0, TAU);
    g.globalAlpha = 1;
    g.lineWidth = W;
    g.strokeStyle = c.accent;
    trace(head - 2, head);
  },

  /** A pen scribbles a ring, then rubs it out from the start. */
  scribble(g, t, c) {
    const u = loop(t, 3), to = ease(span(u, 0, 0.47)), from = ease(span(u, 0.55, 0.95));
    const at = (k) => {
      const a = k * 2.2 * TAU - 1.9, r = 0.64 + 0.07 * Math.sin(a * 1.31 + 0.6) + 0.03 * Math.sin(a * 2.7) - 0.06 * k;
      return [r * Math.cos(a) + 0.05 * Math.sin(a * 0.5), 0.92 * r * Math.sin(a)];
    };
    if (to <= from) return;
    g.lineWidth = W * 0.85;
    g.beginPath();
    for (let s = 0; s <= 150; s++) g.lineTo(...at(lerp(from, to, s / 150)));
    g.stroke();
  },

  /** A square rolls along, corner over corner. */
  tumble(g, t, c) {
    const s = 0.8, floor = 0.52, e = 0.09;
    const u = mod(t / 0.85, 1), k = u < 0.72 ? Math.pow(u / 0.72, 2.3) : 1; // it tips slowly, lands, rests
    g.lineWidth = W * 0.5;
    g.globalAlpha = 0.5;
    g.setLineDash([0.22, 0.18]);
    g.lineDashOffset = k * s;
    line(g, -0.9, floor + 0.11, 0.9, floor + 0.11);
    g.setLineDash([]);
    g.globalAlpha = 1;
    g.translate(s / 2 - s * k, floor);
    g.rotate((k * Math.PI) / 2);
    g.lineWidth = 2 * e;
    g.beginPath();
    g.rect(-s + e, -s + e, s - 2 * e, s - 2 * e);
    g.fill();
    g.stroke();
  },

  /** A paper plane flies a loop; the dashes it leaves behind fade. */
  plane(g, t, c) {
    const a = (t / 2.9) * TAU, R = 0.6, n = 12, step = TAU / n;
    g.lineWidth = W * 0.55;
    g.lineCap = 'butt';
    for (let i = 0; i < n; i++) {
      const behind = mod(a - 0.3 - i * step, TAU);
      if (behind > TAU * 0.86) continue;
      g.globalAlpha = 0.8 * Math.pow(1 - behind / (TAU * 0.86), 1.2);
      g.beginPath();
      g.arc(0, 0, R, i * step, i * step + Math.min(step * 0.5, behind));
      g.stroke();
    }
    g.globalAlpha = 1;
    g.translate(R * Math.cos(a), R * Math.sin(a));
    g.rotate(a + Math.PI / 2 + 0.1 * Math.sin(t * 2.3));
    g.fillStyle = g.strokeStyle = c.accent;
    g.lineWidth = W * 0.45;
    g.beginPath();
    g.moveTo(0.29, 0);
    g.lineTo(-0.23, -0.23);
    g.lineTo(-0.1, 0);
    g.lineTo(-0.23, 0.23);
    g.closePath();
    g.fill();
    g.stroke();
  },

  /** Counting the wait: four strokes, and a fifth across. */
  tally(g, t, c) {
    const at = loop(t, 3.4) * 3.4;
    g.globalAlpha = 1 - span(at, 2.95, 3.3);
    g.lineWidth = W;
    for (let i = 0; i < 4; i++) {
      const k = ease(span(at, i * 0.44, i * 0.44 + 0.3));
      if (!k) continue;
      const x = -0.45 + i * 0.3 + 0.03;
      line(g, x, -0.58, x - 0.06 * k, -0.58 + 1.16 * k);
    }
    const k = ease(span(at, 1.85, 2.25));
    if (!k) return;
    g.strokeStyle = c.accent;
    line(g, -0.8, 0.32, -0.8 + 1.6 * k, 0.32 - 0.64 * k);
  },

  /** The spinner of a terminal: the dots of a braille letter light up in a round. */
  braille(g, t, c) {
    const head = (t / 1.7) * 8;
    DOTS.forEach(([col, row], i) => {
      const lit = Math.max(0, 1 - mod(head - i, 8) / 4.6);
      g.globalAlpha = 0.16 + 0.84 * Math.pow(lit, 1.4);
      disc(g, (col - 0.5) * 0.54, (row - 1.5) * 0.47, 0.135 + 0.025 * lit);
    });
  },

  /** A sliding puzzle: the tiles go round the one that never moves. */
  puzzle(g, t, c) {
    const cell = 0.54, side = 0.45, at = t / 0.52, step = Math.floor(at), k = ease(span(at - step, 0.08, 0.86));
    const hole = mod(step, 8);
    const put = (col, row) => block(g, (col - 1) * cell - side / 2, (row - 1) * cell - side / 2, side, side, 0.09);
    for (let j = 1; j < 8; j++) {
      const [col, row] = AROUND[(hole + j) % 8];
      if (j > 1) put(col, row);
      else put(lerp(col, AROUND[hole][0], k), lerp(row, AROUND[hole][1], k)); // the next one slides into the hole
    }
    g.fillStyle = c.accent;
    put(1, 1);
  },

  /** A pixel snake winds across its board, after the one pixel it wants. */
  snake(g, t, c) {
    const cell = 0.42, side = 0.34, head = Math.floor(t / 0.14), at = mod(head, 16);
    const put = ([col, row]) => g.fillRect((col - 1.5) * cell - side / 2, (row - 1.5) * cell - side / 2, side, side);
    if (at >= 2 && at < 12) {
      g.fillStyle = c.accent;
      g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 9);
      put(WAY[12]);
      g.fillStyle = c.ink;
    }
    for (let j = 5; j >= 0; j--) {
      g.globalAlpha = 1 - j * 0.15;
      put(WAY[mod(head - j, 16)]);
    }
  },

  /** A drop falls, and the water answers in rings. */
  drop(g, t, c) {
    const u = loop(t, 2.3), fall = span(u, 0, 0.3), y = -0.66 + 0.9 * fall * fall, water = 0.42;
    for (let i = 0; i < 3; i++) {
      const k = span(u, 0.3 + i * 0.14, 0.72 + i * 0.14);
      if (k <= 0 || k >= 1) continue;
      const wide = 0.1 + 0.74 * (1 - Math.pow(1 - k, 2));
      g.globalAlpha = Math.pow(1 - k, 1.3);
      g.lineWidth = W * (0.85 - 0.45 * k);
      g.beginPath();
      g.ellipse(0, water, wide, wide * 0.3, 0, 0, TAU);
      g.stroke();
    }
    if (fall >= 1) return;
    g.globalAlpha = 1;
    g.fillStyle = c.accent;
    g.beginPath();
    g.moveTo(0, y - 0.34);
    g.bezierCurveTo(0.22, y - 0.03, 0.21, y + 0.18, 0, y + 0.18);
    g.bezierCurveTo(-0.21, y + 0.18, -0.22, y - 0.03, 0, y - 0.34);
    g.fill();
  },

  /** A ball bounces: it flattens when it lands and stretches when it is fast. */
  bounce(g, t, c) {
    const u = loop(t, 1.05), h = 4 * u * (1 - u), floor = 0.66, r = 0.21;
    const flat = Math.max(0, 1 - h / 0.16), fast = 0.16 * Math.abs(1 - 2 * u) * (1 - flat);
    const sx = 1 + 0.32 * flat - fast * 0.6, sy = 1 - 0.32 * flat + fast;
    g.globalAlpha = 0.14 + 0.2 * (1 - h);
    g.beginPath();
    g.ellipse(0, floor + 0.07, 0.32 - 0.15 * h, 0.055 - 0.02 * h, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = c.accent;
    g.beginPath();
    g.ellipse(0, floor - r * sy - 1.02 * h, r * sx, r * sy, 0, 0, TAU);
    g.fill();
  },

  /** Two eyes look round the room, and blink. */
  eyes(g, t, c) {
    const u = loop(t, 2.6), a = u * TAU + Math.PI / 2;
    const lid = 1 - 0.9 * Math.pow(Math.sin(Math.PI * span(u, 0.9, 1)), 2);
    for (const side of [-1, 1]) {
      g.save();
      g.translate(side * 0.41, 0);
      g.scale(1, lid);
      g.lineWidth = W * 0.8;
      ring(g, 0, 0, 0.33);
      if (lid > 0.45) {
        g.fillStyle = c.accent;
        disc(g, 0.13 * Math.cos(a), 0.13 * Math.sin(a), 0.14);
      }
      g.restore();
    }
  },

  /** A sprout comes up, opens two leaves, and goes back under. */
  sprout(g, t, c) {
    const u = loop(t, 3.2), away = ease(span(u, 0.84, 1));
    const up = ease(span(u, 0.03, 0.42)) * (1 - away), open = back(span(u, 0.34, 0.62)) * (1 - away);
    const soil = 0.68, top = soil - 1.02 * up, lean = 0.05 * Math.sin(t * 2.1) * up;
    g.lineWidth = W;
    line(g, -0.5, soil, 0.5, soil);
    if (up <= 0.01) return;
    g.lineWidth = W * 0.8;
    g.beginPath();
    g.moveTo(0, soil);
    g.quadraticCurveTo(0.12 * up, (soil + top) / 2, lean, top);
    g.stroke();
    if (open <= 0) return;
    g.fillStyle = c.accent;
    for (const [side, size] of [[-1, 0.9], [1, 1.1]]) {
      const s = open * size;
      g.save();
      g.translate(lean, top + 0.04);
      g.scale(side * s, s);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(0.08, -0.34, 0.44, -0.4, 0.56, -0.28);
      g.bezierCurveTo(0.5, -0.04, 0.2, 0.06, 0, 0);
      g.fill();
      g.restore();
    }
  },

  /** A cup that is still hot: take a sip while you wait. */
  cup(g, t, c) {
    g.lineWidth = W * 0.85;
    g.beginPath();
    g.arc(0.24, 0.3, 0.19, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-0.5, 0.02);
    g.lineTo(0.26, 0.02);
    g.lineTo(0.26, 0.44);
    g.arcTo(0.26, 0.68, 0.02, 0.68, 0.24);
    g.lineTo(-0.26, 0.68);
    g.arcTo(-0.5, 0.68, -0.5, 0.44, 0.24);
    g.closePath();
    g.fill();
    g.lineCap = 'butt';
    g.lineWidth = W * 0.7;
    for (let i = 0; i < 3; i++) {
      const x = -0.36 + i * 0.24, rise = mod(t / 2.2 + i * 0.37, 1);
      const at = (v) => [x + 0.07 * Math.sin(v * 7 - t * 2.4 + i * 1.7), -0.16 - 0.7 * v];
      for (let s = 0; s < 16; s++) {
        const v = s / 16, far = Math.abs(mod(v - rise + 0.5, 1) - 0.5) * 2; // a puff climbs the line
        g.globalAlpha = Math.sin(Math.PI * v) * (0.25 + 0.75 * Math.pow(1 - far, 2));
        g.beginPath();
        g.moveTo(...at(v));
        g.lineTo(...at(v + 1 / 16 + 0.004));
        g.stroke();
      }
    }
  },

  /** A glass fills up, the water never quite still, and empties. */
  liquid(g, t, c) {
    const u = loop(t, 3.6), level = u < 0.72 ? 1 - Math.pow(1 - u / 0.72, 2) : 1 - ease((u - 0.72) / 0.28), R = 0.76;
    g.lineWidth = W * 0.8;
    ring(g, 0, 0, R);
    g.beginPath();
    g.arc(0, 0, R - W * 1.15, 0, TAU);
    g.clip();
    const top = lerp(0.74, -0.52, level);
    g.fillStyle = c.accent;
    g.beginPath();
    g.moveTo(-1, 1);
    for (let x = -1; x <= 1.001; x += 0.05) g.lineTo(x, top + 0.055 * Math.sin(x * 5 + t * 3.4) + 0.028 * Math.sin(x * 9 - t * 4.6));
    g.lineTo(1, 1);
    g.fill();
  },

  /** Three drops go round a bigger one, never quite letting go. */
  goo(g, t, c) {
    const balls = [[0, 0, 0.33]];
    for (let i = 0; i < 3; i++) {
      const a = t * 0.85 + (i * TAU) / 3, far = 0.46 + 0.16 * Math.sin(t * 1.6 + i * 2.1);
      balls.push([far * Math.cos(a), far * Math.sin(a), 0.19]);
    }
    const full = (x, y) => {
      let sum = 0;
      for (const [bx, by, r] of balls) sum += Math.pow((r * r) / ((x - bx) ** 2 + (y - by) ** 2 + 1e-6), 1.6);
      return sum >= 1;
    };
    g.beginPath();
    for (let s = 0; s < 120; s++) {
      const a = (s / 120) * TAU, dx = Math.cos(a), dy = Math.sin(a);
      let r = 1.05;
      while (r > 0 && !full(dx * r, dy * r)) r -= 0.05; // in from outside, to the first of the goo
      let lo = r, hi = r + 0.05;
      for (let n = 0; n < 6; n++) {
        const mid = (lo + hi) / 2;
        if (full(dx * mid, dy * mid)) lo = mid;
        else hi = mid;
      }
      g.lineTo(dx * lo, dy * lo);
    }
    g.closePath();
    g.fill();
  },
};

/** The names of the designs. */
export const spinnerNames = Object.keys(spinnerDesigns);

// One clock for all of them.
const live = new Set();
let frame = 0;
let fixed = null;

function tick(now) {
  frame = 0;
  for (const one of live) one.draw(now / 1000);
  if (live.size && fixed === null) frame = requestAnimationFrame(tick);
}

function wake() {
  if (!frame && live.size && fixed === null) frame = requestAnimationFrame(tick);
}

/** Stops the clock at `seconds` and draws every spinner there, for a picture or a film. `null` lets it run again. */
export function setSpinnerTime(seconds) {
  fixed = seconds;
  if (seconds === null) wake();
  else for (const one of live) one.draw(seconds);
}

/**
 * Puts a loading spinner in `target`, or draws it on `target` when that is a canvas.
 *
 *   const wait = spinner(document.querySelector('#here'), { design: 'hourglass', size: 40 });
 *   wait.stop();
 *
 * It takes the colour of the text around it, unless `color` says otherwise. `accent` colours the one detail that may differ.
 */
export function spinner(target, options = {}) {
  const opt = { design: 'orbit', size: 32, color: '', accent: '', speed: 1, label: 'Loading', ...options };
  const own = !(target instanceof HTMLCanvasElement);
  const canvas = own ? document.createElement('canvas') : target;
  if (own) target.appendChild(canvas);
  if (!canvas.hasAttribute('role')) canvas.setAttribute('role', 'progressbar');
  if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-label', opt.label);
  canvas.style.display = 'inline-block';
  canvas.style.verticalAlign = 'middle';
  const g = canvas.getContext('2d');
  const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let design = spinnerDesigns[opt.design] ? opt.design : 'orbit';
  let side = 0, ink = '', clock = 0, last = null, count = 0, seen = true;

  function measure() {
    const px = Math.max(8, opt.size || 32);
    side = Math.round(px * Math.min(3, window.devicePixelRatio || 1));
    canvas.style.width = canvas.style.height = px + 'px';
    canvas.width = canvas.height = side;
  }

  const one = {
    draw(now) {
      if (fixed !== null) clock = fixed * opt.speed;
      else {
        if (last !== null) clock += clamp(now - last, 0, 0.1) * opt.speed * (slow ? 0.5 : 1); // half speed where less motion is asked for
        last = now;
        if (!seen) return;
      }
      if (!ink || count++ % 30 === 0) ink = opt.color || getComputedStyle(canvas).color || '#000';
      const half = side / 2;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, side, side);
      g.setTransform(half * 0.94, 0, 0, half * 0.94, half, half);
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = W;
      g.fillStyle = g.strokeStyle = ink;
      spinnerDesigns[design](g, clock, { ink, accent: opt.accent || ink });
      g.restore();
    },
  };

  const watch = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => (seen = entry.isIntersecting)) : null;
  watch?.observe(canvas);
  measure();
  live.add(one);
  one.draw(performance.now() / 1000);
  wake();

  const set = (key, value, after) => {
    opt[key] = value;
    ink = '';
    after?.();
    if (fixed !== null) one.draw(fixed);
    return handle;
  };
  const handle = {
    canvas,
    design: (name) => (name === undefined ? design : set('design', name, () => (design = spinnerDesigns[name] ? name : design))),
    size: (pixels) => set('size', pixels, measure),
    color: (value) => set('color', value || ''),
    accent: (value) => set('accent', value || ''),
    speed: (value) => set('speed', value),
    stop() {
      live.delete(one);
      watch?.disconnect();
      if (own) canvas.remove();
    },
  };
  return handle;
}
