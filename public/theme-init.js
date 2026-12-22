(function () {
  try {
    var raw = localStorage.getItem('shiftpay_settings');
    var theme = raw ? JSON.parse(raw).theme : null;
    var dark =
      theme === 'dark' ||
      (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
