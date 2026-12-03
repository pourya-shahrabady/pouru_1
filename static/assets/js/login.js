/* =====================================================================
   pycourse — login.js
   اعتبارسنجی فرم ورود. اگر داده‌ها معتبر باشند، فرم به‌صورت
   استاندارد با POST ارسال می‌شود (بدون AJAX).
   ===================================================================== */
"use strict";

(function () {
  const { Validators, validateField } = window.PYC;
  const form = document.getElementById("login-form");
  if (!form) return;

  const fEmail = document.getElementById("f-email");
  const fPass = document.getElementById("f-password");

  // پاک‌سازی خطا هنگام تایپ
  form.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", () => {
      const field = inp.closest(".field");
      if (field) window.PYC.clearField(field);
    });
  });

  form.addEventListener("submit", (e) => {
    const okEmail = validateField(fEmail, [
      { test: Validators.required, msg: "شماره موبایل یا ایمیل را وارد کنید." }
    ]);
    const okPass = validateField(fPass, [
      { test: Validators.required, msg: "رمز عبور را وارد کنید." }
    ]);
    if (!okEmail || !okPass) {
      e.preventDefault(); // جلوگیری از ارسال در صورت نامعتبر بودن
      const firstInvalid = form.querySelector(".field.invalid input");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    // معتبر است → مرورگر فرم را با POST به جنگو ارسال می‌کند.
    // نمایش وضعیت "در حال ارسال" روی دکمه:
    const btn = form.querySelector(".btn--primary");
    if (btn) { btn.disabled = true; btn.textContent = "در حال ورود…"; }
  });
})();
