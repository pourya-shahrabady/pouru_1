/* =====================================================================
   pycourse — register.js
   اعتبارسنجی فرم ثبت‌نام + سنجه قدرت رمز عبور + بررسی الزامات.
   ارسال نهایی با POST استاندارد (بدون AJAX) انجام می‌شود.
   ===================================================================== */
"use strict";

(function () {
  const { Validators, validateField } = window.PYC;
  const form = document.getElementById("register-form");
  if (!form) return;

  const fName = document.getElementById("f-name");
  const fUser = document.getElementById("f-username");
  const fEmail = document.getElementById("f-email");
  const fMobile = document.getElementById("f-mobile");
  const fLevel = document.getElementById("f-level");
  const fPass = document.getElementById("f-password");
  const fConfirm = document.getElementById("f-confirm");
  const fTerms = document.getElementById("f-terms");

  const passInput = fPass.querySelector("input");
  const strength = document.querySelector(".strength");
  const reqList = document.querySelectorAll(".reqs li");

  /* --- قوانین قدرت رمز عبور --- */
  const checks = [
    { id: "len", test: (v) => v.length >= 8 },
    { id: "upper", test: (v) => /[A-Z]/.test(v) },
    { id: "num", test: (v) => /[0-9]/.test(v) },
    { id: "special", test: (v) => /[^A-Za-z0-9]/.test(v) },
  ];

  function updateStrength() {
    const v = passInput.value;
    let score = 0;
    checks.forEach((c) => {
      const li = document.querySelector(`.reqs li[data-req="${c.id}"]`);
      const ok = c.test(v);
      if (ok) score++;
      if (li) li.classList.toggle("ok", ok);
    });
    const bar = strength.querySelector(".strength__bar");
    strength.dataset.level = String(score);
    bar.style.setProperty("--val", (score / checks.length) * 100);
  }

  passInput.addEventListener("input", updateStrength);

  // پاک‌سازی خطا هنگام تایپ
  form.querySelectorAll("input, select").forEach((inp) => {
    inp.addEventListener("input", () => {
      const field = inp.closest(".field");
      if (field) window.PYC.clearField(field);
    });
    inp.addEventListener("change", () => {
      const field = inp.closest(".field");
      if (field) window.PYC.clearField(field);
    });
  });

  form.addEventListener("submit", (e) => {
    let ok = true;

    ok &= validateField(fName, [
      { test: Validators.required, msg: "نام و نام خانوادگی را وارد کنید." },
      { test: Validators.minLen(3), msg: "نام حداقل ۳ کاراکتر است." },
    ]);
    ok &= validateField(fUser, [
      { test: Validators.required, msg: "نام کاربری را وارد کنید." },
      { test: Validators.username, msg: "۴ تا ۲۰ کاراکتر؛ فقط حروف، عدد و _" },
    ]);
    ok &= validateField(fEmail, [
      { test: Validators.required, msg: "ایمیل را وارد کنید." },
      { test: Validators.email, msg: "قالب ایمیل صحیح نیست." },
    ]);
    ok &= validateField(fMobile, [
      { test: Validators.required, msg: "شماره موبایل را وارد کنید." },
      { test: Validators.mobile, msg: "شماره باید با ۰۹ و ۱۱ رقم باشد." },
    ]);
    ok &= validateField(fLevel, [
      { test: Validators.required, msg: "سطح مهارت را انتخاب کنید." },
    ]);

    // رمز عبور: همه الزامات باید برقرار باشند
    const pv = passInput.value;
    const allReq = checks.every((c) => c.test(pv));
    if (!allReq) {
      window.PYC.setFieldError(fPass, "رمز عبور همه شرایط را ندارد.");
      ok = false;
    } else {
      window.PYC.setFieldValid(fPass);
    }

    // تکرار رمز عبور
    const cv = fConfirm.querySelector("input").value;
    if (cv !== pv || cv.length === 0) {
      window.PYC.setFieldError(fConfirm, "تکرار رمز عبور مطابقت ندارد.");
      ok = false;
    } else {
      window.PYC.setFieldValid(fConfirm);
    }

    // پذیرش قوانین
    const termsChecked = fTerms.querySelector("input").checked;
    const termsErr = fTerms.querySelector(".error-text");
    if (!termsChecked) {
      fTerms.classList.add("invalid");
      if (termsErr) termsErr.style.display = "flex";
      ok = false;
    } else {
      fTerms.classList.remove("invalid");
      if (termsErr) termsErr.style.display = "none";
    }

    if (!ok) {
      e.preventDefault();
      const firstInvalid = form.querySelector(".field.invalid input, .field.invalid select");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    // معتبر → ارسال استاندارد POST به جنگو
    const btn = form.querySelector(".btn--primary");
    if (btn) { btn.disabled = true; btn.textContent = "در حال ساخت حساب…"; }
  });

  updateStrength();
})();
