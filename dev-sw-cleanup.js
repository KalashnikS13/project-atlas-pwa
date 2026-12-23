(function () {
  try {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
    var isDevEntry = Array.prototype.some.call(document.scripts, function (s) {
      return s.getAttribute('src') === '/src/main.tsx';
    });
    if (!isDevEntry) {
      return;
    }
    if (window.sessionStorage && window.sessionStorage.getItem('atlas_dev_sw_cleaned') === '1') {
      return;
    }
    if (window.sessionStorage) {
      window.sessionStorage.setItem('atlas_dev_sw_cleaned', '1');
    }
    Promise.all([
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(
          regs.map(function (r) {
            return r.unregister();
          })
        );
      }),
      typeof caches !== 'undefined'
        ? caches.keys().then(function (keys) {
            return Promise.all(
              keys.map(function (k) {
                return caches.delete(k);
              })
            );
          })
        : Promise.resolve()
    ]).then(function () {
      window.location.reload();
    });
  } catch (e) {
    // Ignore SW cleanup errors in constrained contexts
  }
})();
