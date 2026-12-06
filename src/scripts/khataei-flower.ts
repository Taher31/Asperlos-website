const stem = new Path2D('M0 0 Q4 -14 0 -37 M1 -5 Q-7 -15 -18 -13 Q-25 -13 -22 -8 Q-20 -6 -19 -9 M1 -9 Q6 -22 21 -20');
const leaves = new Path2D('M-4 -10 Q-5 -21 -20 -20 Q-16 -18 -14 -15 Q-11 -11 -4 -10 M5 -14 Q10 -25 24 -22 Q19 -20 16 -17 Q12 -13 5 -14');
const petal = new Path2D('M0 4 C-5 -1 -11 -7 -6 -13 Q-1 -16 0 -21 Q2 -17 6 -14 C11 -8 5 0 0 4');
const vein = new Path2D('M0 2 Q-3 -4 0 -12 Q3 -4 0 2');
const cup = new Path2D('M0 9 Q-6 3 -13 4 Q-9 -2 0 3 Q9 -2 13 4 Q6 3 0 9');

export function drawFlower(c: CanvasRenderingContext2D, bloom: number, bend: number) {
  c.clearRect(-60, -90, 120, 90);
  if (!bloom) return;
  c.save();
  c.globalAlpha = Math.min(1, bloom * 2);
  c.scale(.5 + .5 * bloom, bloom * (2 - bloom));
  c.transform(1, 0, -.23 * bend, 1, 0, 0);
  c.strokeStyle = '#986624';
  c.lineWidth = 2;
  c.stroke(stem);
  c.lineWidth = 1.2;
  c.fillStyle = '#dfb055';
  c.fill(leaves);
  c.stroke(leaves);
  c.translate(0, -37);
  c.rotate(.14 * bend);
  c.scale(.34 + .66 * bloom, .72 + .28 * bloom);
  c.strokeStyle = '#bc862f';
  for (const angle of [-1.32, 1.32, -.72, .72, 0]) {
    c.save();
    c.rotate(angle * bloom);
    c.fillStyle = Math.abs(angle) === .72 ? '#3265a6' : '#193b78';
    c.fill(petal);
    c.stroke(petal);
    c.fillStyle = '#a4d3d3';
    c.fill(vein);
    c.restore();
  }
  c.fillStyle = '#e6ba62';
  c.fill(cup);
  c.stroke(cup);
  c.beginPath();
  c.arc(0, -1, 3.5, 0, Math.PI * 2);
  c.fillStyle = '#fff1b5';
  c.fill();
  c.stroke();
  c.restore();
}
