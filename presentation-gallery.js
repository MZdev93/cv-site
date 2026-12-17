(() => {
  'use strict';

  const dialog = document.querySelector('[data-presentation-lightbox]');
  const largeImage = dialog?.querySelector('[data-gallery-large]');
  const caption = dialog?.querySelector('[data-gallery-caption]');
  const closeButton = dialog?.querySelector('[data-gallery-close]');

  if (!dialog || !largeImage || !caption || !closeButton || typeof dialog.showModal !== 'function') {
    return;
  }

  document.querySelectorAll('[data-presentation-shot]').forEach((figure) => {
    const image = figure.querySelector('img');
    const openButton = figure.querySelector('[data-gallery-open]');
    const placeholder = figure.querySelector('.presentation-shot__placeholder');

    if (!image || !openButton || !placeholder) return;

    const markReady = () => {
      figure.dataset.state = 'ready';
      image.hidden = false;
      placeholder.hidden = true;
    };

    const markMissing = () => {
      figure.dataset.state = 'missing';
      image.hidden = true;
      placeholder.hidden = false;
      openButton.disabled = true;
      openButton.setAttribute('aria-disabled', 'true');
    };

    image.addEventListener('load', markReady, { once: true });
    image.addEventListener('error', markMissing, { once: true });

    if (image.complete) {
      if (image.naturalWidth > 0) markReady();
      else markMissing();
    }

    openButton.addEventListener('click', () => {
      if (image.naturalWidth === 0) return;

      largeImage.src = image.currentSrc || image.src;
      largeImage.alt = image.alt;
      caption.textContent = figure.querySelector('figcaption')?.textContent.trim() || image.alt;
      dialog.showModal();
      closeButton.focus();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    largeImage.removeAttribute('src');
    largeImage.alt = '';
    caption.textContent = '';
  });
})();
