/*
 * 配布サイトの共通の動き
 * - 「Microsoft Store で入手」のリンク先
 * - スクリーンショットの一覧と、大きく表示する画面
 * - 使い方のページの目次（いま読んでいる項目の表示）
 */
(function () {
  /* ================================================================
   * Microsoft Store のページのアドレス。
   * Store に公開したら、ここに入れてください（例："https://apps.microsoft.com/detail/xxxxxxxx"）。
   * 空のあいだは、ボタンを押すと「準備中」のお知らせを出します。
   * ================================================================ */
  var STORE_URL = "";

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    setupStore();
    setupGallery();
    setupToc();
  });

  /* ---------------- Microsoft Store ---------------- */
  function setupStore() {
    document.querySelectorAll("[data-store-link]").forEach(function (a) {
      if (STORE_URL) {
        a.href = STORE_URL;
        a.target = "_blank";
        a.rel = "noopener";
        return;
      }
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var note = document.getElementById(a.getAttribute("data-store-note") || "");
        if (note) note.classList.add("show");
      });
    });
  }

  /* ---------------- スクリーンショット ---------------- */
  function setupGallery() {
    var gallery = document.querySelector("[data-gallery]");
    var more = document.querySelector("[data-gallery-toggle]");
    if (more && gallery) {
      var extra = gallery.querySelectorAll("li[data-extra]");
      var open = false;
      more.addEventListener("click", function () {
        open = !open;
        extra.forEach(function (li) { li.hidden = !open; });
        more.setAttribute("aria-expanded", String(open));
        if (!open) gallery.scrollIntoView({ block: "start" });
      });
    }

    var dialog = document.getElementById("lightbox");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-zoom]"));
    if (!dialog || !buttons.length || typeof dialog.showModal !== "function") return;
    var img = dialog.querySelector("img");
    var cap = dialog.querySelector(".lb-cap");
    var index = 0;

    function visible() {
      return buttons.filter(function (b) { return b.offsetParent !== null || b === buttons[index]; });
    }
    function show(i) {
      var list = visible();
      if (!list.length) return;
      index = (i + list.length) % list.length;
      var b = list[index];
      var src = b.querySelector("img");
      img.src = b.getAttribute("data-zoom") || src.currentSrc || src.src;
      img.alt = src.alt;
      var c = b.closest("figure");
      var fc = c && c.querySelector("figcaption");
      cap.innerHTML = fc ? fc.innerHTML : "";
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var list = visible();
        index = Math.max(0, list.indexOf(b));
        show(index);
        dialog.showModal();
      });
    });
    dialog.querySelector(".lb-close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog || e.target.classList.contains("lb-inner")) dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------------- 使い方の目次 ---------------- */
  function setupToc() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".toc a, .toc-mobile a"));
    if (!links.length || !("IntersectionObserver" in window)) return;
    var mobile = document.querySelector(".toc-mobile");
    var current = mobile && mobile.querySelector(".cur");
    var sections = Array.prototype.slice.call(document.querySelectorAll(".doc > section[id]"));

    function mark(id) {
      links.forEach(function (a) {
        a.setAttribute("aria-current", a.getAttribute("href") === "#" + id ? "true" : "false");
      });
      if (current) {
        var a = mobile.querySelector('a[href="#' + id + '"]');
        if (a) current.innerHTML = a.querySelector(".n").textContent + ". " + a.querySelector(".t").innerHTML;
      }
    }
    var visibleIds = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visibleIds[en.target.id] = en.isIntersecting; });
      for (var i = 0; i < sections.length; i++) {
        if (visibleIds[sections[i].id]) { mark(sections[i].id); return; }
      }
    }, { rootMargin: "-90px 0px -60% 0px" });
    sections.forEach(function (s) { io.observe(s); });
    if (sections[0]) mark(sections[0].id);

    if (mobile) {
      mobile.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { mobile.open = false; });
      });
    }
  }
})();
