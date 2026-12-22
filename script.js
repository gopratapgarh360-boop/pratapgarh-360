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

  // LIVE SEARCH BAR
  const guideSections = document.querySelectorAll(
    ".guide-section"
  );

  const searchBox = document.createElement("div");
  searchBox.id = "citySearch";
  searchBox.style.cssText = `
    padding: 35px 8%;
    background: #101010;
    color: white;
  `;

  searchBox.innerHTML = `
    <p style="color:#c49b63;letter-spacing:2px;font-size:12px;">
      DISCOVER PRATAPGARH
    </p>

    <h2 style="font-family:'Playfair Display',serif;
    font-size:30px;margin:10px 0 20px;">
      Find your <span style="color:#c49b63;">place.</span>
    </h2>

    <input
      type="search"
      id="citySearchInput"
      placeholder="Search temples, food, cafes, shopping..."
      aria-label="Search city guide"
      style="
        width:100%;
        padding:16px;
        border:1px solid #555;
        border-radius:10px;
        background:#1c1c1c;
        color:white;
        font-size:16px;
        outline:none;
        box-sizing:border-box;
      "
    >

    <p id="searchStatus" aria-live="polite"
    style="color:#aaa;font-size:13px;margin-top:12px;">
      Explore places, food and shopping.
    </p>
  `;

  const firstGuideSection = document.querySelector(
    ".guide-section#places"
  );

  if (firstGuideSection) {
    firstGuideSection.before(searchBox);
  }

  const searchInput = document.getElementById(
    "citySearchInput"
  );

  const searchStatus = document.getElementById(
    "searchStatus"
  );

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value
        .trim()
        .toLowerCase();

      let visibleCount = 0;

      document.querySelectorAll(".guide-card").forEach(card => {
        const text = card.textContent.toLowerCase();

        const matches = text.includes(query);

        card.style.display = matches ? "" : "none";

        if (matches) visibleCount++;
      });

      guideSections.forEach(section => {
        const cards = section.querySelectorAll(".guide-card");

        if (cards.length > 0) {
          const hasVisibleCard = Array.from(cards).some(
            card => card.style.display !== "none"
          );

          section.style.display = hasVisibleCard ? "" : "none";
        }
      });

      if (query === "") {
        searchStatus.textContent =
          "Explore places, food and shopping.";
      } else if (visibleCount > 0) {
        searchStatus.textContent =
          visibleCount + " result(s) found.";
      } else {
        searchStatus.textContent =
          "No results found. Try another search.";
      }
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
