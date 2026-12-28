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

  // SLIDEABLE CARD PHOTO CAROUSELS
  document.querySelectorAll(".card-slider").forEach(slider => {
    const track = slider.querySelector(".slider-track");
    const slides = track ? Array.from(track.querySelectorAll("img")) : [];
    const prevBtn = slider.querySelector(".slider-btn.prev");
    const nextBtn = slider.querySelector(".slider-btn.next");
    const counter = slider.querySelector(".slider-counter");
    const dotsWrap = slider.querySelector(".slider-dots");
    const total = slides.length;

    if (!track || total <= 1) {
      if (prevBtn) prevBtn.style.display = "none";
      if (nextBtn) nextBtn.style.display = "none";
      if (counter) counter.style.display = "none";
      if (dotsWrap) dotsWrap.style.display = "none";
      return;
    }

    let current = 0;
    const dots = [];

    if (dotsWrap) {
      slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Go to photo ${i + 1}`);
        dot.addEventListener("click", () => goTo(i));
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    const syncUI = (index) => {
      current = index;
      if (counter) counter.textContent = `${index + 1} / ${total}`;
      dots.forEach((d, i) => d.classList.toggle("active", i === index));
    };

    const goTo = (index) => {
      const target = (index + total) % total;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: "smooth"
      });
      syncUI(target);
    };

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));

    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const width = track.clientWidth || 1;
        const index = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / width)));
        if (index !== current) syncUI(index);
        ticking = false;
      });
    }, { passive: true });
  });

  // SUBMIT A PLACE MODAL
  const openSubmitBtn = document.getElementById("openSubmitModal");
  const submitModal = document.getElementById("submitModal");
  const closeSubmitBtn = document.getElementById("closeSubmitModal");
  const submitForm = document.getElementById("submitPlaceForm");
  const formView = document.getElementById("submitFormView");
  const successView = document.getElementById("submitSuccessView");
  const formError = document.getElementById("submitFormError");
  const submissionPreview = document.getElementById("submissionPreview");
  const copyBtn = document.getElementById("copySubmissionBtn");
  const emailBtn = document.getElementById("emailSubmissionBtn");
  const submitAnotherBtn = document.getElementById("submitAnotherBtn");
  const copyStatus = document.getElementById("copyStatus");

  let lastSummary = "";

  const openModal = () => {
    if (!submitModal) return;
    submitModal.hidden = false;
    submitModal.setAttribute("aria-hidden", "false");
    submitModal.scrollTop = 0;
    document.body.classList.add("modal-open");
    if (window.matchMedia("(min-width: 769px)").matches) {
      const firstInput = document.getElementById("placeName");
      if (firstInput && formView && !formView.hidden) {
        firstInput.focus();
        return;
      }
    }
    const dialog = submitModal.querySelector(".modal-dialog");
    if (dialog) dialog.focus();
  };

  const closeModal = () => {
    if (!submitModal) return;
    submitModal.hidden = true;
    submitModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (openSubmitBtn) openSubmitBtn.focus();
  };

  if (openSubmitBtn) openSubmitBtn.addEventListener("click", openModal);
  if (closeSubmitBtn) closeSubmitBtn.addEventListener("click", closeModal);

  if (submitModal) {
    submitModal.addEventListener("click", (e) => {
      if (e.target === submitModal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && submitModal && !submitModal.hidden) {
      closeModal();
    }
  });

  if (submitForm) {
    submitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = submitForm.placeName.value.trim();
      const category = submitForm.placeCategory.value;
      const location = submitForm.placeLocation.value.trim();
      const description = submitForm.placeDescription.value.trim();
      const maps = submitForm.placeMaps.value.trim();
      const submitter = submitForm.submitterName.value.trim();

      if (!name || !location || !description) {
        formError.textContent = "Please fill in the place name, area/address, and description.";
        formError.hidden = false;
        return;
      }

      if (maps && !/^https?:\/\//i.test(maps)) {
        formError.textContent = "Please enter a valid Google Maps URL starting with https://";
        formError.hidden = false;
        return;
      }

      formError.hidden = true;

      const entry = {
        name,
        category,
        location,
        description,
        maps,
        submitter,
        submittedAt: new Date().toISOString()
      };

      try {
        const saved = JSON.parse(localStorage.getItem("p360-submissions") || "[]");
        saved.push(entry);
        localStorage.setItem("p360-submissions", JSON.stringify(saved));
      } catch (err) {
        // Ignore storage errors in restricted contexts
      }

      const lines = [
        `Place: ${name}`,
        `Category: ${category}`,
        `Location: ${location}`,
        `About: ${description}`
      ];
      if (maps) lines.push(`Maps: ${maps}`);
      if (submitter) lines.push(`Shared by: ${submitter}`);
      lastSummary = lines.join("\n");

      if (submissionPreview) submissionPreview.textContent = lastSummary;
      if (emailBtn) {
        const subject = `New Place Suggestion: ${name} — Pratapgarh 360°`;
        emailBtn.href = `mailto:gopratapgarh360@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastSummary)}`;
      }
      if (copyStatus) copyStatus.textContent = "";
      if (formView) formView.hidden = true;
      if (successView) successView.hidden = false;
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(lastSummary);
        } else {
          const area = document.createElement("textarea");
          area.value = lastSummary;
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
        }
        if (copyStatus) copyStatus.textContent = "Copied! You can now paste and share it.";
      } catch (err) {
        if (copyStatus) copyStatus.textContent = "Please select and copy the text above.";
      }
    });
  }

  if (submitAnotherBtn) {
    submitAnotherBtn.addEventListener("click", () => {
      if (submitForm) submitForm.reset();
      if (formError) formError.hidden = true;
      if (copyStatus) copyStatus.textContent = "";
      if (successView) successView.hidden = true;
      if (formView) formView.hidden = false;
      const firstInput = document.getElementById("placeName");
      if (firstInput) firstInput.focus();
    });
  }

  // NAVBAR SHADOW ON SCROLL
  const navbar = document.querySelector(".navbar");

  window.addEventListener("scroll", () => {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 24);
    }
  });

});
