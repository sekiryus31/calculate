(function () {
  // --- デバウンス送信（連打を防ぐ） ---
  let scheduled = false;
  let lastSent = 0;
  let lastHeight = 0;

  function calcHeight() {
    return Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );
  }

  function sendHeight(force = false) {
    const now = Date.now();
    const h = calcHeight();

    // 変化が小さい時は送らない（微小なレイアウト揺れ対策）
    if (!force && Math.abs(h - lastHeight) < 8) return;

    // 送信間隔の下限（ms）
    if (!force && now - lastSent < 250) return;

    lastSent = now;
    lastHeight = h;

    parent.postMessage({ type: "TF_IFRAME_HEIGHT", height: h }, "*");
  }

  function requestSend(force = false) {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      sendHeight(force);
    });
  }

  // 初回
  window.addEventListener("load", () => {
    // PINGは1回だけ（デバッグ用なら残す）
    parent.postMessage({ type: "TF_PING_ONCE", at: Date.now() }, "*");

    requestSend(true);
    setTimeout(() => requestSend(true), 300);
    setTimeout(() => requestSend(true), 1200);
  });

  // リサイズ（スマホ回転など）
  window.addEventListener("resize", () => requestSend());

  // DOM変化監視（必要最低限）
  const mo = new MutationObserver(() => requestSend());
  mo.observe(document.documentElement, {
    childList: true,
    subtree: true
    // attributes は外す（連打原因になりやすい）
  });

  // 印刷直前
  window.addEventListener("beforeprint", () => requestSend(true));
})();