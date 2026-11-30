(() => {
  const menuButton = document.querySelector("[data-menu-toggle]");
  const sidebar = document.getElementById("siteNav");
  if (menuButton && sidebar) {
    menuButton.addEventListener("click", () => {
      const willOpen = sidebar.hidden;
      sidebar.hidden = !willOpen;
      menuButton.setAttribute("aria-expanded", String(willOpen));
    });
  }

  const slides = [...document.querySelectorAll(".lesson-step")];
  const startButton = document.querySelector("[data-present-start]");
  const controls = document.querySelector("[data-present-controls]");
  const progress = document.querySelector("[data-progress]");
  const progressFill = document.querySelector("[data-progress-fill]");
  const count = document.querySelector("[data-slide-count]");
  if (!slides.length || !startButton || !controls || !progress) return;

  let current = 0;
  const render = () => {
    slides.forEach((slide, index) => slide.classList.toggle("active", index === current));
    if (count) count.textContent = `${current + 1} / ${slides.length}`;
    if (progressFill) progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;
    const previous = document.querySelector("[data-slide-previous]");
    const next = document.querySelector("[data-slide-next]");
    if (previous) previous.disabled = current === 0;
    if (next) next.disabled = current === slides.length - 1;
  };
  const stop = () => {
    document.body.classList.remove("is-presenting");
    controls.hidden = true;
    progress.hidden = true;
    slides.forEach(slide => slide.classList.remove("active"));
    if (document.fullscreenElement) Promise.resolve(document.exitFullscreen?.()).catch(() => {});
  };
  startButton.addEventListener("click", () => {
    current = 0;
    document.body.classList.add("is-presenting");
    Promise.resolve(document.documentElement.requestFullscreen?.()).catch(() => {});
    controls.hidden = false;
    progress.hidden = false;
    render();
  });
  document.querySelector("[data-slide-previous]")?.addEventListener("click", () => {
    if (current > 0) { current -= 1; render(); }
  });
  document.querySelector("[data-slide-next]")?.addEventListener("click", () => {
    if (current < slides.length - 1) { current += 1; render(); }
  });
  document.querySelector("[data-present-stop]")?.addEventListener("click", stop);
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("is-presenting")) {
      document.body.classList.remove("is-presenting");
      controls.hidden = true;
      progress.hidden = true;
      slides.forEach(slide => slide.classList.remove("active"));
    }
  });
  document.addEventListener("keydown", event => {
    if (!document.body.classList.contains("is-presenting")) return;
    if (event.key === "Escape") stop();
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      if (current < slides.length - 1) { current += 1; render(); }
    }
    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      if (current > 0) { current -= 1; render(); }
    }
  });
})();
