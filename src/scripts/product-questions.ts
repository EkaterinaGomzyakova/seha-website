// Keep native details as the no-JavaScript fallback; enhance both directions
// without removing the answer before its closing animation has finished.
document.querySelectorAll<HTMLElement>('[data-product-questions]').forEach((group) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controls = new Map<HTMLDetailsElement, (expanded: boolean) => void>();

  group.querySelectorAll<HTMLDetailsElement>('details').forEach((details) => {
    const summary = details.querySelector<HTMLElement>('summary')!;
    const answer = details.querySelector<HTMLElement>('.product-detail__answer')!;
    const content = answer.firstElementChild as HTMLElement;
    let animation: Animation | null = null;
    details.removeAttribute('name');
    details.dataset.expanded = String(details.open);
    summary.setAttribute('aria-expanded', String(details.open));

    const setExpanded = (expanded: boolean) => {
      const startHeight = details.open ? answer.getBoundingClientRect().height : 0;
      if (animation) {
        animation.onfinish = null;
        animation.cancel();
        animation = null;
      }
      details.dataset.expanded = String(expanded);
      summary.setAttribute('aria-expanded', String(expanded));
      if (reducedMotion.matches) {
        details.open = expanded;
        return;
      }
      details.open = true;
      animation = answer.animate(
        [
          { height: `${startHeight}px` },
          { height: expanded ? `${content.getBoundingClientRect().height}px` : '0px' }
        ],
        { duration: expanded ? 300 : 220, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
      );
      animation.onfinish = () => {
        details.open = expanded;
        animation?.cancel();
        animation = null;
      };
    };
    controls.set(details, setExpanded);
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      const expanded = details.dataset.expanded !== 'true';
      if (expanded) {
        controls.forEach((close, other) => {
          if (other !== details && other.dataset.expanded === 'true') close(false);
        });
      }
      setExpanded(expanded);
    });
  });
});
