(function () {
  try {
    var prefs = JSON.parse(localStorage.getItem('markdown-studio:prefs') || '{}');
    var theme = prefs.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
