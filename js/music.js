/**
 * Optional music player for Malika's birthday garden.
 * - Never autoplays; starts only on user click.
 * - Supports local Arijit Singh tracks configured in js/config.js.
 * - Includes an explicit Mute / Unmute toggle alongside Play / Pause.
 * - When no local audio file is configured yet, provides a gentle Web Audio
 *   pastel chime fallback so controls remain testable without copyrighted files.
 */

export function createMusicPlayer({ playBtn, muteBtn, label, playlist }) {
  const tracks = (playlist || []).filter((t) => t && t.src);
  let index = 0;
  let audio = null;
  let usingFallback = tracks.length === 0;
  let isPlaying = false;
  let isMuted = false;

  // Soft Web Audio music-box chime fallback (only used if playlist is empty)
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
      if (!isPlaying || !ac || !masterGain) return;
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

  if (usingFallback) {
    setLabel("Arijit Singh · Chime");
    playBtn.title = "Optional soft chime (add Arijit Singh MP3s in assets/music/ & js/config.js)";
  } else {
    audio = new Audio();
    audio.preload = "none";
    audio.src = tracks[0].src;
    setLabel(tracks[0].title || "Play music");
    playBtn.title = "Play or pause music";

    audio.addEventListener("error", () => {
      usingFallback = true;
      isPlaying = false;
      setLabel("Arijit Singh · Chime");
      updateUI();
    });

    audio.addEventListener("ended", () => {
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

  playBtn.addEventListener("click", async () => {
    if (usingFallback) {
      if (!isPlaying) {
        isPlaying = startChime();
        setLabel(isPlaying ? "Soft chime playing" : "Audio unavailable");
      } else {
        isPlaying = false;
        stopChime();
        setLabel("Arijit Singh · Chime");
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
  });

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      if (audio) audio.muted = isMuted;
      if (masterGain && ac) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.08, ac.currentTime, 0.05);
      }
      updateUI();
    });
  }

  updateUI();

  return {
    pause() {
      isPlaying = false;
      if (audio && !audio.paused) audio.pause();
      stopChime();
      updateUI();
    }
  };
}
