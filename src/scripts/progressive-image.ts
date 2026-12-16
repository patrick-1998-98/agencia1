/**
 * Progressive images (see components/ui/ProgressiveImage.astro).
 *
 * Marks each one as loaded so its CSS fade-in runs. Images that finished
 * loading before this ran are marked at once; a failed load is marked too,
 * so the alt text or broken-image state is never left invisible.
 *
 * Deferred ones (kept in a <template>) are added to the page only when they
 * come within DEFER_MARGIN of the viewport.
 */
const DEFER_MARGIN = '600px 0px';

function watchLoad(root: ParentNode): void {
  for (const img of root.querySelectorAll<HTMLImageElement>(
    'img[data-progressive]:not([data-loaded])',
  )) {
    const done = () => img.setAttribute('data-loaded', '');
    if (img.complete && img.naturalWidth > 0) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  }
}

let deferObserver: IntersectionObserver | undefined;

/** Swaps each deferred <template> in a box for the image it holds. */
function reveal(box: Element): void {
  for (const template of box.querySelectorAll<HTMLTemplateElement>(
    ':scope > template[data-progressive-defer]',
  )) {
    template.replaceWith(template.content.cloneNode(true));
  }
  watchLoad(box);
}

export function initProgressiveImages(): void {
  watchLoad(document);

  const templates = document.querySelectorAll<HTMLTemplateElement>(
    'template[data-progressive-defer]',
  );
  if (!templates.length) return;
  deferObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        deferObserver?.unobserve(entry.target);
        reveal(entry.target);
      }
    },
    { rootMargin: DEFER_MARGIN },
  );
  // A <template> has no box of its own: observe the box the image fills.
  for (const template of templates) {
    if (template.parentElement) deferObserver.observe(template.parentElement);
  }
}
