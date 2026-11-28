/*
 * 日本語／英語の切り替え
 * - ページには両方の言語が入っていて、data-l="ja" / data-l="en" の要素を CSS で出し分けます。
 * - 最初の言語：?lang=en（または ja） → 前回選んだ言語 → ブラウザの言語 の順で決めます。
 * - 選んだ言語は、このブラウザの localStorage にだけ保存します（どこにも送信しません）。
 * - <head> で同期的に読み込み、表示の前に言語を決めます（ちらつき防止）。
 */
(function () {
  var KEY = "lup-lang";
  var root = document.documentElement;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) { /* 保存できなくても切り替えは動きます */ }
  }
  function valid(l) { return l === "ja" || l === "en" ? l : null; }

  var fromQuery = null;
  try { fromQuery = valid(new URLSearchParams(location.search).get("lang")); } catch (e) {}
  var browser = ((navigator.languages && navigator.languages[0]) || navigator.language || "ja").toLowerCase();
  var lang = fromQuery || valid(stored()) || (browser.indexOf("ja") === 0 ? "ja" : "en");
  if (fromQuery) store(fromQuery);

  function apply() {
    root.lang = lang;
    root.setAttribute("data-site-lang", lang);
    var title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;
    var desc = document.querySelector('meta[name="description"]');
    var d = root.getAttribute("data-desc-" + lang);
    if (desc && d) desc.setAttribute("content", d);
    if (!document.body) return;
    // 属性（placeholder・aria-label・title・alt）の切り替え
    ["placeholder", "aria-label", "title", "alt"].forEach(function (attr) {
      document.querySelectorAll("[data-" + attr + "-" + lang + "]").forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-" + attr + "-" + lang));
      });
    });
    document.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
  }

  window.LUP = window.LUP || {};
  window.LUP.lang = function () { return lang; };
  window.LUP.t = function (ja, en) { return lang === "en" ? en : ja; };
  window.LUP.setLang = function (l) {
    if (!valid(l) || l === lang) return;
    lang = l;
    store(l);
    apply();
    document.dispatchEvent(new CustomEvent("lup:lang", { detail: l }));
  };

  apply();
  document.addEventListener("DOMContentLoaded", function () {
    apply();
    document.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.addEventListener("click", function () { window.LUP.setLang(b.getAttribute("data-set-lang")); });
    });
  });
})();
