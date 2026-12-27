(function () {
  try {
    var raw = window.localStorage.getItem('atlas_theme');
    var mode = raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
    var prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    var root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.theme = isDark ? 'dark' : 'light';
    root.style.colorScheme = isDark ? 'dark' : 'light';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0b140d' : '#1e4620');
    }
  } catch (e) {
    // Ignore storage access failures in restricted contexts
  }
})();
