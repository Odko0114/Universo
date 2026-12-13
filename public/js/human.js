/* Tells the server a person is here, the first time someone actually does
   something. Opening a page is not enough (bots do that too). Sends no data
   beyond "yes"; the server ties it to the anonymous cookie it already set.

   After that, it counts how long the person is actually using the site:
   seconds while the tab is visible AND they did something in the last 30
   seconds (a tab left open in the background does not count). The total is
   sent as one number when they leave or switch tabs. No page, no content. */
(function () {
  "use strict";
  if (navigator.webdriver) return; // automated browsers say so themselves
  var ACTS = [
    "pointerdown",
    "pointermove",
    "touchstart",
    "keydown",
    "wheel",
    "scroll",
  ];
  var TICK = 5; // seconds
  var IDLE = 30000; // ms without any action = not using it
  var started = false;
  var lastAct = 0;
  var secs = 0;

  function post(body) {
    try {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  function send() {
    if (secs < TICK) return;
    var s = Math.min(1800, secs);
    secs = 0;
    post('{"type":"engaged","s":' + s + "}");
  }

  function act(e) {
    if (!e.isTrusted) return; // faked by a script, not by a hand
    lastAct = Date.now();
    if (started) return;
    started = true;
    post('{"type":"human"}');
    setInterval(function () {
      if (document.visibilityState === "visible" && Date.now() - lastAct < IDLE)
        secs += TICK;
      if (secs >= 300) send(); // long sessions: report every 5 minutes
    }, TICK * 1000);
  }

  ACTS.forEach(function (n) {
    addEventListener(n, act, { capture: true, passive: true });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") send();
  });
  addEventListener("pagehide", send);
})();
