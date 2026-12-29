(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var questions = [
    { label: "حال‌وهوای پنج‌شنبه", title: "پنج‌شنبه رو چه‌جوری شروع کنیم؟", choices: [["☕", "آروم و دنج"], ["🎈", "خنده و شیطنت"], ["🧭", "یه‌کم ماجراجویی"], ["🌷", "ترکیبی از همه"]] },
    { label: "حدس سورپرایز", title: "حدس می‌زنی چی چیدم؟", choices: [["🗺️", "یه جای تازه؟"], ["🍰", "یه قرار خوشمزه؟"], ["🎡", "یه تجربه‌ی متفاوت؟"], ["🤫", "خودت رو کن!"]] },
    { label: "باز کردن سورپرایز", title: "سورپرایز رو باز کنم؟", choices: [["💌", "آره، کنجکاوم!"], ["🌸", "یه راهنمایی بده"], ["🍃", "برای پنج‌شنبه نگهش دار"], ["🧸", "من فقط اومدم بازی کنم"]] }
  ];
  var values = [null, null, null];
  var step = 0;
  var noDodgeCount = 0;
  var lastDrawnStep = -1;
  var isFinishing = false;
  var musicOn = false;

  function signal(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  }
  function publishState(screen) {
    window.melikaGameState = { screen: screen, step: step, choices: values.slice() };
    signal("melika:state", window.melikaGameState);
  }
  function show(id) {
    ["welcome", "game", "finale"].forEach(function (viewId) {
      $(viewId).hidden = viewId !== id;
    });
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }
  function draw() {
    if (step !== lastDrawnStep) {
      noDodgeCount = 0;
      lastDrawnStep = step;
    }
    var question = questions[step];
    $("stepLabel").textContent = ["۱ / ۳", "۲ / ۳", "۳ / ۳"][step];
    $("stepName").textContent = question.label;
    $("fill").className = "progress-fill stage-" + (step + 1);
    $("question").textContent = question.title;
    $("error").textContent = "";
    $("next").innerHTML = step === 2
      ? 'دیدن سورپرایز <span class="button-arrow" aria-hidden="true">←</span>'
      : 'مرحله‌ی بعد <span class="button-arrow" aria-hidden="true">←</span>';
    $("back").hidden = step === 0;
    $("noEscape").hidden = !(step === 2 && noDodgeCount > 0 && values[2] === null);
    $("options").innerHTML = question.choices.map(function (choice, index) {
      var selected = values[step] === index;
      return '<button class="option' + (selected ? " selected" : "") + '" type="button" data-choice="' + index + '" aria-pressed="' + (selected ? "true" : "false") + '">' +
        '<span class="option-icon" aria-hidden="true">' + choice[0] + '</span><span class="option-title">' + escapeHtml(choice[1]) + '</span></button>';
    }).join("");
    show("game");
    $("a11yStatus").textContent = question.title;
    publishState("game");
  }
  function dodgeNoButton(button) {
    if (noDodgeCount >= 2) return;
    noDodgeCount += 1;
    button.classList.remove("dodge-one", "dodge-two");
    void button.offsetWidth;
    button.classList.add(noDodgeCount === 1 ? "dodge-one" : "dodge-two");
    $("noEscape").hidden = false;
  }

  $("options").addEventListener("pointerenter", function (event) {
    var button = event.target.closest('[data-choice="2"]');
    if (step === 2 && button && event.pointerType === "mouse") dodgeNoButton(button);
  }, true);
  $("options").addEventListener("click", function (event) {
    var button = event.target.closest("[data-choice]");
    if (!button || isFinishing) return;
    var choice = Number(button.dataset.choice);
    if (step === 2 && choice === 2 && event.detail !== 0 && noDodgeCount < 2) {
      dodgeNoButton(button);
      return;
    }
    values[step] = choice;
    draw();
  });
  $("honestNo").addEventListener("click", function () {
    if (isFinishing) return;
    values[2] = 2;
    finish();
  });
  $("start").addEventListener("click", function () {
    values = [null, null, null];
    step = 0;
    noDodgeCount = 0;
    lastDrawnStep = -1;
    isFinishing = false;
    draw();
    signal("melika:start");
  });
  $("back").addEventListener("click", function () {
    if (isFinishing) return;
    if (step > 0) {
      step -= 1;
      draw();
    } else {
      show("welcome");
      publishState("welcome");
      signal("melika:reset");
    }
  });
  $("next").addEventListener("click", function () {
    if (isFinishing) return;
    if (values[step] === null) {
      $("error").textContent = "اول یکی رو انتخاب کن.";
      return;
    }
    if (step < 2) {
      step += 1;
      draw();
    } else {
      finish();
    }
  });
  function finish() {
    if (isFinishing) return;
    isFinishing = true;
    var reveal = values[2];
    var titles = ["یه تیکه‌ش رو می‌گم…", "یه راهنمایی کوچولو…", "باشه، برای پنج‌شنبه…", "تو فقط برای بازی اومدی…"];
    var messages = [
      "پنج‌شنبه رو از صبح تا شب برای خودمون کنار گذاشتم. یه دسته‌گل هم دستمه؛ باقی‌ش رو کنار هم کشف می‌کنیم. ❤️",
      "مسیر رو چیدم و گلش هم با منه. پنج‌شنبه از صبح تا شب کنار همیم؛ باقی‌ش برای خود روز.",
      "قبول، سورپرایز رو نگه می‌دارم. فقط زودتر از پنج‌شنبه نمی‌تونی از من سر دربیاری. ❤️",
      "منم خوشحالم که اومدی. پنج‌شنبه از صبح تا شب رو برای خودمون کنار گذاشتم."
    ];
    $("finalTitle").textContent = titles[reveal];
    $("finalCopy").textContent = messages[reveal];
    $("next").disabled = true;
    $("back").disabled = true;
    $("options").querySelectorAll("button").forEach(function (button) { button.disabled = true; });
    publishState("finale");
    signal("melika:celebrate", { reveal: reveal });
    $("a11yStatus").textContent = "رسیدم، ملیکا.";
    window.setTimeout(function () { show("finale"); }, 2500);
  }
  $("restart").addEventListener("click", function () {
    values = [null, null, null];
    step = 0;
    noDodgeCount = 0;
    lastDrawnStep = -1;
    isFinishing = false;
    $("next").disabled = false;
    $("back").disabled = false;
    $("noEscape").hidden = true;
    show("welcome");
    publishState("welcome");
    signal("melika:reset");
  });
  $("musicToggle").addEventListener("click", function () {
    musicOn = !musicOn;
    this.classList.toggle("is-playing", musicOn);
    this.setAttribute("aria-pressed", musicOn ? "true" : "false");
    this.setAttribute("aria-label", musicOn ? "خاموش کردن موسیقی" : "پخش موسیقی");
    signal("melika:music", { enabled: musicOn });
  });
  publishState("welcome");

  var sceneFallbackTimer = window.setTimeout(function () {
    if (!window.melikaSceneReady) {
      document.body.classList.add("scene-fallback");
      $("sceneFallback").hidden = false;
    }
  }, 10000);
  window.addEventListener("melika:scene-ready", function () {
    window.melikaSceneReady = true;
    window.clearTimeout(sceneFallbackTimer);
  });
  if (window.melikaSceneReady) window.clearTimeout(sceneFallbackTimer);
})();