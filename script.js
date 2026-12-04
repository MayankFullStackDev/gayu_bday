(() => {
  "use strict";

  const opening = document.getElementById("opening");
  const openButton = document.getElementById("openSurprise");
  const birthdayWorld = document.getElementById("birthdayWorld");
  const musicPlayer = document.getElementById("musicPlayer");
  const audio = document.getElementById("birthdayMusic");
  const playButton = document.getElementById("playMusic");
  const muteButton = document.getElementById("muteMusic");
  const musicState = document.getElementById("musicState");
  const envelope = document.getElementById("envelope");
  const envelopeHint = document.getElementById("envelopeHint");
  const replayButton = document.getElementById("replayButton");
  const confettiLayer = document.getElementById("confettiLayer");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let worldIsOpen = false;
  let audioIsPlaying = false;

  function populateDecorations() {
    const starField = document.getElementById("starField");
    const petalField = document.getElementById("petalField");
    for (let index = 0; index < 38; index += 1) {
      const star = document.createElement("span");
      star.className = "star-dot";
      star.textContent = index % 4 === 0 ? "✧" : "·";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty("--duration", `${2.5 + Math.random() * 4}s`);
      star.style.setProperty("--delay", `${Math.random() * -5}s`);
      star.style.fontSize = `${8 + Math.random() * 10}px`;
      starField.appendChild(star);
    }

    for (let index = 0; index < 12; index += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty("--duration", `${14 + Math.random() * 13}s`);
      petal.style.setProperty("--delay", `${Math.random() * -25}s`);
      petal.style.transform = `scale(${0.65 + Math.random() * 0.8})`;
      petalField.appendChild(petal);
    }
  }

  function celebrate(count = 72) {
    if (prefersReducedMotion) return;
    const palette = ["#e8a8bf", "#cfb8e4", "#f4d7a8", "#fff4ed", "#d88da9", "#c5b5df"];
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.setProperty("--left", `${Math.random() * 100}%`);
      piece.style.setProperty("--size", `${5 + Math.random() * 7}px`);
      piece.style.setProperty("--color", palette[Math.floor(Math.random() * palette.length)]);
      piece.style.setProperty("--duration", `${2.8 + Math.random() * 2.3}s`);
      piece.style.setProperty("--delay", `${Math.random() * 0.7}s`);
      piece.style.setProperty("--drift", `${Math.round(Math.random() * 180 - 90)}px`);
      piece.style.setProperty("--spin", `${Math.round(Math.random() * 900 - 450)}deg`);
      fragment.appendChild(piece);
    }
    confettiLayer.replaceChildren(fragment);
    window.setTimeout(() => confettiLayer.replaceChildren(), 6000);
  }

  function showPlaying(isPlaying) {
    audioIsPlaying = isPlaying;
    musicPlayer.classList.toggle("is-playing", isPlaying);
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
    playButton.querySelector(".music-player__play-icon").textContent = isPlaying ? "Ⅱ" : "▶";
    musicState.textContent = isPlaying ? "playing softly for you" : "paused for a little moment";
  }

  async function startMusic() {
    try {
      await audio.play();
      showPlaying(true);
    } catch (error) {
      showPlaying(false);
      musicState.textContent = "tap play when you're ready";
    }
  }

  openButton.addEventListener("click", () => {
    if (worldIsOpen) return;
    worldIsOpen = true;
    opening.classList.add("is-closing");
    birthdayWorld.inert = false;
    birthdayWorld.classList.add("is-visible");
    musicPlayer.classList.remove("is-hidden");
    startMusic();
    celebrate(92);
    window.setTimeout(() => {
      opening.hidden = true;
      document.getElementById("home").scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }, 1000);
  });

  playButton.addEventListener("click", () => {
    if (audioIsPlaying) {
      audio.pause();
      showPlaying(false);
    } else {
      startMusic();
    }
  });

  muteButton.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteButton.setAttribute("aria-pressed", String(audio.muted));
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
    muteButton.textContent = audio.muted ? "♩̸" : "♫";
    musicState.textContent = audio.muted ? "quiet, but still here" : audioIsPlaying ? "playing softly for you" : "paused for a little moment";
  });

  audio.addEventListener("error", () => {
    showPlaying(false);
    musicState.textContent = "music couldn't be loaded";
  });
  audio.addEventListener("pause", () => {
    if (!audio.ended) showPlaying(false);
  });
  audio.addEventListener("play", () => showPlaying(true));

  envelope.addEventListener("click", () => {
    const isOpen = envelope.classList.toggle("is-open");
    envelope.setAttribute("aria-expanded", String(isOpen));
    envelopeHint.textContent = isOpen ? "tap to fold your letter away" : "tap to open your letter";
    if (isOpen) celebrate(32);
  });

  replayButton.addEventListener("click", () => {
    envelope.classList.remove("is-open");
    envelope.setAttribute("aria-expanded", "false");
    envelopeHint.textContent = "tap to open your letter";
    audio.pause();
    audio.currentTime = 0;
    showPlaying(false);
    opening.hidden = false;
    opening.classList.remove("is-closing");
    birthdayWorld.classList.remove("is-visible");
    birthdayWorld.inert = true;
    musicPlayer.classList.add("is-hidden");
    worldIsOpen = false;
    confettiLayer.replaceChildren();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
  populateDecorations();
})();
