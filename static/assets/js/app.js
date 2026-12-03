/* =====================================================================
   pycourse — app.js  (اسکریپت مشترک همه صفحات)
   نکته آموزشی: هیچ درخواست AJAX در این پروژه وجود ندارد.
   ارسال فرم‌ها به‌صورت استاندارد با متد POST و توسط مرورگر/جنگو انجام می‌شود.
   جاوااسکریپت فقط مسئول اعتبارسنجی سمت کاربر، انیمیشن و تجربه کاربری است.
   ===================================================================== */
"use strict";

/* بررسی غیرفعال بودن انیمیشن توسط کاربر */
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------------------------------------------------------------
   1) انیمیشن تصویرسازی انتزاعی: شبکه‌ای از نقاط نورانی و خطوط نازک
   روی <canvas data-constellation> در پنل برند اجرا می‌شود.
   --------------------------------------------------------------------- */
function initConstellation() {
  const canvas = document.querySelector("[data-constellation]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, dpr, nodes, raf;

  const COLORS = ["#4F7CFF", "#22D3EE", "#7C3AED"];
  const COUNT = 38;
  const LINK_DIST = 130;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeNodes() {
    nodes = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.8 + 1,
      c: COLORS[(Math.random() * COLORS.length) | 0],
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    // خطوط اتصال بین نقاط نزدیک
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * 0.22;
          ctx.strokeStyle = `rgba(79,124,255,${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // خود نقاط نورانی
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.c;
      ctx.shadowColor = n.c;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    raf = requestAnimationFrame(frame);
  }

  resize();
  makeNodes();

  if (REDUCED) {
    // در حالت کاهش حرکت، فقط یک قاب ثابت رسم می‌شود
    frame();
    cancelAnimationFrame(raf);
  } else {
    frame();
  }

  window.addEventListener("resize", () => {
    resize();
    makeNodes();
  });
}

/* ---------------------------------------------------------------------
   2) ظاهر شدن نرم عناصر هنگام بارگذاری
   --------------------------------------------------------------------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  items.forEach((el, i) => {
    setTimeout(() => el.classList.add("in"), 90 * i + 120);
  });
}

/* ---------------------------------------------------------------------
   3) دکمه نمایش/مخفی کردن رمز عبور
   --------------------------------------------------------------------- */
const EYE_OPEN = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M6.61 6.61A18.5 18.5 0 0 0 2 11s3.5 7 10 7a9.12 9.12 0 0 0 3.07-.53"/><path d="m2 2 20 20"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/></svg>`;

function initPasswordToggles() {
  document.querySelectorAll(".toggle-eye").forEach((btn) => {
    btn.innerHTML = EYE_OFF;
    btn.setAttribute("aria-label", "نمایش رمز عبور");
    btn.addEventListener("click", () => {
      const input = btn.parentElement.querySelector("input");
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.innerHTML = show ? EYE_OPEN : EYE_OFF;
      btn.setAttribute("aria-label", show ? "مخفی کردن رمز عبور" : "نمایش رمز عبور");
      input.focus();
    });
  });
}

/* ---------------------------------------------------------------------
   4) توابع کمکی اعتبارسنجی  (export روی window برای استفاده صفحات)
   --------------------------------------------------------------------- */
const Validators = {
  required: (v) => v.trim().length > 0,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  // موبایل ایران: با 09 شروع و 11 رقم
  mobile: (v) => /^09\d{9}$/.test(v.trim()),
  minLen: (n) => (v) => v.trim().length >= n,
  username: (v) => /^[a-zA-Z0-9_]{4,20}$/.test(v.trim()),
};

/* نمایش/پاک‌کردن خطای یک فیلد */
function setFieldError(field, message) {
  field.classList.add("invalid");
  field.classList.remove("valid");
  const box = field.querySelector(".error-text span");
  if (box && message) box.textContent = message;
}
function setFieldValid(field) {
  field.classList.remove("invalid");
  field.classList.add("valid");
}
function clearField(field) {
  field.classList.remove("invalid", "valid");
}

/* اعتبارسنجی یک فیلد بر اساس قانون‌ها؛ true یا false برمی‌گرداند */
function validateField(field, rules) {
  const input = field.querySelector("input, select");
  if (!input) return true;
  const value = input.value;
  for (const rule of rules) {
    if (!rule.test(value)) {
      setFieldError(field, rule.msg);
      return false;
    }
  }
  setFieldValid(field);
  return true;
}

/* راه‌اندازی همگانی */
document.addEventListener("DOMContentLoaded", () => {
  initConstellation();
  initReveal();
  initPasswordToggles();
});

/* در دسترس قرار دادن برای اسکریپت‌های صفحه */
window.PYC = { Validators, validateField, setFieldError, setFieldValid, clearField, REDUCED };
