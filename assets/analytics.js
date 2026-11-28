/*
 * アクセス解析（Cloudflare Web Analytics）
 * https://pc-usagi.github.io/ 以下のすべてのページが、このファイルを読み込みます。
 * トークンを差し替えるときは、下の TOKEN だけを書き換えてください。
 */
(function () {
  var TOKEN = "c8607eb283a14f748a71dfe6d29197e2";

  // 手元での確認（file:// や localhost）では計測しません。
  var host = location.hostname;
  if (location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" || host === "") return;

  var s = document.createElement("script");
  s.type = "module";
  s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();
