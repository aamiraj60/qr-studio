(function () {
  "use strict";

  function qs(sel, root) { return (root || document).querySelector(sel); }

  function faqSection() {
    var app = qs("#root > div") || qs("#root");
    if (!app) return null;
    var h2s = app.querySelectorAll("h2");
    for (var i = 0; i < h2s.length; i++) {
      if (/frequently asked questions/i.test(h2s[i].textContent)) {
        return h2s[i].closest("section") || h2s[i].parentElement;
      }
    }
    return null;
  }

  function build() {
    var sec = document.createElement("section");
    sec.className = "qs-toolkit";
    sec.id = "toolkit";
    sec.innerHTML =
      '<div class="qs-toolkit-inner">' +
        '<span class="qs-toolkit-kicker">The complete toolkit</span>' +
        "<h2>The last QR generator<br><em>you'll ever need.</em></h2>" +
        '<p class="qs-toolkit-lead">Most QR sites stop at a square and an ad. QR Studio gives you the full toolkit &mdash; permanent, private and free. Our sponsors are clearly labelled and never track you.</p>' +
        '<div class="qs-compare-wrap">' +
          '<table class="qs-compare" aria-label="QR Studio compared with typical ad-supported QR sites">' +
            "<thead><tr><th scope=\"col\">What you need</th><th scope=\"col\">QR Studio</th><th scope=\"col\">Typical ad-supported site</th></tr></thead>" +
            "<tbody>" +
              '<tr><td data-label="Need">Permanent / 10+ years</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">Expires or redirects</td></tr>' +
              '<tr><td data-label="Need">H error correction</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Sometimes</td></tr>' +
              '<tr><td data-label="Need">4+ module quiet zone</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">Often too small</td></tr>' +
              '<tr><td data-label="Need">4K PNG + true SVG</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Limited</td></tr>' +
              '<tr><td data-label="Need">23 QR types</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Fewer</td></tr>' +
              '<tr><td data-label="Need">Frames &amp; captions</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Paid</td></tr>' +
              '<tr><td data-label="Need">Logo &amp; styling</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Paid extras</td></tr>' +
              '<tr><td data-label="Need">Bulk QR export</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="mixed">Paid</td></tr>' +
              '<tr><td data-label="Need">Local scan tracking</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">No</td></tr>' +
              '<tr><td data-label="Need">Live contrast check</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">No</td></tr>' +
              '<tr><td data-label="Need">Built-in scan test</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">No</td></tr>' +
              '<tr><td data-label="Need">No tracking / no sign-up</td><td data-label="QR Studio" class="yes">Yes</td><td data-label="Typical site" class="no">Usually not</td></tr>' +
              '<tr><td data-label="Need">Price</td><td data-label="QR Studio" class="yes">Free</td><td data-label="Typical site" class="no">Free with limits</td></tr>' +
            "</tbody>" +
          "</table>" +
        "</div>" +
        '<p class="qs-compare-note">Typical ad-supported site = common patterns across free QR sites; individual features vary.</p>' +
      "</div>";
    return sec;
  }

  function mount() {
    var faq = faqSection();
    if (!faq || !faq.parentNode) return;
    var anchor = qs('[data-qs-ad="mid"]') || faq;
    var el = qs("#toolkit");
    if (!el) {
      el = build();
      anchor.parentNode.insertBefore(el, anchor);
    } else if (el.nextElementSibling !== anchor) {
      anchor.parentNode.insertBefore(el, anchor);
    }
  }

  function boot() {
    mount();
    var pending;
    new MutationObserver(function () {
      var faq = faqSection();
      var anchor = qs('[data-qs-ad="mid"]') || faq;
      var el = qs("#toolkit");
      if (el && anchor && el.nextElementSibling === anchor) return;
      clearTimeout(pending);
      pending = setTimeout(mount, 250);
    }).observe(document.body, { childList: true, subtree: true });

    var runs = 0;
    var timer = setInterval(function () {
      mount();
      if (++runs > 20) clearInterval(timer);
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
