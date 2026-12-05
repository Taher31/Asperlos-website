import { drawGazelle, stride } from './gazelle-art';

export function startGazelles(track: HTMLElement) {
  const actors = Array.from(track.querySelectorAll('canvas'), canvas => ({
    canvas, context: canvas.getContext('2d')!, scale: 1,
  }));
  if (actors.some(a => !a.context)) return;
  const button = track.querySelector<HTMLButtonElement>('button')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gap = 224;
  let direction = document.dir === 'rtl' ? -1 : 1;
  let distance = -30, width = 0, frame = 0, last = 0;
  let visible = false, paused = false;

  function paint() {
    const unit = actors[0].scale;
    const lead = reduced.matches ? width / 2 + gap * unit / 2 : distance * unit;
    actors.forEach(({canvas, context, scale}, i) => {
      const offset = lead - i * gap * unit;
      const x = direction === 1 ? offset : width - offset;
      canvas.style.transform = `translateX(${x - 120 * scale}px) scaleX(${direction})`;
      // The smaller gazelle takes more frequent strides to keep up.
      const phase = reduced.matches ? .3 + i * .34 : (1 + distance * unit / (stride * scale) + i * .37) % 1;
      drawGazelle(context, phase, i === 1);
    });
  }

  function tick(now: number) {
    if (!last || now-last >= 1000/60 - 1) {
      const dt = last ? Math.min(60, now-last) : 0;
      last = now;
      distance += stride * dt / 880;
      // Turn around only after both animals have completely left the scene.
      if (distance > width / actors[0].scale + gap + 120) {
        direction *= -1;
        distance = -120;
      }
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!visible || document.hidden || !width) return;
    paint();
    if (!paused && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(() => {
    width = track.clientWidth;
    if (width) {
      for (const actor of actors) {
        const { canvas, context } = actor;
        actor.scale = canvas.getBoundingClientRect().height / 180;
        const pixels = Math.ceil(60 * actor.scale * Math.min(devicePixelRatio, 2));
        canvas.width = pixels * 4;
        canvas.height = pixels * 3;
        context.setTransform(pixels/60, 0, 0, pixels/60, canvas.width/2, canvas.height);
        context.lineJoin = context.lineCap = 'round';
      }
      if (distance > width / actors[0].scale + gap) distance = 0;
    }
    sync();
  }).observe(track);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '-68px 0px -64px' }).observe(track);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    button.toggleAttribute('data-paused', paused);
    button.title = (paused ? button.dataset.play : button.dataset.pause)!;
    button.setAttribute('aria-label', button.title);
    sync();
  });
}
