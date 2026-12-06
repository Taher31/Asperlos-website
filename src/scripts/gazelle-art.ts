// Pen outlines and ochre washes in a 240 × 180 frame. The origin is at ground level.
const ink = '#67452d';
const ivory = '#fff4d9';
const paths = new Map<string, Path2D>();
type Paint = CanvasRenderingContext2D;
type Point = [number, number];

export interface Gesture {
  stand: number;
  sniff: number;
  look: number;
  ears: number;
  walk: number;
  step: number;
  lift: number;
}

const bounding: Gesture = { stand: 0, sniff: 0, look: 0, ears: 0, walk: 0, step: 0, lift: 1 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function rotate(x: number, y: number, angle: number): Point {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return [x*cos - y*sin, x*sin + y*cos];
}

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

function body(c: Paint, young: boolean, height: number, pitch: number, gesture: Gesture) {
  const { look, ears, sniff } = gesture;
  // Swing about the shoulder. At full reach the tip of the muzzle meets
  // the flower at (75, -37), even as the body shifts its weight.
  const [neckX, neckY] = rotate(17, -37, look * .35);
  const sniffAngle = .84;
  const [noseX, noseY] = rotate(25, 1.5, sniffAngle);
  const [reachX, reachY] = rotate(75 - noseX, height - 37 - noseY, -pitch);
  const arc = Math.sin(Math.PI * sniff);
  const headX = mix(22 + neckX, reachX, sniff) + 5 * arc;
  const headY = mix(neckY, reachY, sniff) - 4 * arc;
  const tilt = mix(-pitch * .72 + look * .38, sniffAngle - pitch, sniff);
  const onHead = (x: number, y: number): Point => {
    const [dx, dy] = rotate(x, y, tilt);
    return [headX + dx, headY + dy];
  };
  const nape = onHead(-4, -3);
  const jaw = onHead(4, 3);
  const [dx, dy] = rotate(-6, 13, mix(look * .35, 1.48, sniff));
  const chestX = mix(40, 38, sniff), chestY = mix(-9, -2, sniff);

  // Upturned dark-tipped brush, curved flank and pale underbelly.
  c.save();
  c.translate(-37, -8);
  c.rotate(-.8 * gesture.stand);
  c.translate(37, 8);
  shape(c, 'M-35 -4 Q-50 -2 -49 -15 Q-46 -9 -38 -11Z', ivory);
  shape(c, 'M-49 -15 Q-47 -10 -36 -10 L-37 -8 Q-47 -6 -49 -15', ink, 0);
  c.restore();

  // The neck shares the outline and wash of the torso so its base bends
  // smoothly with the head. Keep these changing curves out of the path cache.
  c.beginPath();
  c.moveTo(-39, 5);
  c.bezierCurveTo(-46, -11, -34, -18, -18, -14);
  c.quadraticCurveTo(1, -10, 13, -15);
  c.bezierCurveTo(25, -18, nape[0]+dx, nape[1]+dy, ...nape);
  c.lineTo(...jaw);
  c.bezierCurveTo(jaw[0]+dx, jaw[1]+dy, chestX, chestY, 31, 5);
  c.quadraticCurveTo(24, 19, 6, 15);
  c.quadraticCurveTo(-8, 12, -15, 9);
  c.quadraticCurveTo(-29, 16, -39, 5);
  c.closePath();
  c.fillStyle = coat(c, -16, 15);
  c.fill();
  c.lineWidth = 1.15;
  c.strokeStyle = ink;
  c.stroke();

  c.beginPath();
  const throat = onHead(1, 1);
  c.moveTo(-39, 3);
  c.quadraticCurveTo(-40, -7, -34, -10);
  c.quadraticCurveTo(-37, -3, -31, 3);
  c.quadraticCurveTo(-19, 0, -10, 3);
  c.quadraticCurveTo(17, 12, 28, 2);
  c.bezierCurveTo(chestX-3, chestY-5, throat[0]+dx, throat[1]+dy, ...throat);
  c.lineTo(...onHead(3.5, 2.5));
  c.bezierCurveTo(jaw[0]+dx-1, jaw[1]+dy-1, chestX-1, chestY-1, 30, 5);
  c.quadraticCurveTo(23, 18, 6, 14);
  c.lineTo(-15, 8);
  c.quadraticCurveTo(-32, 16, -39, 3);
  c.fillStyle = ivory;
  c.fill();
  shape(c, 'M-26 2 C-11 -5 2 9 20 3 C1 13 -11 -1 -26 2', '#946330', 0);
  shape(c, 'M-32 -12 C-16 -17 -8 -6 12 -12', undefined, 1, '#f8d697');
  c.beginPath();
  c.moveTo(17, -11);
  c.quadraticCurveTo(29, -15, headX + dx, headY + dy);
  c.stroke();
  if (young) {
    shape(c, 'M-20 -9h2m6 2h2m6 1h2m6 0h2M-15 -5h2m6 2h2', undefined, 2, ivory);
  }

  c.save();
  c.translate(headX, headY);
  c.rotate(tilt);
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
  c.save();
  c.translate(1, -6);
  c.rotate(.7 * ears);
  shape(c, 'M-1 1 Q-9 -3 -8 -12 Q0 -7 1 0Z', '#bd9059');
  c.restore();
  shape(c, 'M-6 -3 C-1 -12 7 -10 12 -5 L23 0 Q27 2 23 5 L11 5 Q4 10 0 6', coat(c, -8, 6));
  shape(c, 'M0 4 Q5 7 10 2 L22 3 L22 4 L10 4 Q5 9 0 6', ivory, 0);
  c.save();
  c.translate(-4, -3);
  c.rotate(.5 * ears - .28 * sniff);
  shape(c, 'M2 -1 Q-3 -7 -16 -8 Q-10 3 -1 2', '#f2d59b');
  shape(c, 'M-1 0 Q-8 0 -13 -6 Q-4 -4 -1 0', '#946330', 0);
  c.restore();
  shape(c, 'M2 -3 Q6 -7 11 -2 L19 1', undefined, 1.6, ivory);
  shape(c, 'M1 -3 Q7 -4 10 -1 Q6 3 3 -2Z M21 0 Q25 -.5 25 1.5 Q24 5 21 0', '#362824', .55);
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

// During the first half-step each planted hoof travels back 25 units.
// On the return it lifts clear of the ground, alternating left and right.
export const walkStride = 50;
function walkingPose(pose: number[], g: Gesture, far: boolean) {
  const sway = Math.cos(4 * Math.PI * g.step) * g.walk;
  pose[0] = mix(pose[0], 65 - g.sniff * 2 + sway, g.stand);
  pose[1] = mix(pose[1], .09 * g.sniff + .018 * sway, g.stand);
  for (const i of [2, 5]) {
    const hind = i === 5;
    const t = (g.step + (far ? .5 : 0) + (hind ? .72 : 0)) % 1;
    const swing = t < .5 ? .25 - t : -.25 * Math.cos((t - .5) * Math.PI * 2);
    const lift = t < .5 ? 0 : Math.sin((t - .5) * Math.PI * 2);
    const travel = walkStride * swing * g.walk;
    const stance = hind ? (far ? -21 : -35) : (far ? 34 : 22);
    pose[i] = mix(pose[i], stance + travel, g.stand);
    pose[i+1] = mix(pose[i+1], -9 * lift * g.walk, g.stand);
    pose[i+2] = mix(pose[i+2], (hind ? 13 : 2) + travel, g.stand);
  }
}

export function drawGazelle(c: Paint, phase: number, young: boolean, gesture = bounding) {
  const near = poseAt(phase), far = poseAt(phase + .043);
  const drop = (1 - gesture.lift) * Math.max(0, near[0] - 60);
  for (const pose of [near, far]) {
    pose[0] -= drop;
    pose[3] += drop;
    pose[6] += drop;
    if (gesture.stand) walkingPose(pose, gesture, pose === far);
  }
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
  body(c, young, height, pitch, gesture);
  c.restore();
  leg(c, near, height, pitch, true, false);
  leg(c, near, height, pitch, false, false);
}
