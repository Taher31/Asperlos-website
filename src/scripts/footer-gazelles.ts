import { drawGazelle } from './gazelle-art';
import { drawFlower } from './khataei-flower';
import { Meadow } from './gazelle-motion';

export function startGazelles(track: HTMLElement) {
  const layers = Array.from(track.querySelectorAll('canvas'), canvas => ({
    canvas, context: canvas.getContext('2d')!,
  }));
  if (layers.some(layer => !layer.context)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const direction = document.dir === 'rtl' ? -1 : 1;
  let scene: Meadow;
  let unit = 0, frame = 0, last = 0;
  let visible = false;
  let pending: number | undefined;
  let previous: { x: number; y: number; time: number } | undefined;

  function paint() {
    scene.pair.forEach((actor, i) => {
      const {canvas, context} = layers[i];
      const still = reduced.matches;
      const x = still ? scene.width / 2 + direction * (i ? -112 : 112) : actor.x;
      const facing = still ? direction : actor.facing;
      canvas.style.transform = `translateX(${unit * (x - 120 * actor.size)}px) scaleX(${facing})`;
      if (x < -110 || x > scene.width + 110) return;
      drawGazelle(context, still ? .3 + i * .34 : actor.phase, i === 1, still ? undefined : actor.pose);
    });
    const {canvas, context} = layers[2];
    const {x, bloom, bend} = scene.flower;
    if (!bloom) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        drawFlower(context, 0, 0);
      }
      return;
    }
    canvas.hidden = false;
    canvas.style.transform = `translateX(${unit * (x - 60 * scene.fawn.size)}px)`;
    drawFlower(context, bloom, bend);
  }

  function tick(now: number) {
    if (!last || now - last >= 1000/60 - 1) {
      scene.update(last ? Math.min(.06, (now - last) / 1000) : 0);
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function resetPointer() {
    previous = undefined;
    if (scene?.mode === 'hover') scene.leave();
  }

  function plant(x: number) {
    if (!unit || !visible) {
      pending = x;
      return;
    }
    pending = undefined;
    scene.plant(x / unit);
    if (reduced.matches) scene.flower.bloom = 1;
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!visible || document.hidden || !unit || reduced.matches) resetPointer();
    if (!visible || document.hidden || !unit) return;
    if (pending !== undefined) plant(pending);
    else paint();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    unit = height ? layers[0].canvas.getBoundingClientRect().height / 180 : 0;
    if (unit && width) {
      if (!scene || Math.abs(scene.width - width/unit) > 1) {
        previous = undefined;
        scene = new Meadow(width / unit, direction);
      }
      layers.forEach(({canvas, context}, i) => {
        const base = i === 2 ? 30 : 60;
        const scale = unit * (i === 0 ? 1 : scene.fawn.size);
        const pixels = Math.ceil(base * scale * Math.min(devicePixelRatio, 2));
        canvas.width = pixels * 4;
        canvas.height = pixels * 3;
        context.setTransform(pixels/base, 0, 0, pixels/base, canvas.width/2, canvas.height);
        context.lineJoin = context.lineCap = 'round';
      });
    }
    sync();
  }).observe(track);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(track);
  reduced.addEventListener('change', () => {
    if (scene) {
      scene.leave();
      scene.flower.bloom = 0;
    }
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('blur', resetPointer);

  track.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || !visible || !unit) return;
    const x = event.offsetX / unit, y = (event.offsetY - track.clientHeight) / unit;
    const time = event.timeStamp;
    let sudden = false;
    if (previous) {
      const dt = Math.min(80, Math.max(8, time - previous.time));
      const fawn = scene.fawn;
      const distance = Math.hypot(x - fawn.x, y + 60);
      const was = Math.hypot(previous.x - fawn.x, previous.y + 60);
      sudden = distance < 90 && (was - distance) * unit / dt > .55;
    }
    scene.point(x, y, sudden);
    previous = { x, y, time };
  });
  track.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') resetPointer();
  });
  return plant;
}
