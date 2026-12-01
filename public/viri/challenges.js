const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const item of document.querySelectorAll('.challenge')) {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    const rect = item.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      item.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    }
  });
}
