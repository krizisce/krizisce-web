const canonical = document.querySelector('link[rel="alternate"][hreflang="en"]').href;

for (const button of document.querySelectorAll('.pathway-copy')) {
  const skill = button.closest('.pathway-skill');
  const field = skill.querySelector('.pathway-copy-url');
  const status = skill.querySelector('.pathway-copy-status');
  const url = new URL(canonical);
  url.hash = button.dataset.anchor;
  button.hidden = false;

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      field.hidden = true;
      status.textContent = 'Link copied.';
    } catch {
      field.value = url.href;
      field.hidden = false;
      status.textContent = 'Copy the selected link.';
      field.select();
    }
  });
}
