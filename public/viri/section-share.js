(() => {
  const feedback = document.querySelector('.challenge-feedback, .section-feedback');
  let feedbackTimer;

  function confirmCopy(message) {
    clearTimeout(feedbackTimer);
    feedback.textContent = message;
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 2000);
  }

  async function shareSection(event) {
    feedback.textContent = '';
    const { url } = event.currentTarget.dataset;
    if (navigator.share && (!navigator.canShare || navigator.canShare({ url }))) {
      try {
        await navigator.share({ url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      confirmCopy(feedback.dataset.copied);
    } catch {
      // Older browsers may support copy only during a user gesture.
      const input = document.createElement('input');
      input.value = url;
      input.readOnly = true;
      input.style.cssText = 'position:fixed;top:0;opacity:0';
      const previous = document.activeElement;
      document.body.append(input);
      input.select();
      try {
        confirmCopy(document.execCommand('copy') ? feedback.dataset.copied : feedback.dataset.failed);
      } catch {
        confirmCopy(feedback.dataset.failed);
      } finally {
        input.remove();
        previous?.focus({ preventScroll: true });
      }
    }
  }

  for (const button of document.querySelectorAll('.challenge-share, .section-share')) {
    button.hidden = false;
    button.addEventListener('click', shareSection);
  }
})();
