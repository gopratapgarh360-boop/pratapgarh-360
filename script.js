// PRATAPGARH 360°
// Website Interactions & Theme Toggle

document.addEventListener("DOMContentLoaded", () => {

  // THEME TOGGLE (Royal Heritage Dark / Royal Ivory Light)
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const root = document.documentElement;

  const updateToggleUI = (theme) => {
    const isLight = theme === "light";
    if (themeLabel) {
      themeLabel.textContent = isLight ? "Dark" : "Light";
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark theme" : "Switch to light theme"
      );
      themeToggle.setAttribute("aria-pressed", String(isLight));
    }
  };

  updateToggleUI(root.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      updateToggleUI(next);
      try {
        localStorage.setItem("p360-theme", next);
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
    });
  }

  // MOBILE MENU
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("active");

      menuToggle.textContent =
        navMenu.classList.contains("active") ? "✕" : "☰";
    });

    navMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        menuToggle.textContent = "☰";
      });
    });
  }

  // LIVE SEARCH
  const searchInput = document.getElementById("citySearchInput");
  const searchStatus = document.getElementById("searchStatus");

  if (searchInput && searchStatus) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      let count = 0;

      document.querySelectorAll(".guide-card").forEach(card => {
        const match = card.textContent.toLowerCase().includes(query);
        card.style.display = match ? "" : "none";
        if (match) count++;
      });

      document.querySelectorAll(".guide-section").forEach(section => {
        const cards = section.querySelectorAll(".guide-card");
        if (cards.length === 0) {
          section.style.display = !query ? "" : "none";
          return;
        }
        const visible = Array.from(cards).some(
          card => card.style.display !== "none"
        );
        section.style.display = !query || visible ? "" : "none";
      });

      searchStatus.textContent = !query
        ? "Explore places, food and shopping."
        : count + " result(s) found.";
    });
  }

  // SCROLL REVEAL ANIMATION
  const revealElements = document.querySelectorAll(
    ".intro, .section-heading, .category-card, .guide-heading, .guide-card, .guide-cta"
  );

  if ("IntersectionObserver" in window) {
    revealElements.forEach(element => {
      element.style.opacity = "0";
      element.style.transform = "translateY(24px)";
      element.style.transition = "opacity 0.65s ease, transform 0.65s ease";
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08
    });

    revealElements.forEach(element => observer.observe(element));
  }

  // NAVBAR SHADOW ON SCROLL
  const navbar = document.querySelector(".navbar");

  window.addEventListener("scroll", () => {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 24);
    }
  });

});
