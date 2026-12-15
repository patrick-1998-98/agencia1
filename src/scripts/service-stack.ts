/**
 * Stacked service cards (home, < 768 px). Each card is position: sticky; as
 * the next one slides over it, the card behind shrinks (to scale 0.94) and
 * darkens (to brightness 0.65). This only writes a 0–1 `--cover` value per
 * card; the scale and filter are derived from it in CSS.
 *
 * Runs only while the stack is on screen, at most once per frame, and not at
 * all on wider screens or with prefers-reduced-motion.
 */
export function initServiceStack(root: ParentNode = document): void {
  const stack = root.querySelector<HTMLElement>('[data-service-stack]');
  if (!stack) return;
  const cards = [...stack.querySelectorAll<HTMLElement>('[data-stack-card]')];
  if (cards.length < 2) return;

  const mobile = window.matchMedia('(max-width: 767.98px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let frame = 0;
  let visible = false;

  const update = () => {
    frame = 0;
    for (let i = 0; i < cards.length - 1; i++) {
      const card = cards[i]!;
      const next = cards[i + 1]!;
      const rect = card.getBoundingClientRect();
      const nextTop = next.getBoundingClientRect().top;
      // How far the next card has travelled over this one: 0 when it sits just
      // below, 1 when it rests in its own sticky slot.
      const resting = parseFloat(getComputedStyle(next).top) || 0;
      const start = rect.bottom;
      const travel = Math.max(1, start - resting);
      const cover = Math.min(1, Math.max(0, (start - nextTop) / travel));
      card.style.setProperty('--cover', cover.toFixed(3));
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const reset = () => {
    for (const card of cards) card.style.removeProperty('--cover');
  };

  const active = () => mobile.matches && !reduced.matches;

  const onScroll = () => {
    if (visible && active()) schedule();
  };

  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && active()) schedule();
  });
  observer.observe(stack);

  const onChange = () => (active() ? schedule() : reset());
  mobile.addEventListener('change', onChange);
  reduced.addEventListener('change', onChange);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
}
