(function () {
  try {
    if (window.localStorage && localStorage.getItem('tia-theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (_err) {
    /* Storage unavailable in restricted browser context */
  }
})();
