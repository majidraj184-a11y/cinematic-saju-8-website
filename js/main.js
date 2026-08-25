/* =========================================================================
   CINEMATIC_SAJU_8 — main.js
   Vanilla JS, no dependencies. Handles navigation, scroll reveals, the
   hero film-frame timecode, video showcase hover/lazy-load, the
   photo/video lightbox, portfolio filtering, and the booking form.
   ========================================================================= */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};

  /* ---------------- Header scroll state ---------------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 30) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile nav ---------------- */
  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  var scrim = document.querySelector(".nav-scrim");
  function closeMenu() {
    navLinks && navLinks.classList.remove("is-open");
    scrim && scrim.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    toggle && toggle.setAttribute("aria-expanded", "false");
  }
  function openMenu() {
    navLinks && navLinks.classList.add("is-open");
    scrim && scrim.classList.add("is-open");
    document.body.classList.add("menu-open");
    toggle && toggle.setAttribute("aria-expanded", "true");
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var isOpen = navLinks && navLinks.classList.contains("is-open");
      isOpen ? closeMenu() : openMenu();
    });
  }
  scrim && scrim.addEventListener("click", closeMenu);
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    a.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- Hero film-frame timecode ---------------- */
  var heroVideo = document.querySelector(".film-frame video");
  var timecodeEl = document.querySelector(".film-frame .timecode span");
  function fmt(t) {
    if (!isFinite(t)) return "00:00";
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
  }
  if (heroVideo && timecodeEl) {
    heroVideo.addEventListener("timeupdate", function () {
      var dur = heroVideo.duration || 0;
      timecodeEl.textContent = fmt(heroVideo.currentTime) + " / " + fmt(dur);
    });
  }

  /* ---------------- Reel cards: lazy load + hover preview ---------------- */
  var reelCards = document.querySelectorAll(".reel-card[data-preview]");
  if ("IntersectionObserver" in window && reelCards.length) {
    var reelIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var card = entry.target;
            var vid = card.querySelector("video");
            if (vid && !vid.src) {
              vid.src = card.getAttribute("data-preview");
              vid.load();
            }
            reelIO.unobserve(card);
          }
        });
      },
      { rootMargin: "200px" }
    );
    reelCards.forEach(function (card) { reelIO.observe(card); });
  }
  reelCards.forEach(function (card) {
    var vid = card.querySelector("video");
    if (!vid) return;
    card.addEventListener("mouseenter", function () {
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
    });
    card.addEventListener("mouseleave", function () {
      vid.pause();
      try { vid.currentTime = 0; } catch (e) {}
    });
    card.addEventListener(
      "touchstart",
      function () {
        var p = vid.play();
        if (p && p.catch) p.catch(function () {});
      },
      { passive: true }
    );
  });

  /* ---------------- Lightbox ---------------- */
  var lightbox = document.getElementById("lightbox");
  var lbInner, lbCaption, lbPrev, lbNext, lbClose;
  var lbItems = [];
  var lbIndex = 0;

  function buildLightbox() {
    if (!lightbox) return;
    lbInner = lightbox.querySelector(".lightbox-inner");
    lbCaption = lightbox.querySelector(".lightbox-caption");
    lbPrev = lightbox.querySelector(".lightbox-prev");
    lbNext = lightbox.querySelector(".lightbox-next");
    lbClose = lightbox.querySelector(".lightbox-close");

    lbClose && lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lbPrev && lbPrev.addEventListener("click", function () { showLightbox(lbIndex - 1); });
    lbNext && lbNext.addEventListener("click", function () { showLightbox(lbIndex + 1); });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") showLightbox(lbIndex + 1);
    });
  }

  function stopAllMedia() {
    if (!lbInner) return;
    var v = lbInner.querySelector("video");
    if (v) { v.pause(); }
    lbInner.innerHTML = "";
  }

  function showLightbox(i) {
    if (!lbItems.length) return;
    lbIndex = (i + lbItems.length) % lbItems.length;
    var item = lbItems[lbIndex];
    stopAllMedia();

    if (item.type === "video") {
      var v = document.createElement("video");
      v.src = item.full;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.poster = item.poster || "";
      lbInner.appendChild(v);
    } else {
      var img = document.createElement("img");
      img.src = item.full;
      img.alt = item.caption || "";
      lbInner.appendChild(img);
    }
    if (lbCaption) lbCaption.textContent = item.caption || "";
  }

  function openLightbox(items, startIndex) {
    if (!lightbox) return;
    lbItems = items;
    lightbox.classList.add("is-open");
    document.body.classList.add("menu-open");
    showLightbox(startIndex || 0);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    stopAllMedia();
  }

  buildLightbox();

  function wireGallery(selector) {
    var tiles = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!tiles.length) return;

    function currentItems() {
      return tiles
        .filter(function (t) { return t.offsetParent !== null || !t.classList.contains("hidden-item"); })
        .filter(function (t) { return !t.classList.contains("hidden-item"); })
        .map(function (t) {
          return {
            type: t.getAttribute("data-type") || "image",
            full: t.getAttribute("data-full"),
            poster: t.getAttribute("data-poster") || "",
            caption: t.getAttribute("data-caption") || ""
          };
        });
    }

    tiles.forEach(function (tile) {
      tile.addEventListener("click", function () {
        var visibleTiles = tiles.filter(function (t) { return !t.classList.contains("hidden-item"); });
        var items = visibleTiles.map(function (t) {
          return {
            type: t.getAttribute("data-type") || "image",
            full: t.getAttribute("data-full"),
            poster: t.getAttribute("data-poster") || "",
            caption: t.getAttribute("data-caption") || ""
          };
        });
        var idx = visibleTiles.indexOf(tile);
        openLightbox(items, idx);
      });
      tile.setAttribute("tabindex", "0");
      tile.setAttribute("role", "button");
      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tile.click(); }
      });
    });
  }

  wireGallery(".masonry .tile");
  wireGallery(".portfolio-grid .tile");
  wireGallery(".reel-card[data-full]");

  /* ---------------- Portfolio filters ---------------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var portfolioTiles = document.querySelectorAll(".portfolio-grid .tile");
  var emptyState = document.querySelector(".empty-state");

  if (filterBtns.length && portfolioTiles.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var cat = btn.getAttribute("data-filter");
        var visibleCount = 0;

        portfolioTiles.forEach(function (tile) {
          var cats = (tile.getAttribute("data-category") || "").split(" ");
          var match = cat === "all" || cats.indexOf(cat) !== -1;
          if (match) {
            tile.classList.remove("hidden-item");
            tile.style.opacity = "0";
            tile.style.transform = "translateY(10px)";
            requestAnimationFrame(function () {
              tile.style.opacity = "1";
              tile.style.transform = "translateY(0)";
            });
            visibleCount++;
          } else {
            tile.classList.add("hidden-item");
          }
        });

        if (emptyState) emptyState.classList.toggle("show", visibleCount === 0);
      });
    });
  }

  /* ---------------- Contact / booking form ---------------- */
  var form = document.getElementById("booking-form");
  if (form) {
    var statusBox = document.getElementById("form-status");
    var waFallback = document.getElementById("wa-fallback");
    var mailFallback = document.getElementById("mail-fallback");

    function setStatus(kind, message) {
      if (!statusBox) return;
      statusBox.className = "form-status show " + kind;
      statusBox.textContent = message;
    }

    function buildEnquiryText(data) {
      return (
        "New shoot enquiry\n" +
        "Name: " + data.name + "\n" +
        "Phone: " + data.phone + "\n" +
        "Email: " + data.email + "\n" +
        "Event Type: " + data.eventType + "\n" +
        "Event Date: " + data.eventDate + "\n" +
        "Location: " + data.location + "\n" +
        "Message: " + data.message
      );
    }

    function updateFallbackLinks(data) {
      var text = buildEnquiryText(data);
      if (waFallback) {
        waFallback.href = "https://wa.me/" + CFG.whatsappNumber + "?text=" + encodeURIComponent(text);
      }
      if (mailFallback) {
        mailFallback.href =
          "mailto:" + CFG.enquiryEmail +
          "?subject=" + encodeURIComponent("Shoot enquiry from " + data.name) +
          "&body=" + encodeURIComponent(text);
      }
    }

    form.addEventListener("input", function () {
      updateFallbackLinks(readForm());
    });

    function readForm() {
      var fd = new FormData(form);
      return {
        name: (fd.get("name") || "").toString().trim(),
        phone: (fd.get("phone") || "").toString().trim(),
        email: (fd.get("email") || "").toString().trim(),
        eventType: (fd.get("eventType") || "").toString().trim(),
        eventDate: (fd.get("eventDate") || "").toString().trim(),
        location: (fd.get("location") || "").toString().trim(),
        message: (fd.get("message") || "").toString().trim()
      };
    }

    function validate(data) {
      var errors = {};
      if (!data.name) errors.name = "Please enter your name.";
      if (!/^[0-9+\s-]{7,15}$/.test(data.phone)) errors.phone = "Enter a valid phone number.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Enter a valid email address.";
      if (!data.eventType) errors.eventType = "Please choose an event type.";
      if (!data.eventDate) errors.eventDate = "Please choose a date.";
      return errors;
    }

    function showErrors(errors) {
      document.querySelectorAll(".form-error").forEach(function (el) { el.textContent = ""; });
      Object.keys(errors).forEach(function (key) {
        var el = form.querySelector('[data-error-for="' + key + '"]');
        if (el) el.textContent = errors[key];
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = readForm();
      var errors = validate(data);
      showErrors(errors);
      updateFallbackLinks(data);

      if (Object.keys(errors).length) {
        setStatus("error", "Please fix the highlighted fields and try again.");
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending..."; }

      var payload = Object.assign({ timestamp: new Date().toISOString() }, data);

      if (!CFG.googleScriptUrl) {
        setStatus(
          "info",
          "Online booking isn't connected to the live sheet yet. Use WhatsApp or Email below and your enquiry will reach us right away."
        );
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send Enquiry"; }
        return;
      }

      fetch(CFG.googleScriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      })
        .then(function () {
          setStatus("success", "Thank you, " + data.name + " — your enquiry has been sent. We'll be in touch shortly.");
          form.reset();
        })
        .catch(function () {
          setStatus(
            "error",
            "We couldn't reach the booking sheet just now. Please use WhatsApp or Email below so your enquiry isn't lost."
          );
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send Enquiry"; }
        });
    });

    updateFallbackLinks(readForm());
  }

  /* ---------------- Populate config-driven links (works across pages) ---------------- */
  document.querySelectorAll("[data-cfg-whatsapp]").forEach(function (el) {
    el.href = "https://wa.me/" + CFG.whatsappNumber;
  });
  document.querySelectorAll("[data-cfg-phone]").forEach(function (el) {
    el.href = "tel:" + CFG.phoneNumber;
  });
  document.querySelectorAll("[data-cfg-instagram]").forEach(function (el) {
    el.href = CFG.instagramUrl;
  });
  document.querySelectorAll("[data-cfg-email]").forEach(function (el) {
    el.href = "mailto:" + CFG.enquiryEmail;
  });
})();
