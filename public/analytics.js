// Google Analytics 4, loaded only after the visitor accepts.
// Usage: <script src="/analytics.js" data-id="G-XXXXXXXXXX" defer></script>
(function () {
  var s = document.currentScript;
  var id = s && s.dataset.id;
  if (!id) return;
  var KEY = 'analytics-choice';

  function load() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(t);
  }

  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (choice === 'yes') { load(); return; }
  if (choice === 'no') return;

  function bar() {
    var d = document.createElement('div');
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', 'Analytics cookies');
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;display:flex;flex-wrap:wrap;gap:.5rem .75rem;align-items:center;justify-content:center;padding:.4rem 1rem;background:#121212;color:#fff;font:13px/1.4 system-ui,sans-serif';
    var btn = 'margin:0;padding:.2rem .7rem;border:1px solid #fff;border-radius:999px;background:transparent;color:#fff;font:inherit;cursor:pointer';
    d.innerHTML =
      '<span>Accept Google Analytics cookies to help count visits?</span>' +
      '<span><button type="button" data-c="yes" style="' + btn + '">Accept</button> ' +
      '<button type="button" data-c="no" style="' + btn + '">Decline</button></span>';
    d.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-c');
      if (!v) return;
      try { localStorage.setItem(KEY, v); } catch (x) {}
      d.remove();
      if (v === 'yes') load();
    });
    document.body.appendChild(d);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar);
  else bar();
})();
