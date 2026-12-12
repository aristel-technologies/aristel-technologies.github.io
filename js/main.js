/* ============================================================
   ARISTEL TECHNOLOGIES — Interactions
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Current year ---------- */
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Theme toggle (dark / light) ---------- */
  var root = document.documentElement;
  var english = root.lang === "en";
  var themeToggle = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        english
          ? (theme === "light" ? "Enable dark mode" : "Enable light mode")
          : (theme === "light" ? "Activer le mode sombre" : "Activer le mode clair")
      );
    }
  }

  var stored = null;
  try {
    stored = localStorage.getItem("aristel-theme");
  } catch (e) {
    stored = null;
  }

  if (stored === "light" || stored === "dark") {
    applyTheme(stored);
  } else {
    applyTheme("light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem("aristel-theme", next);
      } catch (e) {
        /* ignore */
      }
    });
  }

  /* Keep the language in the URL so each page always serves the same language. */
  var langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    function syncSection() {
      langToggle.hash = location.hash;
    }
    syncSection();
    window.addEventListener("hashchange", syncSection);
  }

  /* ---------- Mobile navigation ---------- */
  var menuButton = document.getElementById("menu-button");
  var navLinks = document.getElementById("nav-links");

  function closeMenu() {
    if (!navLinks || !menuButton) return;
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    /* Close when clicking outside */
    document.addEventListener("click", function (event) {
      if (!navLinks.classList.contains("open")) return;
      if (navLinks.contains(event.target) || menuButton.contains(event.target)) return;
      closeMenu();
    });

    /* Close on Escape */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ---------- Navbar shadow on scroll ---------- */
  var navbar = document.getElementById("navbar");

  function onScroll() {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 12);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* The static scene is also the reduced-motion, data-saver and non-WebGL presentation. */
  var canvas = document.getElementById("village-canvas");
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  function loadVillage() {
    if (motion.matches || saveData) return;
    motion.removeEventListener("change", loadVillage);
    import("./hero-scene.min.js").then(function (scene) {
      scene.mountVillage(canvas, document.getElementById("scene-motion"), motion);
    }).catch(function (error) {
      console.warn("Could not initialise the connected village; retaining its poster.", error);
    });
  }
  if (canvas) {
    motion.addEventListener("change", loadVillage);
    loadVillage();
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal, .stagger");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    revealEls.forEach(function (el) {
      el.classList.add("observed");
      observer.observe(el);
    });
  }
})();
