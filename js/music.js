/**
 * Shared optional music player for Malika's birthday garden.
 * - Never autoplays uninvited; starts only from user interaction.
 * - Supports local Arijit Singh tracks configured in js/config.js (with soft Web Audio chime fallback).
 * - Cleanly switches to a dedicated finale track (assets/music/final-surprise.mp3) on the final page,
 *   stopping/pausing any previous track first so two songs never play simultaneously.
 * - Prevents duplicate Audio instances or overlapping playback on repeated clicks/navigation.
 */

export function createMusicPlayer({ playBtn, secondaryPlayBtn, secondaryLabel, muteBtn, label, playlist }) {
  const tracks = (playlist || []).filter((t) => t && t.src);
  let index = 0;
  let audio = null;
  let finaleAudio = null;
  let inFinale = false;
  let finaleTitle = "Final surprise song";
  let usingFallback = tracks.length === 0;
  let isPlaying = false;
  let isMuted = false;
  let playLock = false;

  // Soft Web Audio music-box chime fallback (when playlist is empty on earlier pages)
  let ac = null;
  let masterGain = null;
  let chimeTimer = 0;
  let step = 0;
  const CHIME_NOTES = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99];

  function setLabel(text) {
    if (label) label.textContent = text;
  }

  function updateUI() {
    playBtn.classList.toggle("is-playing", isPlaying);
    playBtn.setAttribute("aria-pressed", String(isPlaying));
    if (secondaryPlayBtn) {
      secondaryPlayBtn.classList.toggle("is-playing", isPlaying);
      secondaryPlayBtn.setAttribute("aria-pressed", String(isPlaying));
    }
    if (secondaryLabel) {
      secondaryLabel.textContent = isPlaying ? "Pause song" : "Play song";
    }
    if (muteBtn) {
      muteBtn.classList.toggle("is-muted", isMuted);
      muteBtn.setAttribute("aria-pressed", String(isMuted));
      muteBtn.setAttribute("aria-label", isMuted ? "Unmute music" : "Mute music");
      muteBtn.title = isMuted ? "Unmute" : "Mute";
    }
  }

  function startChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ac) {
      ac = new AudioCtx();
      masterGain = ac.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.08;
      masterGain.connect(ac.destination);
    }
    if (ac.state === "suspended") {
      ac.resume().catch(() => {});
    }
    clearInterval(chimeTimer);
    const playNote = () => {
      if (!isPlaying || inFinale || !ac || !masterGain) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(CHIME_NOTES[step % CHIME_NOTES.length], now);
      step++;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      osc.connect(env);
      env.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    };
    playNote();
    chimeTimer = setInterval(playNote, 920);
    return true;
  }

  function stopChime() {
    clearInterval(chimeTimer);
    chimeTimer = 0;
  }

  function stopMainAudio() {
    stopChime();
    if (audio && !audio.paused) {
      audio.pause();
    }
  }

  function stopFinaleAudio(resetTime = false) {
    if (finaleAudio) {
      if (!finaleAudio.paused) finaleAudio.pause();
      if (resetTime) {
        try {
          finaleAudio.currentTime = 0;
        } catch {
          // ignore if metadata not loaded yet
        }
      }
    }
  }

  if (usingFallback) {
    setLabel("Song");
    playBtn.title = "Optional soft chime (add Arijit Singh MP3s in assets/music/ & js/config.js)";
  } else {
    audio = new Audio();
    audio.preload = "none";
    audio.src = tracks[0].src;
    setLabel(tracks[0].title || "Play music");
    playBtn.title = "Play or pause music";

    audio.addEventListener("error", () => {
      usingFallback = true;
      if (!inFinale) {
        isPlaying = false;
        setLabel("Song");
        updateUI();
      }
    });

    audio.addEventListener("ended", () => {
      if (inFinale) return;
      if (tracks.length < 2) {
        isPlaying = false;
        setLabel(tracks[0].title || "Play music");
        updateUI();
        return;
      }
      index = (index + 1) % tracks.length;
      audio.src = tracks[index].src;
      audio.muted = isMuted;
      audio.play().catch(() => {});
      setLabel(tracks[index].title || "Playing");
    });
  }

  async function toggle() {
    if (playLock) return;
    playLock = true;
    try {
      if (inFinale && finaleAudio) {
        stopMainAudio();
        if (finaleAudio.paused) {
          finaleAudio.muted = isMuted;
          try {
            await finaleAudio.play();
            isPlaying = true;
            setLabel(finaleTitle);
          } catch {
            isPlaying = false;
            setLabel("Tap to play song");
          }
        } else {
          finaleAudio.pause();
          isPlaying = false;
          setLabel("Play final song");
        }
        updateUI();
        return;
      }

      stopFinaleAudio();
      if (usingFallback) {
        if (!isPlaying) {
          isPlaying = startChime();
          setLabel(isPlaying ? "Soft chime playing" : "Audio unavailable");
        } else {
          isPlaying = false;
          stopChime();
          setLabel("Song");
        }
        updateUI();
        return;
      }

      if (!audio) return;
      if (audio.paused) {
        try {
          audio.muted = isMuted;
          await audio.play();
          isPlaying = true;
          setLabel(tracks[index].title || "Playing");
        } catch {
          isPlaying = false;
          setLabel("Tap again to play");
        }
      } else {
        audio.pause();
        isPlaying = false;
        setLabel(tracks[index].title || "Paused");
      }
      updateUI();
    } finally {
      playLock = false;
    }
  }

  playBtn.addEventListener("click", toggle);
  if (secondaryPlayBtn) {
    secondaryPlayBtn.addEventListener("click", toggle);
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      if (audio) audio.muted = isMuted;
      if (finaleAudio) finaleAudio.muted = isMuted;
      if (masterGain && ac) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.08, ac.currentTime, 0.05);
      }
      updateUI();
    });
  }

  updateUI();

  return {
    async enterFinale({ src, title = "Final surprise song" }) {
      const wasPlaying = isPlaying;
      stopMainAudio();
      inFinale = true;
      finaleTitle = title;

      if (!finaleAudio) {
        finaleAudio = new Audio();
        finaleAudio.preload = "auto";
        finaleAudio.loop = true;
        finaleAudio.src = src;
        finaleAudio.addEventListener("error", () => {
          isPlaying = false;
          setLabel("Audio unavailable");
          updateUI();
        });
      } else if (finaleAudio.getAttribute("data-src") !== src) {
        finaleAudio.src = src;
      }
      finaleAudio.setAttribute("data-src", src);
      finaleAudio.muted = isMuted;

      if (wasPlaying) {
        try {
          await finaleAudio.play();
          isPlaying = true;
          setLabel(finaleTitle);
        } catch {
          isPlaying = false;
          setLabel("Play final song");
        }
      } else {
        isPlaying = false;
        setLabel("Play final song");
      }
      updateUI();
    },

    exitFinale() {
      stopFinaleAudio(true);
      inFinale = false;
      isPlaying = false;
      setLabel(usingFallback ? "Song" : tracks[index].title || "Play music");
      updateUI();
    },

    pause() {
      isPlaying = false;
      stopMainAudio();
      stopFinaleAudio(false);
      updateUI();
    }
  };
}
