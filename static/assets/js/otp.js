/* =====================================================================
   pycourse — otp.js
   رفتار جعبه‌های کد تأیید: تمرکز خودکار، چسباندن (Paste)، Backspace،
   لرزش هنگام خطا، شمارش معکوس و ارسال مجدد.
   ارسال نهایی کد با POST استاندارد (بدون AJAX).
   ===================================================================== */
"use strict";

(function () {
  const form = document.getElementById("otp-form");
  if (!form) return;

  const wrap = document.querySelector(".otp");
  const boxes = Array.from(wrap.querySelectorAll(".otp__box"));
  const hidden = document.getElementById("otp-value"); // فیلد مخفی برای ارسال به جنگو
  const btn = form.querySelector(".btn--primary");
  const errorText = document.getElementById("otp-error");

  /* فقط رقم در هر جعبه */
  function onlyDigit(s) { return s.replace(/\D/g, ""); }

  function syncHidden() {
    hidden.value = boxes.map((b) => b.value).join("");
  }

  function focusBox(i) {
    if (i >= 0 && i < boxes.length) boxes[i].focus();
  }

  boxes.forEach((box, i) => {
    box.addEventListener("input", () => {
      box.value = onlyDigit(box.value).slice(-1);
      box.classList.toggle("filled", box.value !== "");
      if (box.value) focusBox(i + 1);
      syncHidden();
      hideError();
    });

    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace") {
        if (box.value === "") {
          focusBox(i - 1);
          if (boxes[i - 1]) {
            boxes[i - 1].value = "";
            boxes[i - 1].classList.remove("filled");
          }
        } else {
          box.value = "";
          box.classList.remove("filled");
        }
        syncHidden();
      } else if (e.key === "ArrowLeft") {
        focusBox(i + 1); // در RTL چپ یعنی جعبه بعدی بصری
      } else if (e.key === "ArrowRight") {
        focusBox(i - 1);
      }
    });

    box.addEventListener("focus", () => box.select());
  });

  /* پشتیبانی از چسباندن کل کد */
  wrap.addEventListener("paste", (e) => {
    e.preventDefault();
    const data = onlyDigit((e.clipboardData || window.clipboardData).getData("text"));
    if (!data) return;
    data.split("").slice(0, boxes.length).forEach((ch, idx) => {
      boxes[idx].value = ch;
      boxes[idx].classList.add("filled");
    });
    syncHidden();
    const next = Math.min(data.length, boxes.length - 1);
    focusBox(next);
  });

  function showError(msg) {
    wrap.classList.add("shake");
    wrap.classList.remove("success");
    if (errorText) { errorText.textContent = msg; errorText.style.display = "block"; }
    setTimeout(() => wrap.classList.remove("shake"), 450);
  }
  function hideError() {
    if (errorText) errorText.style.display = "none";
  }

  form.addEventListener("submit", (e) => {
    syncHidden();
    const code = hidden.value;
    if (code.length !== boxes.length) {
      e.preventDefault();
      showError("کد ۶ رقمی را کامل وارد کنید.");
      const firstEmpty = boxes.find((b) => b.value === "");
      if (firstEmpty) firstEmpty.focus();
      return;
    }
    // کد کامل است → حالت موفق بصری + ارسال POST به جنگو
    wrap.classList.add("success");
    if (btn) { btn.disabled = true; btn.textContent = "در حال تأیید…"; }
  });

  /* ---------- شمارش معکوس و ارسال مجدد ---------- */
  const timerEl = document.getElementById("timer");
  const resendBtn = document.getElementById("resend");
  let remaining = 120; // ثانیه

  function fmt(s) {
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${m}:${ss}`;
  }

  function tick() {
    if (remaining <= 0) {
      timerEl.textContent = "۰۰:۰۰";
      resendBtn.disabled = false;
      resendBtn.textContent = "ارسال مجدد کد";
      return;
    }
    timerEl.textContent = fmt(remaining);
    remaining--;
    setTimeout(tick, 1000);
  }

  // resendBtn.disabled = true;
  tick();

  resendBtn.addEventListener("click", () => {
    // در پروژه واقعی این دکمه می‌تواند یک فرم کوچک POST برای ارسال مجدد کد باشد
    // یا کاربر را به یک URL جنگو هدایت کند. اینجا فقط تایمر را ریست می‌کنیم.
    remaining = 120;
    // resendBtn.disabled = true;
    resendBtn.textContent = "کد ارسال شد";
    boxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
    syncHidden();
    focusBox(0);
    tick();
  });

  focusBox(0);
})();
