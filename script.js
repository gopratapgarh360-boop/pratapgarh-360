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

  // LIVE SEARCH AND CATEGORY FILTERS
  const searchInput = document.getElementById("citySearchInput");
  const searchStatus = document.getElementById("searchStatus");
  const searchEmptyState = document.getElementById("searchEmptyState");
  const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
  let activeFilter = "all";

  if (searchStatus) {
    const applySearchAndFilter = () => {
      const query = searchInput.value.trim().toLowerCase();
      let count = 0;

      document.querySelectorAll(".guide-card").forEach(card => {
        const sectionId = card.closest(".guide-section")?.id;
        const categoryMatch = activeFilter === "all" || sectionId === activeFilter;
        const textMatch = !query || card.textContent.toLowerCase().includes(query);
        const match = categoryMatch && textMatch;
        card.style.display = match ? "" : "none";
        if (match) count++;
      });

      document.querySelectorAll(".guide-section").forEach(section => {
        const cards = section.querySelectorAll(".guide-card");
        if (cards.length === 0) {
          section.style.display = "";
          return;
        }
        const visible = Array.from(cards).some(
          card => card.style.display !== "none"
        );
        section.style.display = visible ? "" : "none";
      });

      const isFiltering = Boolean(query) || activeFilter !== "all";
      searchStatus.textContent = !isFiltering
        ? "Explore places, food and shopping."
        : count + " result(s) found.";
      if (searchEmptyState) searchEmptyState.hidden = !isFiltering || count > 0;
    };

    if (searchInput) searchInput.addEventListener("input", applySearchAndFilter);
    filterButtons.forEach(button => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        filterButtons.forEach(chip => {
          const selected = chip === button;
          chip.classList.toggle("active", selected);
          chip.setAttribute("aria-pressed", String(selected));
        });
        applySearchAndFilter();
      });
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

    window.addEventListener("resize", () => {
      track.scrollTo({ left: current * track.clientWidth, behavior: "auto" });
    }, { passive: true });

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

  // FULLSCREEN PHOTO LIGHTBOX
  const lightbox = document.getElementById("photoLightbox");
  const lightboxDialog = lightbox?.querySelector(".lightbox-dialog");
  const lightboxImage = lightbox?.querySelector(".lightbox-image");
  const lightboxCaption = lightbox?.querySelector(".lightbox-caption");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  const lightboxPrev = lightbox?.querySelector(".lightbox-prev");
  const lightboxNext = lightbox?.querySelector(".lightbox-next");
  const galleryImages = Array.from(document.querySelectorAll(".guide-card img"));
  let lightboxIndex = 0;
  let previousPhotoTrigger = null;
  let swipeStartX = null;

  const showLightboxPhoto = (index) => {
    if (!galleryImages.length || !lightboxImage) return;
    lightboxIndex = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[lightboxIndex];
    lightboxImage.src = source.currentSrc || source.src;
    lightboxImage.alt = source.alt;
    if (lightboxCaption) {
      lightboxCaption.textContent = `${source.alt} · ${lightboxIndex + 1} of ${galleryImages.length}`;
    }
  };

  const openLightbox = (image) => {
    if (!lightbox) return;
    previousPhotoTrigger = image;
    showLightboxPhoto(galleryImages.indexOf(image));
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (lightboxDialog) lightboxDialog.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (previousPhotoTrigger) previousPhotoTrigger.focus();
  };

  galleryImages.forEach((image, index) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `View photo: ${image.alt}`);
    image.addEventListener("click", () => openLightbox(image));
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
    image.dataset.galleryIndex = String(index);
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => showLightboxPhoto(lightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => showLightboxPhoto(lightboxIndex + 1));
  if (lightbox) {
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox();
    });
  }
  if (lightboxDialog) {
    lightboxDialog.addEventListener("touchstart", event => {
      swipeStartX = event.changedTouches[0]?.clientX ?? null;
    }, { passive: true });
    lightboxDialog.addEventListener("touchend", event => {
      if (swipeStartX === null) return;
      const delta = event.changedTouches[0].clientX - swipeStartX;
      if (Math.abs(delta) > 45) showLightboxPhoto(lightboxIndex + (delta < 0 ? 1 : -1));
      swipeStartX = null;
    }, { passive: true });
  }
  document.addEventListener("keydown", event => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showLightboxPhoto(lightboxIndex - 1);
    if (event.key === "ArrowRight") showLightboxPhoto(lightboxIndex + 1);
  });

  // SUBMIT A PLACE MODAL
  const openSubmitBtns = Array.from(document.querySelectorAll(".js-open-submit"));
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
  let lastSubmitTrigger = null;

  const openModal = (event) => {
    if (!submitModal) return;
    lastSubmitTrigger = event?.currentTarget || openSubmitBtns[0];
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
    if (lastSubmitTrigger) lastSubmitTrigger.focus();
  };

  openSubmitBtns.forEach(button => button.addEventListener("click", openModal));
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
