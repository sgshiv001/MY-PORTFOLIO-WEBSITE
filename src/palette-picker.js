(() => {
  const launcher = document.querySelector('.palette-launch');
  const picker = document.getElementById('palette-dialog');
  if (!launcher || !picker || typeof picker.showModal !== 'function') return;
  const root = document.documentElement;
  const defaultPalette = 'black-white';
  const options = [...picker.querySelectorAll('[data-palette-option]')];
  const linksToDemo = [...document.querySelectorAll('a[href^="cuda-demo.html"]')]
    .map(link => ({link, destination: link.getAttribute('href')}));
  const swatchColors = [
    ['#110b08', '#bc1929', '#dfbe82'],
    ['#111319', '#c41834', '#d8e1ec'],
    ['#121315', '#4c5058', '#aab1bb'],
    ['#f5f5f5', '#b8b8b8', '#191919'],
    ['#12100b', '#7a5424', '#edc987']
  ];
  for (const [index, option] of options.entries()) {
    const [base, mid, highlight] = swatchColors[index];
    option.style.setProperty('--palette-base', base);
    option.style.setProperty('--palette-mid', mid);
    option.style.setProperty('--palette-highlight', highlight);
  }
  function updatePalette() {
    const requested = new URLSearchParams(location.search).get('palette');
    const preview = options.find(option => option.dataset.paletteOption === requested);
    const active = preview || options.find(option => option.dataset.paletteOption === defaultPalette);
    launcher.hidden = !preview;
    root.toggleAttribute('data-palette-preview', Boolean(preview));
    const palette = active.dataset.paletteOption;
    root.dataset.palette = palette;
    options.forEach(option => {
      if (option === active) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    });
    for (const {link, destination} of linksToDemo) {
      if (!preview) {
        link.setAttribute('href', destination);
        continue;
      }
      const url = new URL(destination, location.href);
      url.searchParams.set('palette', palette);
      link.setAttribute('href', url.pathname.slice(url.pathname.lastIndexOf('/') + 1) + url.search + url.hash);
    }
    document.dispatchEvent(new Event('palettechange'));
  }
  picker.addEventListener('click', event => {
    const option = event.target.closest('[data-palette-option]');
    if (!option || event.button || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(location.href);
    if (url.searchParams.get('palette') !== option.dataset.paletteOption) {
      url.searchParams.set('palette', option.dataset.paletteOption);
      history.pushState(null, '', url);
      updatePalette();
    }
    picker.close();
  });
  launcher.addEventListener('click', () => picker.showModal());
  picker.querySelector('.palette-close').addEventListener('click', () => picker.close());
  window.addEventListener('popstate', updatePalette);
  updatePalette();
})();
