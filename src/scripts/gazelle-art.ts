// Pen outlines and ochre washes in a 240 × 180 frame. The origin is at ground level.
const ink = '#67452d';
const ivory = '#fff4d9';
const paths = new Map<string, Path2D>();
type Paint = CanvasRenderingContext2D;

function shape(c: Paint, d: string, fill?: string | CanvasGradient, width = 1.15, stroke = ink) {
  let path = paths.get(d);
  if (!path) paths.set(d, path = new Path2D(d));
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (width) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(path); }
}

function coat(c: Paint, top: number, bottom: number) {
  const wash = c.createLinearGradient(0, top, 0, bottom);
  wash.addColorStop(0, '#a66d33');
  wash.addColorStop(.28, '#d5a461');
  wash.addColorStop(.62, '#e6bc80');
  wash.addColorStop(1, '#fff1cb');
  return wash;
}

function body(c: Paint, young: boolean, pitch: number) {
  // Upturned dark-tipped brush, curved flank and pale underbelly.
  shape(c, 'M-35 -4 Q-50 -2 -49 -15 Q-46 -9 -38 -11Z', ivory);
  shape(c, 'M-49 -15 Q-47 -10 -36 -10 L-37 -8 Q-47 -6 -49 -15', ink, 0);
  shape(c, 'M-39 5 C-46 -11 -34 -18 -18 -14 Q1 -10 13 -15 C25 -18 28 -26 34 -40 L44 -37 C38 -23 40 -9 31 5 Q24 19 6 15 Q-8 12 -15 9 Q-29 16 -39 5Z', coat(c,-16,15));
  shape(c, 'M-39 3 Q-40 -7 -34 -10 Q-37 -3 -31 3 Q-19 0 -10 3 Q17 12 28 2 C39 -10 34 -25 42 -36 L44 -36 C38 -21 39 -9 30 5 Q23 18 6 14 L-15 8 Q-32 16 -39 3', ivory, 0);
  shape(c, 'M-26 2 C-11 -5 2 9 20 3 C1 13 -11 -1 -26 2', '#946330', 0);
  shape(c, 'M-32 -12 C-16 -17 -8 -6 12 -12 M17 -11 Q29 -15 33 -29', undefined, 1, '#f8d697');
  if (young) {
    shape(c, 'M-20 -9h2m6 2h2m6 1h2m6 0h2M-15 -5h2m6 2h2', undefined, 2, ivory);
  }

  c.save();
  c.translate(39, -37);
  c.rotate(-pitch * .72);
  // Swept, ringed horns on the adult only.
  if (!young) {
    for (const far of [true, false]) {
      c.save();
      if (far) { c.translate(4, -1); c.rotate(.19); }
      shape(c, 'M5 -6 C-7 -11 -10 -24 -23 -21 C-30 -20 -34 -15 -40 -19 C-36 -13 -28 -18 -23 -18 C-12 -21 -9 -7 1 -4Z', far ? '#8f6840' : '#ac8146', 1);
      shape(c, 'M0 -7 C-9 -12 -13 -24 -26 -19', undefined, .85, '#f4d99e');
      shape(c, 'M-2 -11l-2 3m-1 -5l-2 2m-1 -5l-2 3m-1 -5l-2 2', undefined, 1);
      c.restore();
    }
  }
  shape(c, 'M0 -5 Q-8 -9 -7 -18 Q1 -13 2 -6Z', '#bd9059');
  shape(c, 'M-6 -3 C-1 -12 7 -10 12 -5 L23 0 Q27 2 23 5 L11 5 Q4 10 0 6', coat(c, -8, 6));
  shape(c, 'M0 4 Q5 7 10 2 L22 3 L22 4 L10 4 Q5 9 0 6', ivory, 0);
  shape(c, 'M-2 -4 Q-7 -10 -20 -11 Q-14 0 -5 -1', '#f2d59b');
  shape(c, 'M-5 -3 Q-12 -3 -17 -9 Q-8 -7 -5 -3', '#946330', 0);
  shape(c, 'M2 -3 Q6 -7 11 -2 L19 1', undefined, 1.6, ivory);
  shape(c, 'M1 -3 Q7 -4 10 -1 Q6 3 3 -2Z M21 0 Q27 0 24 3 Q22 3 21 0', '#362824', .55);
  shape(c, 'M6 -2h.3', undefined, 1, 'white');
  shape(c, 'M19 3.5h4', undefined, .75);
  c.restore();
}

// A bound from hind-leg push-off through suspension to foreleg landing.
// Rows give body height and pitch, then toe x, toe y and cannon angle per leg.
// During stance the toe travels backwards by 33 units per sample, matching
// the 330-unit stride so the hoof stays planted as the body passes over it.
export const stride = 330;
const poses = [
  [60, -.24,  14, -38, -73,  -66,   0, -28],
  [80, -.24,  38, -61, -39,  -86, -35, -49],
  [92, -.14,  74, -73,  39,  -91, -62, -61],
  [96, -.02,  84, -76,  56,  -88, -74, -59],
  [92,  .09,  84, -61,  50,  -69, -65, -41],
  [80,  .18,  76, -33,  43,  -41, -43,   0],
  [60,  .23,  66,   0,  37,   -7, -25,  34],
  [50,  .12,  33,   0,   8,   12, -12,  46],
  [46,    0,   0,   0, -24,    0,   0,  35],
  [50, -.15, -10, -15, -62,  -33,   0,   5],
];

function poseAt(phase: number) {
  const p = phase * poses.length;
  const t = p - Math.floor(p);
  const row = (n: number) => poses[(Math.floor(p) + n + poses.length) % poses.length];
  const [a,b,e,f] = [row(-1), row(0), row(1), row(2)];
  // Cyclic cubic interpolation. Keep the planted portion of the stride linear.
  return b.map((v,k) => {
    if ((k === 2 || k === 5) && b[k+1] === 0 && e[k+1] === 0) return v + (e[k]-v)*t;
    return v + .5*t*(e[k]-a[k] + t*(2*a[k]-5*v+4*e[k]-f[k] + t*(3*(v-e[k])+f[k]-a[k])));
  });
}

type Point = [number, number];

function leg(c: Paint, pose: number[], height: number, pitch: number, hind: boolean, far: boolean) {
  const i = hind ? 5 : 2;
  const x = hind ? -27 : 22;
  const root: Point = [x*Math.cos(pitch), -height + x*Math.sin(pitch)];
  const toe: Point = [pose[i], Math.min(0, pose[i+1])];
  const angle = pose[i+2] * Math.PI / 180;
  const joint: Point = [toe[0] - 28*Math.sin(angle), toe[1] - 28*Math.cos(angle)];
  // Two-link inverse kinematics. The stifle bends forward, the elbow back.
  const dx = joint[0]-root[0], dy = joint[1]-root[1];
  const d = Math.max(1, Math.hypot(dx,dy)), upper = hind ? 21 : 18;
  const along = (d*d + upper*upper - 22*22) / (2*d);
  const bend = Math.sqrt(Math.max(0, upper*upper - along*along)) * (hind ? 1 : -1);
  const knee: Point = [root[0]+(along*dx+bend*dy)/d, root[1]+(along*dy-bend*dx)/d];

  const limb = (a: Point, b: Point, w: number, end: number, muscle = false) => {
    const len = Math.hypot(b[0]-a[0], b[1]-a[1]);
    c.save();
    c.translate(...a);
    c.rotate(Math.atan2(b[1]-a[1], b[0]-a[0]));
    c.beginPath();
    c.moveTo(0, -w);
    c.bezierCurveTo(len*.48, -w, len*.79, -end, len, -end);
    c.quadraticCurveTo(len+end*1.4, 0, len, end);
    c.bezierCurveTo(len*.65, end, len*.36, muscle ? w*1.15 : w, 0, w);
    c.fillStyle = far ? '#b38a5a' : muscle ? coat(c, -w*2, w*1.4) : '#efd099';
    c.fill();
    c.lineWidth = 1.05;
    c.strokeStyle = ink;
    c.stroke();
    c.restore();
  };
  const ankle: Point = [toe[0]-4*Math.sin(angle), toe[1]-4*Math.cos(angle)];
  limb(joint, ankle, 1.8, 1.3);
  limb(knee, joint, hind ? 3.7 : 2.8, 1.9);
  limb(root, knee, hind ? 10 : 5.7, hind ? 3.9 : 2.8, true);
  c.save();
  c.translate(...toe);
  c.rotate(-angle);
  shape(c, 'M-1.6 -5 L1.4 -5 L3 0 L-1.7 -.6Z', '#513726', .5);
  c.restore();
}

export function drawGazelle(c: Paint, phase: number, young: boolean) {
  const near = poseAt(phase), far = poseAt(phase + .043);
  const [height, pitch] = near;
  c.clearRect(-120, -180, 240, 180);
  const lift = (height-46)/50;
  c.fillStyle = `rgba(138,100,22,${.19 - lift*.12})`;
  c.beginPath();
  c.ellipse(0,-2,47-lift*15,1.8,0,0,Math.PI*2);
  c.fill();

  leg(c, far, height, pitch, true, true);
  leg(c, far, height, pitch, false, true);
  c.save();
  c.translate(0,-height);
  c.rotate(pitch);
  body(c, young, pitch);
  c.restore();
  leg(c, near, height, pitch, true, false);
  leg(c, near, height, pitch, false, false);
}
