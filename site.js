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


/* Präsentationswerkzeuge für den Leistungskurs */
(() => {
  if (document.getElementById("lk-tool-toolbar")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <section class="tool-popover" id="lk-tool-popover" aria-label="Kurswerkzeuge" hidden>
      <div class="tool-popover-head">
        <div><p class="tool-eyebrow">Kurswerkzeuge</p><h2 data-tool-title>Glücksrad</h2></div>
        <button class="tool-close" type="button" data-tool-close aria-label="Werkzeug schließen">×</button>
      </div>

      <section class="tool-view" data-tool-view="wheel" hidden>
        <div class="wheel-layout">
          <div class="wheel-stage">
            <canvas class="wheel-canvas" data-wheel-canvas width="1200" height="1200" role="img" aria-label="Farbiges Glücksrad"></canvas>
            <span class="wheel-pointer" aria-hidden="true"></span>
            <span class="wheel-hub" aria-hidden="true">DREHEN</span>
          </div>
          <div class="wheel-controls">
            <label class="tool-label" for="lk-wheel-names">Namen – jeweils eine Person pro Zeile</label>
            <textarea id="lk-wheel-names" data-name-input rows="6" placeholder="Namen hier eintragen"></textarea>
            <p class="wheel-result" data-wheel-result aria-live="polite">Trage Namen ein und starte das Glücksrad.</p>
            <div class="tool-actions">
              <button class="tool-action tool-action-secondary" type="button" data-save-names>Namen speichern</button>
              <button class="tool-action" type="button" data-wheel-spin>Glücksrad drehen</button>
            </div>
          </div>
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

      <section class="tool-view" data-tool-view="clock" hidden>
        <div class="clock-display"><span>Es ist</span><time data-live-clock>--:--:--</time><span>Uhr</span></div>
      </section>

      <section class="tool-view notes-view" data-tool-view="notes" hidden>
        <p class="tool-eyebrow" data-note-slide-title>Notizen zur aktuellen Folie</p>
        <label class="tool-label" for="lk-slide-notes">Gedanken, Fragen und Textbelege</label>
        <textarea id="lk-slide-notes" class="slide-note-area" data-slide-notes rows="8" placeholder="Notizen zu dieser Folie …"></textarea>
        <div class="tool-actions"><button class="tool-action tool-action-secondary" type="button" data-clear-slide-notes>Notizen löschen</button></div>
        <p class="tool-status" data-note-status aria-live="polite">Wird in diesem Browser gespeichert.</p>
      </section>

      <section class="tool-view" data-tool-view="groups" hidden>
        <div class="groups-heading">
          <p class="tool-eyebrow">Zufällige Einteilung</p>
          <p class="groups-intro">Lass die Namen mischen und teile den Kurs neu ein.</p>
        </div>
        <div class="groups-controls">
          <div>
            <label class="tool-label" for="lk-group-names">Namen – jeweils eine Person pro Zeile</label>
            <textarea id="lk-group-names" data-name-input rows="5" placeholder="Namen hier eintragen"></textarea>
          </div>
          <div class="groups-control-row">
            <label class="tool-label" for="lk-group-count">Anzahl der Gruppen</label>
            <input id="lk-group-count" class="tool-number" data-group-count type="number" min="2" max="20" value="4">
          </div>
        </div>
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
      <button class="lk-tool-button" type="button" data-tool-open="clock" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">◷</span><span>Uhr</span>
      </button>
      <button class="lk-tool-button" type="button" data-tool-open="groups" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">▦</span><span>Gruppen</span>
      </button>
      <button class="lk-tool-button" type="button" data-tool-open="notes" aria-expanded="false">
        <span class="lk-tool-icon" aria-hidden="true">✎</span><span>Notizen</span>
      </button>
    </nav>
  `);

  const popover = document.getElementById("lk-tool-popover");
  const title = popover.querySelector("[data-tool-title]");
  const panelNames = { wheel: "Glücksrad", timer: "Timer", clock: "Uhr", groups: "Gruppengenerator", notes: "Foliennotizen" };
  const namesKey = "lk-geschichte-tool-names";
  const nameInputs = [...popover.querySelectorAll("[data-name-input]")];
  const wheel = popover.querySelector("[data-wheel-canvas]");
  const wheelContext = wheel.getContext("2d");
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
  const namesFromInput = () => activeNameInput().value.split(String.fromCharCode(10)).flatMap(line => line.split(/[;,]+/)).map(name => name.trim()).filter(Boolean);
  const saveNames = () => {
    const names = namesFromInput();
    try { localStorage.setItem(namesKey, JSON.stringify(names)); } catch {}
    nameInputs.forEach(input => { input.value = names.join(String.fromCharCode(10)); });
    drawWheel(names);
    return names;
  };
  const drawWheel = (names = storedNames()) => {
    const displayNames = names.length ? names : ["Name", "Name", "Name", "Name", "Name", "Name"];
    const size = wheel.width;
    const center = size / 2;
    const radius = center - 12;
    const slice = Math.PI * 2 / displayNames.length;
    const palette = ["#f44336", "#ff9800", "#ffeb3b", "#39e600", "#3178ff", "#7717e8", "#fb3f83"];
    wheelContext.clearRect(0, 0, size, size);
    wheelContext.save();
    wheelContext.translate(center, center);
    displayNames.forEach((name, index) => {
      const start = -Math.PI / 2 + index * slice;
      const end = start + slice;
      const middle = (start + end) / 2;
      wheelContext.beginPath();
      wheelContext.moveTo(0, 0);
      wheelContext.arc(0, 0, radius, start, end);
      wheelContext.closePath();
      wheelContext.fillStyle = palette[index % palette.length];
      wheelContext.fill();
      wheelContext.strokeStyle = "rgba(255,255,255,.88)";
      wheelContext.lineWidth = 3;
      wheelContext.stroke();

      wheelContext.save();
      wheelContext.rotate(middle);
      wheelContext.translate(radius * 0.66, 0);
      const readableAngle = (middle + Math.PI * 2) % (Math.PI * 2);
      if (readableAngle > Math.PI / 2 && readableAngle < Math.PI * 1.5) wheelContext.rotate(Math.PI);
      const fontSize = Math.max(14, Math.min(25, 460 / displayNames.length));
      wheelContext.font = `700 ${fontSize}px system-ui, sans-serif`;
      wheelContext.textAlign = "center";
      wheelContext.textBaseline = "middle";
      wheelContext.fillStyle = "#132225";
      const label = name.length > 22 ? `${name.slice(0, 20)}…` : name;
      wheelContext.fillText(label, 0, 0, radius * 0.55);
      wheelContext.restore();
    });
    wheelContext.beginPath();
    wheelContext.arc(0, 0, radius * 0.13, 0, Math.PI * 2);
    wheelContext.fillStyle = "#fff";
    wheelContext.fill();
    wheelContext.strokeStyle = "rgba(10,30,30,.18)";
    wheelContext.lineWidth = 4;
    wheelContext.stroke();
    wheelContext.restore();
    wheelRotation = 0;
    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";
    requestAnimationFrame(() => { wheel.style.transition = ""; });
  };

  const closeTool = () => {
    popover.hidden = true;
    document.querySelectorAll("[data-tool-open]").forEach(button => button.setAttribute("aria-expanded", "false"));
  };
  const openTool = tool => {
    const isOpen = !popover.hidden && popover.dataset.activeTool === tool;
    closeTool();
    if (isOpen) return;
    popover.dataset.activeTool = tool;
    title.textContent = panelNames[tool];
    popover.querySelectorAll("[data-tool-view]").forEach(view => { view.hidden = view.dataset.toolView !== tool; });
    popover.hidden = false;
    document.querySelector(`[data-tool-open="${tool}"]`)?.setAttribute("aria-expanded", "true");
    if (tool === "notes") {
      const area = popover.querySelector("[data-slide-notes]");
      const activeSlide = slides.find(slide => slide.classList.contains("active"));
      const slideIndex = Math.max(0, slides.indexOf(activeSlide));
      const key = "lk-geschichte-notizen:" + location.pathname + ":" + slideIndex;
      popover.querySelector("[data-note-slide-title]").textContent = activeSlide?.querySelector("h1,h2,h3")?.textContent.trim() || ("Folie " + (slideIndex + 1));
      try { area.value = localStorage.getItem(key) || ""; } catch { area.value = ""; }
      area.dataset.noteKey = key;
    }
    if (tool === "wheel" || tool === "groups") {
      const names = storedNames().join(String.fromCharCode(10));
      nameInputs.forEach(input => { input.value = names; });
      if (tool === "wheel") drawWheel(storedNames());
      if (tool === "groups") popover.querySelector("[data-group-results]").replaceChildren();
    }
  };

  const noteArea = popover.querySelector("[data-slide-notes]");
  const noteStatus = popover.querySelector("[data-note-status]");
  noteArea.addEventListener("input", () => {
    try { localStorage.setItem(noteArea.dataset.noteKey, noteArea.value); noteStatus.textContent = "Notizen gespeichert."; }
    catch { noteStatus.textContent = "Speichern ist in diesem Browser nicht verfügbar."; }
  });
  popover.querySelector("[data-clear-slide-notes]").addEventListener("click", () => {
    noteArea.value = "";
    try { localStorage.removeItem(noteArea.dataset.noteKey); noteStatus.textContent = "Notizen gelöscht."; }
    catch { noteStatus.textContent = "Notizen konnten nicht gelöscht werden."; }
  });

  document.querySelectorAll("[data-tool-open]").forEach(button => {
    button.addEventListener("click", () => openTool(button.dataset.toolOpen));
  });
  popover.querySelector("[data-tool-close]").addEventListener("click", closeTool);
  nameInputs.forEach(input => input.addEventListener("input", () => {
    if (popover.dataset.activeTool === "wheel") drawWheel(namesFromInput());
  }));
  popover.querySelectorAll("[data-save-names]").forEach(button => {
    button.addEventListener("click", () => {
      const names = saveNames();
      const original = button.textContent;
      button.textContent = names.length ? "Gespeichert" : "Liste geleert";
      window.setTimeout(() => { button.textContent = original; }, 1400);
    });
  });
  const createWheelAudio = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      const audio = new AudioContextClass();
      audio.resume?.().catch(() => {});
      const tone = (frequency, duration = 0.04, volume = 0.055, delay = 0) => {
        try {
          const oscillator = audio.createOscillator();
          const gain = audio.createGain();
          const start = audio.currentTime + delay;
          oscillator.type = "square";
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(volume, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
          oscillator.connect(gain);
          gain.connect(audio.destination);
          oscillator.start(start);
          oscillator.stop(start + duration);
        } catch {}
      };
      const applause = () => {
        const sampleDuration = 0.075;
        const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * sampleDuration), audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const fade = 1 - i / samples.length;
          samples[i] = (Math.random() * 2 - 1) * fade * fade;
        }
        const master = audio.createGain();
        master.gain.value = 0.28;
        master.connect(audio.destination);
        for (let pair = 0; pair < 42; pair++) {
          const moment = audio.currentTime + 0.08 + Math.random() * 2.05;
          [0, 0.055 + Math.random() * 0.04].forEach(delay => {
            const clap = audio.createBufferSource();
            const filter = audio.createBiquadFilter();
            const volume = audio.createGain();
            clap.buffer = buffer;
            filter.type = "bandpass";
            filter.frequency.value = 950 + Math.random() * 2100;
            filter.Q.value = 0.8;
            volume.gain.value = 0.13 + Math.random() * 0.18;
            clap.connect(filter);
            filter.connect(volume);
            volume.connect(master);
            clap.start(moment + delay);
          });
        }
      };
      return {
        tick(progress, index) {
          const pitch = Math.max(390, 1050 - progress * 560 + (index % 2) * 55);
          tone(pitch, 0.032, 0.045);
        },
        winner() {
          [784, 988, 1175, 1568].forEach((pitch, index) => tone(pitch, 0.12, 0.065, index * 0.1));
          applause();
          window.setTimeout(() => audio.close?.().catch(() => {}), 3000);
        }
      };
    } catch { return null; }
  };

  popover.querySelector("[data-wheel-spin]").addEventListener("click", event => {
    const spinButton = event.currentTarget;
    const names = saveNames();
    if (wheelBusy) return;
    if (names.length < 2) {
      wheelResult.textContent = "Trage mindestens zwei Namen ein.";
      return;
    }

    const winner = Math.floor(Math.random() * names.length);
    const sliceDegrees = 360 / names.length;
    const middleRadians = -Math.PI / 2 + (winner + 0.5) * (Math.PI * 2 / names.length);
    const desiredRotation = ((-middleRadians * 180 / Math.PI) % 360 + 360) % 360;
    const startRotation = wheelRotation;
    const currentRotation = ((startRotation % 360) + 360) % 360;
    const totalRotation = 360 * 7 + ((desiredRotation - currentRotation + 360) % 360);
    const finalRotation = startRotation + totalRotation;
    const pointerPhase = 90 % sliceDegrees;
    let lastBoundary = Math.floor((startRotation - pointerPhase) / sliceDegrees);
    let frameStart = null;
    let tickIndex = 0;
    const duration = 7200;
    const sound = createWheelAudio();

    wheelBusy = true;
    spinButton.disabled = true;
    wheelResult.textContent = "Das Glücksrad dreht sich …";

    const animateSpin = timestamp => {
      if (frameStart === null) frameStart = timestamp;
      const progress = Math.min(1, (timestamp - frameStart) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const angle = startRotation + totalRotation * eased;
      wheel.style.transform = `rotate(${angle}deg)`;

      const boundary = Math.floor((angle - pointerPhase) / sliceDegrees);
      while (boundary > lastBoundary) {
        sound?.tick(progress, tickIndex);
        tickIndex += 1;
        lastBoundary += 1;
      }

      if (progress < 1) {
        window.requestAnimationFrame(animateSpin);
        return;
      }

      wheelRotation = finalRotation;
      sound?.winner();
      wheelBusy = false;
      spinButton.disabled = false;
      wheelResult.textContent = `Ausgewählt: ${names[winner]}`;
    };

    window.requestAnimationFrame(animateSpin);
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
    const cards = document.createElement("div");
    cards.className = "group-cards";
    groups.forEach((group, index) => {
      const card = document.createElement("article");
      card.className = "group-card";
      card.style.setProperty("--card-delay", `${index * 110}ms`);
      const heading = document.createElement("h3");
      heading.textContent = `Gruppe ${index + 1}`;
      const members = document.createElement("ul");
      group.forEach(name => {
        const member = document.createElement("li");
        member.textContent = name;
        members.append(member);
      });
      card.append(heading, members);
      cards.append(card);
    });
    groupResults.replaceChildren(cards);
  });

  const clock = popover.querySelector("[data-live-clock]");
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

  document.querySelectorAll("[data-present-start], [data-present-stop]").forEach(button => {
    button.addEventListener("click", closeTool);
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.body.classList.contains("is-presenting")) closeTool();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !popover.hidden) closeTool();
  });
})();