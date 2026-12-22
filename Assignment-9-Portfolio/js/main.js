/* ==========================================================================
   Portfolio - محمد حسن عقل
   الوضع الليلي، تتبع السكرول في النافبار، تابات الأعمال، كاروسيل التوصيات،
   سايدبار التخصيص، وزر الرجوع لأعلى.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  initNavbar();
  initPortfolioTabs();
  initTestimonials();
  initSettingsSidebar();
  initScrollTop();
  initContactForm();
});

/* 1) الوضع الليلي / النهاري - كلاس dark على وسم html */
function initTheme() {
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var saved = localStorage.getItem("portfolio-theme");

  if (saved === "dark") root.classList.add("dark");
  updateThemeIcon();

  if (!toggle) return;

  toggle.addEventListener("click", function () {
    root.classList.toggle("dark");
    localStorage.setItem("portfolio-theme", root.classList.contains("dark") ? "dark" : "light");
    updateThemeIcon();
  });

  function updateThemeIcon() {
    var icon = toggle.querySelector("i");
    if (!icon) return;
    var isDark = root.classList.contains("dark");
    icon.className = isDark ? "bi bi-sun" : "bi bi-moon-stars";
    toggle.setAttribute("aria-label", isDark ? "تبديل الوضع النهاري" : "تبديل الوضع الليلي");
  }
}

/* 2) النافبار: ظل عند السكرول + اللينك النشط حسب مكان السكرول */
function initNavbar() {
  var navbar = document.getElementById("mainNav");
  var links = document.querySelectorAll(".site-navbar .nav-link");
  var sections = [];

  links.forEach(function (link) {
    var id = link.getAttribute("href");
    if (!id || id.charAt(0) !== "#") return;
    var section = document.querySelector(id);
    if (section) sections.push({ link: link, section: section });
  });

  function onScroll() {
    var scrollY = window.scrollY;

    if (navbar) navbar.classList.toggle("scrolled", scrollY > 20);

    var current = sections[0];
    sections.forEach(function (item) {
      if (scrollY >= item.section.offsetTop - 120) current = item;
    });

    links.forEach(function (link) {
      link.classList.remove("active");
    });

    if (current) current.link.classList.add("active");
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      var menu = document.getElementById("navMenu");
      if (menu && menu.classList.contains("show") && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });
}

/* 3) تابات الأعمال: فلترة الكروت حسب التصنيف (بدون Bootstrap) */
function initPortfolioTabs() {
  var tabs = document.querySelectorAll("#portfolioTabs .tab-btn");
  var items = document.querySelectorAll("#portfolioGrid .portfolio-item");

  if (!tabs.length || !items.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("active");
      });
      tab.classList.add("active");

      var filter = tab.getAttribute("data-filter");

      items.forEach(function (item) {
        var category = item.getAttribute("data-category");
        var show = filter === "all" || filter === category;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });
}

/* 4) كاروسيل التوصيات - مبني بالجافاسكريبت بالكامل */
function initTestimonials() {
  var track = document.getElementById("testimonialTrack");
  var dotsBox = document.getElementById("testimonialDots");
  var prevBtn = document.getElementById("prevTestimonial");
  var nextBtn = document.getElementById("nextTestimonial");
  if (!track || !dotsBox) return;

  var slides = track.querySelectorAll(".testimonial-slide");
  var total = slides.length;
  var index = 0;
  var timer = null;
  var isRtl = document.documentElement.getAttribute("dir") === "rtl";

  slides.forEach(function (slide, i) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "التوصية رقم " + (i + 1));
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", function () { goTo(i); restartTimer(); });
    dotsBox.appendChild(dot);
  });

  function goTo(newIndex) {
    index = (newIndex + total) % total;
    track.style.transform = "translateX(" + (isRtl ? index * 100 : index * -100) + "%)";
    dotsBox.querySelectorAll("button").forEach(function (dot, i) {
      dot.classList.toggle("active", i === index);
    });
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function restartTimer() {
    clearInterval(timer);
    timer = setInterval(next, 6000);
  }

  if (nextBtn) nextBtn.addEventListener("click", function () { next(); restartTimer(); });
  if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restartTimer(); });

  var slider = document.getElementById("testimonialSlider");
  if (slider) {
    slider.addEventListener("mouseenter", function () { clearInterval(timer); });
    slider.addEventListener("mouseleave", restartTimer);
  }

  goTo(0);
  restartTimer();
}

/* 5) سايدبار التخصيص: فتح/قفل + تغيير اللون والخط */
function initSettingsSidebar() {
  var sidebar = document.getElementById("settingsSidebar");
  var openBtn = document.getElementById("settingsToggle");
  var closeBtn = document.getElementById("settingsClose");
  var backdrop = document.getElementById("settingsBackdrop");
  var swatches = document.querySelectorAll("#colorSwatches .swatch");
  var fontSelect = document.getElementById("fontSelect");
  var resetBtn = document.getElementById("resetSettings");
  if (!sidebar) return;

  function openSidebar() {
    sidebar.classList.add("open");
    sidebar.setAttribute("aria-hidden", "false");
    if (backdrop) backdrop.classList.add("show");
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    sidebar.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.classList.remove("show");
  }

  if (openBtn) openBtn.addEventListener("click", openSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeSidebar();
  });

  var savedColor = localStorage.getItem("portfolio-color");
  var savedFont = localStorage.getItem("portfolio-font");
  if (savedColor) applyColor(savedColor, false);
  if (savedFont) applyFont(savedFont, false);

  swatches.forEach(function (swatch) {
    swatch.addEventListener("click", function () {
      applyColor(swatch.getAttribute("data-color"), true);
    });
  });

  if (fontSelect) {
    if (savedFont) fontSelect.value = savedFont;
    fontSelect.addEventListener("change", function () { applyFont(fontSelect.value, true); });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      applyColor("#6366f1", true);
      applyFont("'Cairo', sans-serif", true);
      if (fontSelect) fontSelect.value = "'Cairo', sans-serif";
    });
  }

  function applyColor(color, save) {
    document.documentElement.style.setProperty("--primary", color);
    swatches.forEach(function (swatch) {
      swatch.classList.toggle("active", swatch.getAttribute("data-color") === color);
    });
    if (save) localStorage.setItem("portfolio-color", color);
  }

  function applyFont(font, save) {
    document.documentElement.style.setProperty("--font", font);
    if (save) localStorage.setItem("portfolio-font", font);
  }
}

/* 6) زر الرجوع لأعلى */
function initScrollTop() {
  var btn = document.getElementById("scrollTop");
  if (!btn) return;
  window.addEventListener("scroll", function () {
    btn.classList.toggle("show", window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* 7) الفورم: تحقق بسيط + رسالة نجاح + سنة الفوتر */
function initContactForm() {
  var form = document.getElementById("contactForm");
  var note = document.getElementById("formNote");
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      if (note) note.textContent = "";
      return;
    }
    form.classList.remove("was-validated");
    form.reset();
    if (note) note.textContent = "تم استلام رسالتك، شكراً لتواصلك! (نموذج تجريبي)";
  });
}
