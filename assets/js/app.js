/* ============================================================================
   بلعيدي إبراهيم — تزيين وتكسية الواجهات
   Page behaviour: header state, scroll reveals, and an accessible lightbox.
   No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };

  /* Header border once the page scrolls ------------------------------------ */
  var head = $(".site-head");
  var ticking = false;

  function syncHead() {
    if (head) head.classList.toggle("is-stuck", window.scrollY > 8);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(syncHead);
    },
    { passive: true }
  );
  syncHead();

  /* Scroll reveals ---------------------------------------------------------- */
  var pendingReveals = $$("[data-reveal]");

  function reveal(node) {
    node.classList.add("is-in");
    var index = pendingReveals.indexOf(node);
    if (index !== -1) pendingReveals.splice(index, 1);
  }

  function sweepReveals() {
    if (!pendingReveals.length) return;
    var limit = window.innerHeight * 0.94;
    pendingReveals.slice().forEach(function (node) {
      if (node.getBoundingClientRect().top < limit) reveal(node);
    });
  }

  window.addEventListener("scroll", sweepReveals, { passive: true });
  window.addEventListener("resize", sweepReveals, { passive: true });
  sweepReveals();

  /* Footer year ------------------------------------------------------------- */
  $$("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* Lightbox ---------------------------------------------------------------- */
  var gallery = $("[data-gallery]");
  var dialog = $("[data-lightbox]");
  var works = gallery ? $$(".work", gallery) : [];
  if (!dialog || !works.length) return;

  var lbImg = $("[data-lb-img]", dialog);
  var lbCap = $("[data-lb-cap]", dialog);
  var lbCount = $("[data-lb-count]", dialog);
  var lbClose = $("[data-lb-close]", dialog);
  var lbPrev = $("[data-lb-prev]", dialog);
  var lbNext = $("[data-lb-next]", dialog);
  var current = 0;
  var lastFocused = null;

  function workImage(work) {
    return $("img", work);
  }

  function render(index) {
    if (!works.length) return;
    current = (index + works.length) % works.length;
    var img = workImage(works[current]);

    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    var caption = $("figcaption", works[current]);
    lbCap.textContent = caption ? caption.textContent.trim() : "";
    lbCap.hidden = !lbCap.textContent;
    lbCount.textContent = current + 1 + " / " + works.length;

    // warm the neighbours
    [current + 1, current - 1].forEach(function (offset) {
      var neighbour = works[(offset + works.length) % works.length];
      var preload = new Image();
      preload.src = workImage(neighbour).getAttribute("src");
    });
  }

  function openAt(work) {
    var index = works.indexOf(work);
    if (index === -1) return;
    lastFocused = document.activeElement;
    render(index);
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    lbClose.focus();
  }

  function close() {
    dialog.close();
  }

  works.forEach(function (work) {
    var button = $(".work-btn", work);
    if (button) {
      button.addEventListener("click", function () {
        openAt(work);
      });
    }
  });

  lbClose.addEventListener("click", close);
  lbPrev.addEventListener("click", function () {
    render(current - 1);
  });
  lbNext.addEventListener("click", function () {
    render(current + 1);
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) close();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      render(current + 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      render(current - 1);
    }
  });

  dialog.addEventListener("close", function () {
    document.documentElement.style.overflow = "";
    lbImg.removeAttribute("src");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  });
})();
