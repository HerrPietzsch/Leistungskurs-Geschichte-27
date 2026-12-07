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


/* Werkzeuge für den Leistungskurs: Glücksrad, Timer, Uhr und Gruppengenerator */
(() => {
  if (document.getElementById("lk-tool-toolbar")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <section class="tool-popover" id="lk-tool-popover" aria-label="Kurswerkzeuge" hidden>
      <div class="tool-popover-head">
        <div>
          <p class="tool-eyebrow">Kurswerkzeuge</p>
          <h2 data-tool-title>Glücksrad</h2>
        </div>
        <button class="tool-close" type="button" data-tool-close aria-label="Werkzeug schließen">×</button>
      </div>

      <section class="tool-view" data-tool-view="wheel">
        <label class="tool-label" for="lk-wheel-names">Namen – jeweils eine Person pro Zeile</label>
        <textarea id="lk-wheel-names" data-name-input rows="4" placeholder="Namen hier eintragen"></textarea>
        <div class="wheel-layout">
          <div class="wheel-stage" aria-hidden="true">
            <span class="wheel-pointer"></span>
            <div class="wheel-disc" data-wheel-disc></div>
            <span class="wheel-hub">LK</span>
          </div>
          <p class="wheel-result" data-wheel-result aria-live="polite">Trage Namen ein und starte das Glücksrad.</p>
        </div>
        <div class="tool-actions">
          <button class="tool-action tool-action-secondary" type="button" data-save-names>Namen speichern</button>
          <button class="tool-action" type="button" data-wheel-spin>Glücksrad drehen</button>
        </div>
      </section>

      <section class="tool-view" data-tool-view="timer" hidden>
        <div class="timer-display" data-timer-display aria-live="polite">10:00</div>
        <label class="tool-label" for="lk-timer-minutes">Dauer in Minuten</label>
        <input id="lk-timer-minutes" class="tool-number" data-timer-minutes type="number" min="1" max="180" value="10">
        <div class="tool-actions">
          <button class="tool-action" type="button" data-timer-start>Starten</button>
          <button class="tool-action tool-action-secondary" type="button" data-timer-pause>Pause</button>
          <button class="tool-action tool-action-secondary" type="button" data-timer-reset>Zurücksetzen</button>
        </div>
        <p class="tool-status" data-timer-status aria-live="polite">Bereit</p>
      </section>

      <section class="tool-view" data-tool-view="groups" hidden>
        <label class="tool-label" for="lk-group-names">Namen – jeweils eine Person pro Zeile</label>
        <textarea id="lk-group-names" data-name-input rows="4" placeholder="Namen hier eintragen"></textarea>
        <label class="tool-label" for="lk-group-count">Anzahl der Gruppen</label>
        <input id="lk-group-count" class="tool-number" data-group-count type="number" min="2" max="20" value="4">
        <div class="tool-actions">
          <button class="tool-action tool-action-secondary" type="button" data-save-names>Namen speichern</button>
          <button class="tool-action" type="button" data-groups-generate>Gruppen bilden</button>
        </div>
        <div class="group-results" data-group-results aria-live="polite"></div>
      </section>
    </section>

    <nav class="lk-tool-toolbar" id="lk-tool-toolbar" aria-label="Unterrichtswerkzeuge">
      <button class="lk-tool-button" type="button" data-tool-open="wheel" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">◉</span><span>Glücksrad</span>
      </button>
      <button class="lk-tool-button" type="button" data-tool-open="timer" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">⏱</span><span>Timer</span>
      </button>
      <div class="lk-tool-clock" aria-label="Aktuelle Uhrzeit">
        <span class="lk-tool-icon" aria-hidden="true">◷</span><time data-live-clock>--:--:--</time>
      </div>
      <button class="lk-tool-button" type="button" data-tool-open="groups" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">▦</span><span>Gruppen</span>
      </button>
    </nav>
  `);

  const popover = document.getElementById("lk-tool-popover");
  const title = popover.querySelector("[data-tool-title]");
  const panelNames = { wheel: "Glücksrad", timer: "Timer", groups: "Gruppengenerator" };
  const namesKey = "lk-geschichte-tool-names";
  const nameInputs = [...popover.querySelectorAll("[data-name-input]")];
  const wheel = popover.querySelector("[data-wheel-disc]");
  const wheelResult = popover.querySelector("[data-wheel-result]");
  let wheelRotation = 0;
  let wheelBusy = false;

  const storedNames = () => {
    try {
      const value = JSON.parse(localStorage.getItem(namesKey) || "[]");
      return Array.isArray(value) ? value.filter(name => typeof name === "string") : [];
    } catch { return []; }
  };
  const activeNameInput = () => nameInputs.find(input => !input.closest("[data-tool-view]").hidden) || nameInputs[0];
  const namesFromInput = () => activeNameInput().value.split(/[\n,;]+/).map(name => name.trim()).filter(Boolean);
  const saveNames = () => {
    const names = namesFromInput();
    try { localStorage.setItem(namesKey, JSON.stringify(names)); } catch {}
    nameInputs.forEach(input => { input.value = names.join("\n"); });
    drawWheel(names);
    return names;
  };
  const drawWheel = (names = storedNames()) => {
    const colors = ["#174b4b", "#c48d4b", "#486f82", "#9d5a4f", "#718c70", "#75658a", "#d0ad67", "#3d6471"];
    wheelRotation = 0;
    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";
    if (!names.length) {
      wheel.style.background = "conic-gradient(#e7efed 0 100%)";
      return;
    }
    const slice = 100 / names.length;
    const stops = names.map((_, index) => {
      const start = index * slice;
      const end = (index + 1) * slice;
      return `${colors[index % colors.length]} ${start}% ${end}%`;
    });
    wheel.style.background = `conic-gradient(${stops.join(",")})`;
    requestAnimationFrame(() => { wheel.style.transition = ""; });
  };

  const openTool = tool => {
    const isOpen = !popover.hidden && popover.dataset.activeTool === tool;
    popover.hidden = isOpen;
    document.querySelectorAll("[data-tool-open]").forEach(button => {
      button.setAttribute("aria-expanded", String(!isOpen && button.dataset.toolOpen === tool));
    });
    if (isOpen) return;
    popover.dataset.activeTool = tool;
    title.textContent = panelNames[tool];
    popover.querySelectorAll("[data-tool-view]").forEach(view => { view.hidden = view.dataset.toolView !== tool; });
    if (tool === "wheel" || tool === "groups") {
      const names = storedNames().join("\n");
      nameInputs.forEach(input => { input.value = names; });
      if (tool === "wheel") drawWheel(storedNames());
      if (tool === "groups") popover.querySelector("[data-group-results]").replaceChildren();
    }
  };

  document.querySelectorAll("[data-tool-open]").forEach(button => {
    button.addEventListener("click", () => openTool(button.dataset.toolOpen));
  });
  popover.querySelector("[data-tool-close]").addEventListener("click", () => {
    popover.hidden = true;
    document.querySelectorAll("[data-tool-open]").forEach(button => button.setAttribute("aria-expanded", "false"));
  });
  nameInputs.forEach(input => input.addEventListener("input", () => {
    const names = namesFromInput();
    if (popover.dataset.activeTool === "wheel") drawWheel(names);
  }));
  popover.querySelectorAll("[data-save-names]").forEach(button => {
    button.addEventListener("click", () => {
      const names = saveNames();
      const original = button.textContent;
      button.textContent = names.length ? "Gespeichert" : "Liste geleert";
      window.setTimeout(() => { button.textContent = original; }, 1400);
    });
  });
  popover.querySelector("[data-wheel-spin]").addEventListener("click", event => {
    const names = saveNames();
    if (wheelBusy) return;
    if (!names.length) {
      wheelResult.textContent = "Trage zuerst mindestens zwei Namen ein.";
      return;
    }
    const winner = Math.floor(Math.random() * names.length);
    const slice = 360 / names.length;
    const desired = (360 - (winner + 0.5) * slice + 360) % 360;
    const current = ((wheelRotation % 360) + 360) % 360;
    wheelRotation += 1800 + ((desired - current + 360) % 360);
    wheelBusy = true;
    event.currentTarget.disabled = true;
    wheel.style.transform = `rotate(${wheelRotation}deg)`;
    wheelResult.textContent = "Das Glücksrad dreht sich …";
    window.setTimeout(() => {
      wheelBusy = false;
      event.currentTarget.disabled = false;
      wheelResult.textContent = `Ausgewählt: ${names[winner]}`;
    }, 3300);
  });

  const groupResults = popover.querySelector("[data-group-results]");
  popover.querySelector("[data-groups-generate]").addEventListener("click", () => {
    const names = saveNames();
    if (names.length < 2) {
      groupResults.textContent = "Trage mindestens zwei Namen ein.";
      return;
    }
    const shuffled = [...names];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const desiredGroups = Math.max(2, Math.min(Number(popover.querySelector("[data-group-count]").value) || 2, shuffled.length));
    const groups = Array.from({ length: desiredGroups }, () => []);
    shuffled.forEach((name, index) => groups[index % desiredGroups].push(name));
    const list = document.createElement("ol");
    list.className = "group-list";
    groups.forEach((group, index) => {
      const item = document.createElement("li");
      const heading = document.createElement("strong");
      heading.textContent = `Gruppe ${index + 1}: `;
      item.append(heading, document.createTextNode(group.join(", ")));
      list.append(item);
    });
    groupResults.replaceChildren(list);
  });

  const clock = document.querySelector("[data-live-clock]");
  const updateClock = () => {
    clock.textContent = new Intl.DateTimeFormat("de-DE", {
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).format(new Date());
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  const timerReadout = popover.querySelector("[data-timer-display]");
  const timerMinutes = popover.querySelector("[data-timer-minutes]");
  const timerStatus = popover.querySelector("[data-timer-status]");
  let timerRemaining = 600;
  let timerInterval = null;
  let timerDeadline = 0;
  let timerWasStarted = false;
  const formatSeconds = seconds => {
    const safeSeconds = Math.max(0, seconds);
    return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
  };
  const updateTimer = () => { timerReadout.textContent = formatSeconds(timerRemaining); };
  const stopTimer = () => {
    if (timerInterval) window.clearInterval(timerInterval);
    timerInterval = null;
  };
  const ringTimer = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 880;
      gain.gain.value = 0.08;
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start();
      window.setTimeout(() => { oscillator.stop(); context.close(); }, 600);
    } catch {}
  };
  popover.querySelector("[data-timer-start]").addEventListener("click", () => {
    if (timerInterval) return;
    if (!timerWasStarted || timerRemaining <= 0) {
      const minutes = Math.max(1, Math.min(180, Number(timerMinutes.value) || 10));
      timerRemaining = Math.round(minutes * 60);
      timerWasStarted = true;
    }
    timerDeadline = Date.now() + timerRemaining * 1000;
    timerStatus.textContent = "Läuft";
    timerInterval = window.setInterval(() => {
      timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
      updateTimer();
      if (timerRemaining <= 0) {
        stopTimer();
        timerStatus.textContent = "Zeit abgelaufen";
        ringTimer();
      }
    }, 200);
  });
  popover.querySelector("[data-timer-pause]").addEventListener("click", () => {
    if (!timerInterval) return;
    timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
    stopTimer(); updateTimer(); timerStatus.textContent = "Pausiert";
  });
  popover.querySelector("[data-timer-reset]").addEventListener("click", () => {
    stopTimer();
    const minutes = Math.max(1, Math.min(180, Number(timerMinutes.value) || 10));
    timerRemaining = Math.round(minutes * 60);
    timerWasStarted = false;
    updateTimer(); timerStatus.textContent = "Bereit";
  });
  timerMinutes.addEventListener("input", () => {
    if (timerInterval || timerWasStarted) return;
    timerRemaining = Math.max(1, Number(timerMinutes.value) || 10) * 60;
    updateTimer();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !popover.hidden) {
      popover.hidden = true;
      document.querySelectorAll("[data-tool-open]").forEach(button => button.setAttribute("aria-expanded", "false"));
    }
  });
})();