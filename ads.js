/*
 * QR Studio sponsorship slots.
 * House ads show by default. To serve a sold banner, paste the advertiser's
 * HTML into CONFIG.slots.<name>.html. To serve AdSense, set CONFIG.adsense.
 */
(function () {
  "use strict";

  var CONTACT = [108, 117, 122, 122, 111, 110, 105, 52, 55, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109];

  var CONFIG = {
    paymentUrl: "",
    adsense: { client: "", slots: { top: "", mid: "", footer: "" } },
    slots: {
      top: { html: "" },
      mid: { html: "" },
      footer: { html: "" }
    }
  };

  var PLANS = [
    {
      id: "footer",
      name: "Footer banner",
      price: "$5",
      per: "/month",
      points: ["One banner above the footer", "Shown on every page visit", 'Sponsored link with rel="sponsored"']
    },
    {
      id: "mid",
      name: "Mid-page banner",
      price: "$9",
      per: "/month",
      points: ["Banner right after the QR generator", "High-attention placement", 'Sponsored link with rel="sponsored"']
    },
    {
      id: "top",
      name: "Top leaderboard",
      price: "$14",
      per: "/month",
      best: true,
      points: ["First thing every visitor sees", "970x90 or responsive creative", 'Sponsored link with rel="sponsored"']
    }
  ];

  var modal = null;

  function email() { return String.fromCharCode.apply(null, CONTACT); }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function slot(name) { return qs('[data-qs-ad="' + name + '"]'); }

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

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function loadAdsense(client) {
    if (qs("script[data-qs-adsense]")) return;
    var s = document.createElement("script");
    s.async = true;
    s.setAttribute("data-qs-adsense", "1");
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
    document.head.appendChild(s);
  }

  function tag() {
    var t = document.createElement("span");
    t.className = "qs-ad-tag";
    t.textContent = "Sponsored";
    return t;
  }

  function makeAd(name, title, sub, cta) {
    var ad = document.createElement("div");
    ad.className = "qs-ad";
    ad.setAttribute("data-qs-ad", name);
    ad.setAttribute("role", "complementary");
    ad.setAttribute("aria-label", "Advertisement");

    var sold = CONFIG.slots[name] && CONFIG.slots[name].html;
    if (sold) {
      var box = document.createElement("div");
      box.className = "qs-ad-sold";
      box.innerHTML = sold;
      Array.prototype.forEach.call(box.querySelectorAll("a"), function (a) {
        a.rel = ((a.rel || "") + " sponsored nofollow noopener").trim();
        a.target = "_blank";
      });
      ad.appendChild(tag());
      ad.appendChild(box);
      return ad;
    }

    var a = CONFIG.adsense || {};
    if (a.client && a.slots && a.slots[name]) {
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.style.width = "100%";
      ins.setAttribute("data-ad-client", a.client);
      ins.setAttribute("data-ad-slot", a.slots[name]);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      ad.appendChild(tag());
      ad.appendChild(ins);
      loadAdsense(a.client);
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      return ad;
    }

    var copy = document.createElement("div");
    copy.className = "qs-ad-copy";
    var strong = document.createElement("strong");
    strong.textContent = title;
    var span = document.createElement("span");
    span.textContent = sub;
    copy.appendChild(tag());
    copy.appendChild(strong);
    copy.appendChild(span);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qs-ad-cta";
    btn.setAttribute("data-qs-book", name);
    btn.textContent = cta;
    btn.addEventListener("click", function () { openModal(name); });

    ad.appendChild(copy);
    ad.appendChild(btn);
    return ad;
  }

  function buildAdvertise() {
    var sec = document.createElement("section");
    sec.id = "advertise";
    sec.className = "qs-adv";
    sec.innerHTML =
      '<div class="qs-adv-head">' +
        '<span class="qs-adv-kicker">Advertise on QR Studio &middot; Launch pricing</span>' +
        '<h2>Reach people while they create QR codes</h2>' +
        '<p>QR Studio is a free, no-signup tool used by shops, designers, event planners and small teams. Put your product in front of them with a clearly labelled sponsored placement.</p>' +
      '</div>' +
      '<div class="qs-adv-grid"></div>' +
      '<p class="qs-adv-note">Take all three placements for <strong>$19/month</strong>. Launch pricing for the first 10 advertisers &mdash; no setup fee, cancel anytime. UPI/INR billing available. ' +
        '<button type="button" class="qs-adv-link" data-qs-book="bundle">Send an enquiry</button></p>';

    var grid = sec.querySelector(".qs-adv-grid");
    PLANS.forEach(function (p) {
      var card = document.createElement("article");
      card.className = "qs-plan" + (p.best ? " qs-plan-best" : "");
      card.innerHTML =
        '<div class="qs-plan-top"><h3></h3><span class="qs-plan-price"><b></b><i></i></span></div>' +
        '<ul></ul><button type="button" class="qs-plan-cta"></button>';
      card.querySelector("h3").textContent = p.name;
      card.querySelector(".qs-plan-price b").textContent = p.price;
      card.querySelector(".qs-plan-price i").textContent = p.per;
      var ul = card.querySelector("ul");
      p.points.forEach(function (pt) {
        var li = document.createElement("li");
        li.textContent = pt;
        ul.appendChild(li);
      });
      var btn = card.querySelector(".qs-plan-cta");
      btn.setAttribute("data-qs-book", p.id);
      btn.textContent = "Book " + p.name.toLowerCase();
      btn.addEventListener("click", function () { openModal(p.id); });
      grid.appendChild(card);
    });
    return sec;
  }

  function buildModal() {
    modal = document.createElement("div");
    modal.className = "qs-modal";
    modal.id = "qs-ad-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "qs-ad-title");
    modal.innerHTML =
      '<div class="qs-modal-card" role="document">' +
        '<button type="button" class="qs-modal-x" aria-label="Close">&times;</button>' +
        '<h2 id="qs-ad-title">Book a sponsored placement</h2>' +
        '<p class="qs-modal-sub">Tell us about your product. We reply within 24-48 hours with availability and payment details.</p>' +
        '<form class="qs-form">' +
          '<label>Your name<input name="name" required autocomplete="name" /></label>' +
          '<label>Work email<input name="email" type="email" required autocomplete="email" /></label>' +
          '<label>Website or product URL<input name="site" type="url" placeholder="https://" required /></label>' +
          '<label>Banner image link <span>(optional)</span><input name="banner" type="url" placeholder="https://example.com/banner.png" /></label>' +
          '<label>Placement<select name="plan"></select></label>' +
          '<label>Message<textarea name="msg" rows="3" placeholder="Budget, timing, anything else"></textarea></label>' +
          '<div class="qs-form-row">' +
            '<button type="submit" class="qs-btn qs-btn-primary">Send via Gmail</button>' +
            '<button type="button" class="qs-btn qs-btn-ghost qs-mailto">Use email app</button>' +
            '<button type="button" class="qs-btn qs-btn-ghost qs-copy">Copy email</button>' +
          '</div>' +
          '<p class="qs-form-note">Opens Gmail compose addressed to us. No Gmail? Use your email app. Banners are reviewed. No adult, gambling, crypto-hype or misleading ads. Paid links use rel="sponsored".</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    var select = modal.querySelector("select");
    PLANS.concat([{ id: "bundle", name: "All three placements", price: "$19", per: "/month" }]).forEach(function (p) {
      var o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.name + " - " + p.price + p.per;
      select.appendChild(o);
    });

    if (CONFIG.paymentUrl) {
      var pay = document.createElement("a");
      pay.className = "qs-btn qs-btn-primary";
      pay.href = CONFIG.paymentUrl;
      pay.target = "_blank";
      pay.rel = "noopener";
      pay.textContent = "Pay & book";
      modal.querySelector(".qs-form-row").appendChild(pay);
    }

    modal.querySelector(".qs-modal-x").addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

    modal.querySelector(".qs-copy").addEventListener("click", function () {
      var btn = this;
      copyText(email(), function () {
        var old = btn.textContent;
        btn.textContent = "\u2713 Copied";
        setTimeout(function () { btn.textContent = old; }, 1800);
      });
    });

    function val(f, n) {
      var el = f.elements[n];
      return el ? el.value : "";
    }

    function enquiry(f) {
      var planEl = f.elements.plan;
      var plan = planEl.options[planEl.selectedIndex].textContent;
      return {
        subject: "QR Studio ad enquiry - " + plan,
        body: "Name: " + val(f, "name") +
          "\nEmail: " + val(f, "email") +
          "\nWebsite: " + val(f, "site") +
          "\nBanner: " + val(f, "banner") +
          "\nPlacement: " + plan +
          "\n\n" + val(f, "msg")
      };
    }

    modal.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var p = enquiry(e.target);
      window.open(
        "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email()) +
        "&su=" + encodeURIComponent(p.subject) +
        "&body=" + encodeURIComponent(p.body),
        "_blank",
        "noopener"
      );
    });

    modal.querySelector(".qs-mailto").addEventListener("click", function () {
      var f = modal.querySelector("form");
      if (!f.reportValidity()) return;
      var p = enquiry(f);
      window.location.href = "mailto:" + email() +
        "?subject=" + encodeURIComponent(p.subject) +
        "&body=" + encodeURIComponent(p.body);
    });
  }

  function openModal(plan) {
    if (!modal) buildModal();
    if (plan) modal.querySelector("select").value = plan;
    modal.classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
    var first = modal.querySelector("input, select, textarea, button");
    if (first) setTimeout(function () { first.focus(); }, 30);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }

  function mount() {
    var app = qs("#root > div") || qs("#root");
    if (!app) return;

    if (!slot("top")) {
      var header = qs("header", app);
      if (header && header.parentNode) {
        header.parentNode.insertBefore(
          makeAd("top", "Advertise your product here", "Top banner on every tool - $14/month. Seen by every visitor.", "Book top spot"),
          header.nextSibling
        );
      }
    }

    var faq = faqSection();
    if (faq && faq.parentNode) {
      var mid = slot("mid");
      if (!mid) {
        mid = makeAd("mid", "Your product, in front of active creators", "Mid-page banner after the active tool - $9/month.", "Book mid-page");
        faq.parentNode.insertBefore(mid, faq);
      } else if (mid.nextElementSibling !== faq) {
        faq.parentNode.insertBefore(mid, faq);
      }
    }

    if (!slot("footer")) {
      var foot = qs("footer", app);
      if (foot && foot.parentNode) {
        foot.parentNode.insertBefore(
          makeAd("footer", "Sponsor QR Studio", "Footer banner - site-wide and always visible. $5/month.", "Book footer"),
          foot
        );
      }
    }

    if (!qs("#advertise")) {
      var foot2 = qs("footer", app);
      if (foot2 && foot2.parentNode) {
        foot2.parentNode.insertBefore(buildAdvertise(), slot("footer") || foot2);
      }
    }
  }

  function boot() {
    mount();
    var pending;
    new MutationObserver(function () {
      if (slot("top") && slot("mid") && slot("footer") && qs("#advertise")) {
        var mid = slot("mid");
        var faq = faqSection();
        if (!faq || mid.nextElementSibling === faq) return;
      }
      clearTimeout(pending);
      pending = setTimeout(mount, 250);
    }).observe(document.body, { childList: true, subtree: true });
    var n = 0, t = setInterval(function () { mount(); if (++n > 20) clearInterval(t); }, 500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

})();
