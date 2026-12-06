import { stride, walkStride, type Gesture } from './gazelle-art';

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const approach = (from: number, to: number, by: number) => from + clamp(to - from, -by, by);
const landing = .79; // Both pairs of hooves are close to the ground.

class Gazelle {
  x = 0;
  facing = 1;
  phase = landing;
  flight?: { from: number; to: number; elapsed: number; duration: number };
  pose: Gesture = { stand: 0, sniff: 0, look: 0, ears: 0, walk: 0, step: 0, lift: 1 };

  constructor(readonly size: number) {}

  jump(to: number, duration: number, lift = 1, facing = Math.sign(to - this.x)) {
    this.facing = facing;
    this.pose.lift = lift;
    this.flight = { from: this.x, to, elapsed: 0, duration };
  }

  advance(dt: number) {
    const f = this.flight;
    if (!f) return;
    f.elapsed += dt;
    const t = Math.min(1, f.elapsed / f.duration);
    this.x = f.from + (f.to - f.from) * t;
    this.phase = (landing + t) % 1;
    if (t === 1) this.flight = undefined;
  }

  // Replan only on the ground. Reserve the last stride for two quiet steps.
  seek(target: number, dt: number, quiet = false) {
    if (this.flight || this.pose.sniff > .2) return false;
    const delta = target - this.x;
    const distance = Math.abs(delta);
    if (distance < 1) return true;
    this.facing = Math.sign(delta);
    if (distance > 108 * this.size) {
      const length = Math.min(distance - (quiet ? walkStride * this.size : 0), 295 * this.size);
      const fraction = length / (295 * this.size);
      this.jump(this.x + length * this.facing, .31 + fraction * .21, .4 + .42 * fraction);
    } else {
      const move = Math.min(distance, dt * this.size * (quiet ? 78 : 138));
      this.x += move * this.facing;
      this.pose.walk = approach(this.pose.walk, 1, dt * 14);
      this.pose.step = (this.pose.step + move / (walkStride * this.size)) % 1;
    }
    return false;
  }
}

// Positions and velocities are in drawing units, so touch and desktop use
// identical landing positions relative to the flower, regardless of pixel density.
export class Meadow {
  readonly adult = new Gazelle(1);
  readonly fawn = new Gazelle(.8);
  readonly pair = [this.adult, this.fawn];
  mode: 'run' | 'hover' | 'leap' = 'run';
  flower = { x: 0, bloom: 0, bend: 0 };
  private target = 0;
  private pointerY = -90;
  private still = 0;
  private contact = 0;
  private side = 1;
  private retreat = 0;
  private alert = 0;
  private cooldown = 0;
  private fawnJumped = false;
  private adultJumped = false;
  private delay = 0;

  constructor(readonly width: number, private direction: number) {
    this.enter(-30);
  }

  private enter(offset: number) {
    this.adult.x = this.direction > 0 ? offset : this.width - offset;
    this.fawn.x = this.adult.x - 224 * this.direction;
    for (const actor of this.pair) {
      actor.facing = this.direction;
      actor.flight = undefined;
      actor.phase = landing;
    }
  }

  leave() {
    if (this.mode === 'run') return;
    this.direction = this.mode === 'leap' ? this.side : Math.sign(this.adult.x - this.fawn.x) || this.side;
    this.mode = 'run';
    this.contact = this.retreat = this.alert = 0;
  }

  point(x: number, y: number, sudden: boolean) {
    if (this.mode === 'leap') return;
    const goal = clamp(x, 26, this.width - 26);
    if (sudden && this.cooldown <= 0) {
      this.retreat = Math.sign(this.fawn.x - x) || -this.fawn.facing;
      this.cooldown = 1.6;
    }
    if (this.mode !== 'hover' || Math.hypot(goal - this.target, y - this.pointerY) > 7 || this.retreat) {
      const arrival = this.fawn.flight?.to ?? this.fawn.x;
      if (this.mode !== 'hover' || (goal - arrival) * this.side < -25)
        this.side = Math.sign(goal - arrival) || this.fawn.facing;
      if (goal < 135) this.side = -1;
      if (goal > this.width - 135) this.side = 1;
      this.target = goal;
      this.pointerY = y;
      this.contact = this.still = 0;
      this.mode = 'hover';
    }
  }

  click(x: number) {
    this.mode = 'leap';
    this.target = clamp(x, 26, this.width - 26);
    const arrival = this.fawn.flight?.to ?? this.fawn.x;
    this.side = this.target > arrival ? 1 : -1;
    if (this.target < 260) this.side = -1;
    if (this.target > this.width - 260) this.side = 1;
    this.fawnJumped = this.adultJumped = false;
    this.retreat = this.alert = this.contact = this.still = 0;
  }

  private run() {
    const outside = (a: Gazelle) => this.direction === 1 ? a.x > this.width + 105 : a.x < -105;
    if (this.pair.every(outside)) {
      this.direction *= -1;
      this.enter(-115);
    }
    const gap = (this.adult.x - this.fawn.x) * this.direction;
    for (const a of this.pair) {
      if (a.flight || outside(a) || a.pose.sniff > .2) continue;
      const trailing = gap > 0 ? a === this.fawn : a === this.adult;
      const pace = trailing ? clamp(1 + (Math.abs(gap) - 224) / stride, .7, 1.42) : 1;
      a.jump(a.x + stride * a.size * this.direction, .88 * a.size / pace);
    }
  }

  private hover(dt: number) {
    const { fawn, adult, target, side } = this;
    // Keep the adult on its current side of the pair when there is room.
    const near = target - side * 230, opposite = target + side * 164;
    const room = (x: number) => x >= 65 && x <= this.width - 65;
    const adultLanding = adult.flight?.to ?? adult.x;
    const watch = room(near) && (!room(opposite) || Math.abs(near-adultLanding) < Math.abs(opposite-adultLanding))
      ? near : opposite;
    if (!adult.flight) {
      if (Math.abs(watch - adult.x) > 30) adult.seek(watch, dt);
      else adult.facing = Math.sign(target - adult.x);
    }

    if (this.retreat && !fawn.flight && fawn.pose.sniff < .25) {
      const to = clamp(fawn.x + this.retreat * 107, 40, this.width - 40);
      fawn.jump(to, .47, .65, -this.retreat);
      this.alert = .95;
      this.retreat = 0;
    }
    if (this.retreat || this.alert > 0) return false;

    // The nose meets the outer petal, 16 units from the flower's center.
    const stop = target - side * (75 + 16) * fawn.size;
    if (fawn.flight || (Math.abs(fawn.x-stop) >= 1 && !fawn.seek(stop, dt, true))) return false;
    fawn.facing = side;
    return this.still > 1.28;
  }

  private leap(dt: number) {
    const { fawn, adult, target, side } = this;
    if (!this.fawnJumped && fawn.seek(target - side * 132, dt)) {
      fawn.jump(target + side * 132, .7);
      this.fawnJumped = true;
      this.delay = .4;
    }
    if (!this.adultJumped) {
      const start = target - side * (this.fawnJumped ? 165 : 264);
      if (adult.seek(start, dt) && this.fawnJumped && this.delay <= 0) {
        adult.jump(target + side * 165, .83);
        this.adultJumped = true;
      }
    }
    if (this.fawnJumped && !fawn.flight && (fawn.x-target)*side < 180)
      fawn.jump(target + side * 342, .6, .78);
    if (this.adultJumped && !adult.flight) this.leave();
    this.delay -= dt;
  }

  update(dt: number) {
    this.still += dt;
    this.cooldown -= dt;
    this.alert -= dt;
    for (const a of this.pair) {
      a.advance(dt);
      a.pose.walk = approach(a.pose.walk, 0, dt * 6);
    }
    let sniffing = false;
    if (this.mode === 'run') this.run();
    else if (this.mode === 'leap') this.leap(dt);
    else sniffing = this.hover(dt);

    const attentive = this.mode === 'hover';
    for (const a of this.pair) {
      const g = a.pose;
      const alarm = a === this.fawn && (this.alert > 0 || this.retreat !== 0);
      const gaze = a === this.adult
        ? (100 + this.pointerY * .5 - 40 * (1 - this.fawn.pose.sniff)) / 85
        : (this.pointerY + 82) / 90;
      g.stand = approach(g.stand, a.flight ? 0 : 1, dt * 8);
      g.look = approach(g.look, alarm ? -.7 : attentive ? clamp(gaze, -.7, 1) * g.stand : 0, dt * 4);
      g.ears = approach(g.ears, alarm ? 1 : attentive ? .65 + .3 * Math.cos(this.still * 9) : 0, dt * 7);
      g.sniff = approach(g.sniff, sniffing && a === this.fawn ? 1 : 0, dt * (sniffing ? 1.8 : 5));
    }

    const open = this.mode === 'leap' || (attentive && this.still >= 1);
    const flower = this.flower;
    if (open && flower.x !== this.target) {
      flower.x = this.target;
      flower.bloom = flower.bend = 0;
    }
    flower.bloom = approach(flower.bloom, open ? 1 : 0, dt * 2.8);
    if (sniffing && this.fawn.pose.sniff > .92) this.contact += dt;
    flower.bend = this.side * Math.sin(this.contact * 6) * Math.exp(-this.contact * 2);
    if (this.contact > 1.65) this.leave();
  }
}
