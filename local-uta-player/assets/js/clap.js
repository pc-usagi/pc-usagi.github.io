/*
 * 拍手（トップページの #clap）
 *
 * 拍手の受け付けは Cloudflare Workers で行います。
 * Worker を公開したら、下の CLAP_ENDPOINT にアドレスを入れてください（最後の / は不要）。
 *   例："https://lup-clap.example.workers.dev"
 * 空のあいだは送信せず、「準備中」のお知らせを出します（ページを開いたときの通信もしません）。
 *
 * Worker とのやりとり
 *   GET  {CLAP_ENDPOINT}/count  → { "count": 128 }
 *   POST {CLAP_ENDPOINT}/clap   ← { "comment": "…", "website": "" }   （website はダミーの入力欄）
 *                               → { "count": 129 }
 *                                  429 のときは回数の制限
 */
(function () {
  var CLAP_ENDPOINT = "https://lup-clap.lup-clap.workers.dev";
  var MAX = 140;

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    var box = document.querySelector("[data-clap]");
    if (!box) return;
    var t = window.LUP.t;
    var form = box.querySelector(".clap-entry");
    var done = box.querySelector(".clap-done");
    var clapBtn = box.querySelector("[data-clap-send]");
    var commentBtn = box.querySelector("[data-clap-comment]");
    var textarea = box.querySelector("textarea");
    var honeypot = box.querySelector(".hp input");
    var len = box.querySelector(".clap-len");
    var status = box.querySelector(".clap-status");
    var counts = box.querySelectorAll(".clap-count .n");
    var busy = false;

    function chars(s) { return Array.from(s).length; }
    function updateLen() {
      var n = chars(textarea.value);
      len.textContent = n + " / " + MAX;
      len.classList.toggle("over", n > MAX);
    }
    function setCount(n) {
      counts.forEach(function (el) { el.textContent = typeof n === "number" ? n.toLocaleString() : "—"; });
    }
    function say(ja, en) {
      status.hidden = false;
      status.textContent = t(ja, en);
    }

    textarea.addEventListener("input", updateLen);
    updateLen();
    setCount(null);

    if (CLAP_ENDPOINT) {
      fetch(CLAP_ENDPOINT + "/count", { method: "GET", mode: "cors", credentials: "omit", cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && typeof j.count === "number") setCount(j.count); })
        .catch(function () {});
    }

    function send(withComment) {
      if (busy) return;
      var comment = withComment ? textarea.value.trim() : "";
      if (withComment && !comment) {
        say("コメントを入力してください。拍手のみを送る場合は「拍手を送る」を押してください。",
            "Please enter a comment. To send applause only, press “Send Applause”.");
        textarea.focus();
        return;
      }
      if (chars(comment) > MAX) {
        say("コメントは" + MAX + "文字までです。", "Comments can be up to " + MAX + " characters.");
        textarea.focus();
        return;
      }
      if (!CLAP_ENDPOINT) {
        say("拍手の受け付けは準備中です。もうしばらくお待ちください。",
            "Applause is not open yet. Please check back soon.");
        return;
      }
      busy = true;
      status.hidden = true;
      fetch(CLAP_ENDPOINT + "/clap", {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: comment, website: honeypot ? honeypot.value : "" })
      }).then(function (r) {
        if (r.status === 429) throw { rate: true };
        if (!r.ok) throw {};
        return r.json();
      }).then(function (j) {
        if (j && typeof j.count === "number") setCount(j.count);
        showDone(comment);
      }).catch(function (e) {
        if (e && e.rate) say("本日の送信回数の上限に達しました。明日以降に再度お試しください。", "You can’t send more today. Please try again tomorrow.");
        else say("送信できませんでした。時間をおいて、再度お試しください。", "Could not send. Please try again later.");
      }).then(function () { busy = false; });
    }

    function showDone(comment) {
      form.hidden = true;
      done.hidden = false;
      var q = done.querySelector("blockquote");
      var got = done.querySelector("[data-got-comment]");
      q.hidden = got.hidden = !comment;
      q.textContent = comment;
      textarea.value = "";
      updateLen();
      done.querySelector("h3").focus();
    }

    clapBtn.addEventListener("click", function () { send(false); });
    commentBtn.addEventListener("click", function () { send(true); });
    box.querySelector("[data-clap-again]").addEventListener("click", function () {
      done.hidden = true;
      form.hidden = false;
      status.hidden = true;
      clapBtn.focus();
    });
  });
})();
