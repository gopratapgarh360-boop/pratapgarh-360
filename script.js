// PRATAPGARH 360°
// Website Interactions

document.addEventListener("DOMContentLoaded", () => {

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

  if (searchInput) {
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
    ".intro, .section-heading, .category-card, .guide-heading, .guide-card, .listings"
  );

  revealElements.forEach(element => {
    element.style.opacity = "0";
    element.style.transform = "translateY(30px)";
    element.style.transition =
      "opacity 0.8s ease, transform 0.8s ease";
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
    threshold: 0.12
  });

  revealElements.forEach(element => {
    observer.observe(element);
  });

  // NAVBAR SHADOW ON SCROLL
  const navbar = document.querySelector(".navbar");

  window.addEventListener("scroll", () => {
    if (navbar) {
      navbar.style.boxShadow =
        window.scrollY > 30
          ? "0 4px 20px rgba(0,0,0,0.10)"
          : "0 2px 15px rgba(0,0,0,0.04)";
    }
  });

});
