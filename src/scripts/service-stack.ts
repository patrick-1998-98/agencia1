/**
 * Stacked service cards (mobile, < 768 px). Each card's <li> is
 * position: sticky; as the next card slides over it, the card behind scales
 * down (to 0.94) and a black overlay fades in (to opacity 0.35).
 *
 * Only the inner [data-stack-scale] container gets a transform and only the
 * [data-stack-dim] overlay gets an opacity, so the sticky element is never
 * touched. Each frame reads every position first, then writes, and skips
 * writes whose rounded value did not change.
 *
 * Fallback only: where CSS scroll-driven animations are supported, the same
 * effect runs in CSS on the compositor (see ServicesGrid.astro), which keeps
 * it in step with touch and momentum scrolling. Runs only while the stack is
 * on screen and not at all on wider screens or with prefers-reduced-motion.
 */
const MIN_SCALE = 0.94;
const MAX_DIM = 0.35;

interface Layer {
  item: HTMLElement;
  scale: HTMLElement | null;
  dim: HTMLElement | null;
  /** Sticky `top` in px, cached (it only changes on resize). */
  top: number;
  lastScale: string;
  lastDim: string;
}

export function initServiceStack(root: ParentNode = document): void {
  const stack = root.querySelector<HTMLElement>('[data-service-stack]');
  if (!stack) return;
  if (CSS.supports('animation-timeline: view()') && CSS.supports('timeline-scope: --a')) return;
  const layers: Layer[] = [...stack.querySelectorAll<HTMLElement>('[data-stack-card]')].map(
    (item) => ({
      item,
      scale: item.querySelector<HTMLElement>('[data-stack-scale]'),
      dim: item.querySelector<HTMLElement>('[data-stack-dim]'),
      top: 0,
      lastScale: '',
      lastDim: '',
    }),
  );
  if (layers.length < 2) return;

  const mobile = window.matchMedia('(max-width: 767.98px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const active = () => mobile.matches && !reduced.matches;

  let frame = 0;
  let visible = false;
  let topsStale = true;

  const update = () => {
    frame = 0;
    if (!active()) return;

    // --- Read phase: layout values only, no style writes. ---
    if (topsStale) {
      for (const layer of layers) layer.top = parseFloat(getComputedStyle(layer.item).top) || 0;
      topsStale = false;
    }
    const rects = layers.map((layer) => layer.item.getBoundingClientRect());

    // --- Compute + write phase. ---
    for (let i = 0; i < layers.length - 1; i++) {
      const layer = layers[i]!;
      const bottom = rects[i]!.bottom;
      const nextTop = rects[i + 1]!.top;
      // 0 while the next card sits below this one, 1 once it rests in its slot.
      const travel = Math.max(1, bottom - layers[i + 1]!.top);
      const cover = Math.min(1, Math.max(0, (bottom - nextTop) / travel));

      // Fine rounding (sub-pixel on a ~350 px card) so changes never step.
      const scale = (1 - (1 - MIN_SCALE) * cover).toFixed(4);
      const dim = (MAX_DIM * cover).toFixed(3);
      if (scale !== layer.lastScale && layer.scale) {
        layer.scale.style.transform = scale === '1.0000' ? '' : `scale(${scale})`;
        layer.lastScale = scale;
      }
      if (dim !== layer.lastDim && layer.dim) {
        layer.dim.style.opacity = dim === '0.000' ? '' : dim;
        layer.lastDim = dim;
      }
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const reset = () => {
    for (const layer of layers) {
      layer.scale?.style.removeProperty('transform');
      layer.dim?.style.removeProperty('opacity');
      layer.lastScale = '';
      layer.lastDim = '';
    }
  };

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && active()) schedule();
  }).observe(stack);

  const onChange = () => {
    topsStale = true;
    if (active()) schedule();
    else reset();
  };
  mobile.addEventListener('change', onChange);
  reduced.addEventListener('change', onChange);
  window.addEventListener('scroll', () => visible && active() && schedule(), { passive: true });
  window.addEventListener(
    'resize',
    () => {
      topsStale = true;
      if (visible && active()) schedule();
    },
    { passive: true },
  );
}
