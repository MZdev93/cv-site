/* ---------- email copy button ------------------------------------------- */

(() => {
  const button = document.querySelector('[data-copy-email]');
  const link = document.querySelector('.contact a[href^="mailto:"], a[href^="mailto:"]');
  if (!button || !link) return;

  const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');
  const messages = isEnglish
    ? {
        label: 'Copy email address',
        copied: 'Email address copied',
        failed: 'Copy failed',
        unsupported: 'Copy is not supported in this browser',
      }
    : {
        label: 'E-mailadres kopiëren',
        copied: 'E-mailadres gekopieerd',
        failed: 'Kopiëren mislukt',
        unsupported: 'Kopiëren wordt niet ondersteund',
      };

  const status = document.getElementById('toast');
  let toastTimer;

  function announce(message) {
    if (!status) return;
    status.textContent = message;
    status.dataset.show = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => delete status.dataset.show, 2500);
  }

  function fallbackCopy(value) {
    if (typeof document.execCommand !== 'function') return false;

    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset:0 auto auto 0;width:1px;height:1px;opacity:0;pointer-events:none;';
    document.body.append(field);

    let copied = false;
    try {
      field.focus();
      field.select();
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      field.remove();
    }

    return copied;
  }

  async function copyAddress() {
    const href = link.getAttribute('href') || '';
    const address = href.replace(/^mailto:/i, '').split('?')[0];
    if (!address) return;

    try {
      if (typeof navigator.clipboard?.writeText === 'function') {
        await navigator.clipboard.writeText(address);
      } else if (!fallbackCopy(address)) {
        announce(messages.unsupported);
        return;
      }

      announce(messages.copied);
    } catch {
      announce(messages.failed);
    }
  }

  button.setAttribute('aria-label', messages.label);
  button.title = messages.label;
  button.addEventListener('click', copyAddress);
  button.hidden = false;
})();
