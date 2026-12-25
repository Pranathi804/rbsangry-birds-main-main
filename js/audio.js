// Procedural Web Audio Music & SFX Synthesizer (zero external audio files required)
window.SoundFX = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let muted = false;
  let musicEnabled = true;
  let lastStretchTick = 0;

  let currentMusicKey = null;
  let musicTimer = null;
  let stepIndex = 0;

  // Musical scales & stage tracks (10 stage themes + menu + boss)
  const MUSIC_TRACKS = {
    menu: {
      bpm: 118,
      wave: "triangle",
      bassWave: "sine",
      melody: [523.25, 0, 659.25, 783.99, 659.25, 0, 783.99, 1046.5, 880, 783.99, 659.25, 0, 587.33, 659.25, 523.25, 0],
      bass: [130.81, 130.81, 196.0, 130.81, 164.81, 164.81, 196.0, 164.81, 174.61, 174.61, 146.83, 146.83, 196.0, 196.0, 130.81, 196.0]
    },
    stage1: {
      bpm: 116,
      wave: "triangle",
      bassWave: "triangle",
      melody: [523.25, 587.33, 659.25, 0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 880, 783.99, 0, 659.25, 0],
      bass: [130.81, 0, 196.0, 0, 164.81, 0, 196.0, 0, 174.61, 0, 130.81, 0, 196.0, 0, 130.81, 0]
    },
    stage2: {
      bpm: 102,
      wave: "sine",
      bassWave: "sine",
      melody: [659.25, 0, 783.99, 987.77, 880, 0, 783.99, 659.25, 587.33, 0, 659.25, 783.99, 659.25, 0, 493.88, 0],
      bass: [164.81, 0, 123.47, 0, 146.83, 0, 196.0, 0, 130.81, 0, 164.81, 0, 123.47, 0, 164.81, 0]
    },
    stage3: {
      bpm: 122,
      wave: "sawtooth",
      bassWave: "triangle",
      melody: [440, 466.16, 554.37, 0, 659.25, 554.37, 466.16, 440, 554.37, 587.33, 659.25, 0, 554.37, 466.16, 440, 0],
      bass: [110, 110, 164.81, 110, 116.54, 116.54, 164.81, 110, 146.83, 146.83, 110, 110, 164.81, 116.54, 110, 0]
    },
    stage4: {
      bpm: 108,
      wave: "sine",
      bassWave: "sawtooth",
      melody: [440, 0, 523.25, 493.88, 440, 0, 392.0, 415.3, 440, 523.25, 659.25, 0, 622.25, 523.25, 440, 0],
      bass: [110, 0, 130.81, 0, 110, 0, 98.0, 0, 110, 0, 164.81, 0, 155.56, 0, 110, 0]
    },
    stage5: {
      bpm: 112,
      wave: "triangle",
      bassWave: "sine",
      melody: [587.33, 659.25, 783.99, 0, 880, 783.99, 659.25, 0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
      bass: [146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0, 174.61, 0, 130.81, 0, 196.0, 0, 146.83, 0]
    },
    stage6: {
      bpm: 132,
      wave: "sawtooth",
      bassWave: "sawtooth",
      melody: [329.63, 329.63, 392.0, 440, 329.63, 0, 493.88, 440, 392.0, 329.63, 293.66, 329.63, 392.0, 440, 493.88, 0],
      bass: [82.41, 82.41, 82.41, 110, 82.41, 82.41, 123.47, 110, 98.0, 98.0, 73.42, 82.41, 98.0, 110, 123.47, 82.41]
    },
    stage7: {
      bpm: 124,
      wave: "triangle",
      bassWave: "sine",
      melody: [659.25, 783.99, 987.77, 0, 1046.5, 987.77, 783.99, 659.25, 783.99, 880, 987.77, 1174.66, 987.77, 0, 783.99, 0],
      bass: [164.81, 0, 196.0, 0, 130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0, 123.47, 0, 164.81, 0]
    },
    stage8: {
      bpm: 128,
      wave: "square",
      bassWave: "sawtooth",
      melody: [440, 0, 523.25, 659.25, 0, 523.25, 783.99, 659.25, 440, 523.25, 659.25, 880, 783.99, 659.25, 523.25, 0],
      bass: [110, 110, 110, 110, 130.81, 130.81, 130.81, 130.81, 98.0, 98.0, 98.0, 98.0, 164.81, 164.81, 146.83, 130.81]
    },
    stage9: {
      bpm: 106,
      wave: "sine",
      bassWave: "triangle",
      melody: [783.99, 0, 932.33, 1046.5, 0, 932.33, 783.99, 698.46, 587.33, 0, 698.46, 783.99, 932.33, 0, 783.99, 0],
      bass: [196.0, 0, 155.56, 0, 174.61, 0, 146.83, 0, 130.81, 0, 174.61, 0, 155.56, 0, 196.0, 0]
    },
    stage10: {
      bpm: 130,
      wave: "sawtooth",
      bassWave: "sawtooth",
      melody: [440, 659.25, 880, 783.99, 659.25, 523.25, 587.33, 659.25, 440, 659.25, 987.77, 880, 783.99, 659.25, 587.33, 523.25],
      bass: [110, 110, 164.81, 110, 130.81, 130.81, 146.83, 164.81, 110, 110, 196.0, 110, 146.83, 130.81, 123.47, 110]
    },
    boss: {
      bpm: 144,
      wave: "sawtooth",
      bassWave: "square",
      melody: [329.63, 0, 392.0, 349.23, 329.63, 440, 392.0, 311.13, 329.63, 493.88, 440, 392.0, 523.25, 493.88, 440, 392.0],
      bass: [82.41, 82.41, 98.0, 82.41, 82.41, 110, 98.0, 77.78, 82.41, 123.47, 110, 98.0, 130.81, 123.47, 110, 98.0]
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 1;
      musicGain.gain.value = musicEnabled ? 0.24 : 0;
      sfxGain.gain.value = 0.85;
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlockAudio() {
    ensureCtx();
  }

  function tone(freqStart, freqEnd, duration, type = "sine", gainVal = 0.18, delay = 0, targetBus = "sfx") {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(targetBus === "music" ? musicGain : sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, filterFreq = 800, gainVal = 0.2, delay = 0, targetBus = "sfx") {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const sampleCount = Math.max(128, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;

    const gain = ac.createGain();
    const now = ac.currentTime + delay;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(targetBus === "music" ? musicGain : sfxGain);
    src.start(now);
  }

  function tickMusic() {
    if (muted || !musicEnabled || !currentMusicKey) return;
    const track = MUSIC_TRACKS[currentMusicKey] || MUSIC_TRACKS.stage1;
    const ac = ensureCtx();
    if (!ac || ac.state !== "running") return;

    const idx = stepIndex % track.melody.length;
    const mel = track.melody[idx];
    const bas = track.bass[idx];
    const stepDur = (60 / track.bpm) * 0.5;

    if (mel > 0) {
      tone(mel, mel * 0.996, stepDur * 0.85, track.wave, 0.22, 0, "music");
    }
    if (bas > 0) {
      tone(bas, bas, stepDur * 0.9, track.bassWave, 0.26, 0, "music");
    }
    // Light percussion groove
    if (idx % 4 === 0) {
      tone(110, 42, 0.09, "sine", 0.34, 0, "music");
    } else if (idx % 4 === 2) {
      noise(0.06, 2200, 0.12, 0, "music");
    } else {
      noise(0.03, 5500, 0.05, 0, "music");
    }

    stepIndex++;
  }

  function playMusic(key) {
    if (currentMusicKey === key && musicTimer) return;
    currentMusicKey = key;
    stepIndex = 0;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    const track = MUSIC_TRACKS[key] || MUSIC_TRACKS.stage1;
    const intervalMs = Math.round(((60 / track.bpm) * 0.5) * 1000);

    // Smooth fade transition
    if (ctx && musicGain) {
      const now = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(musicGain.gain.value, now);
      musicGain.gain.linearRampToValueAtTime(0.02, now + 0.12);
      musicGain.gain.linearRampToValueAtTime(musicEnabled ? 0.24 : 0, now + 0.45);
    }

    musicTimer = setInterval(tickMusic, intervalMs);
  }

  function stopMusic() {
    currentMusicKey = null;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    unlockAudio,
    playMusic,
    stopMusic,
    isMuted: () => muted,
    isMusicEnabled: () => musicEnabled,
    toggleMute() {
      muted = !muted;
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.04);
      }
      return muted;
    },
    toggleMusic() {
      musicEnabled = !musicEnabled;
      if (ctx && musicGain) {
        musicGain.gain.setTargetAtTime(musicEnabled ? 0.24 : 0, ctx.currentTime, 0.08);
      }
      return musicEnabled;
    },
    uiClick() {
      tone(520, 680, 0.06, "triangle", 0.11);
    },
    birdSwap() {
      tone(380, 620, 0.08, "sine", 0.14);
      tone(620, 790, 0.07, "triangle", 0.1, 0.04);
    },
    stretch(ratio) {
      const now = performance.now();
      if (now - lastStretchTick < 95) return;
      lastStretchTick = now;
      tone(120 + ratio * 95, 150 + ratio * 115, 0.06, "triangle", 0.05);
    },
    launch() {
      tone(220, 620, 0.18, "sawtooth", 0.11);
      tone(340, 880, 0.16, "triangle", 0.12, 0.03);
    },
    ability(type) {
      if (type === "yellow") {
        tone(440, 1420, 0.2, "sawtooth", 0.16);
      } else if (type === "blue") {
        tone(540, 1020, 0.09, "sine", 0.15);
        tone(720, 1320, 0.1, "sine", 0.13, 0.05);
      } else if (type === "black") {
        noise(0.55, 520, 0.42);
        tone(140, 32, 0.45, "sawtooth", 0.25);
      } else if (type === "matilda") {
        tone(680, 260, 0.18, "triangle", 0.16);
        tone(420, 920, 0.15, "sine", 0.12, 0.06);
      } else if (type === "terence") {
        tone(220, 48, 0.34, "sawtooth", 0.24);
        noise(0.32, 420, 0.3, 0.05);
      } else if (type === "hal") {
        tone(420, 880, 0.12, "triangle", 0.15);
        tone(880, 380, 0.16, "triangle", 0.15, 0.1);
      } else if (type === "bubbles") {
        tone(180, 740, 0.28, "sawtooth", 0.19);
        noise(0.24, 900, 0.22, 0.06);
      } else if (type === "stella") {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          tone(f, f * 1.15, 0.12, "sine", 0.11, idx * 0.045);
        });
      } else if (type === "nova") {
        tone(180, 60, 0.45, "sine", 0.24);
        tone(960, 240, 0.35, "sawtooth", 0.16, 0.05);
        noise(0.4, 1800, 0.28, 0.18);
      } else {
        tone(340, 760, 0.16, "triangle", 0.16);
        noise(0.14, 1200, 0.15);
      }
    },
    hit(material, strength = 1) {
      const vol = Math.min(0.24, 0.06 + strength * 0.04);
      if (material === "ice" || material === "crystal") {
        tone(950 + Math.random() * 450, 1900, 0.08, "sine", vol);
      } else if (material === "stone" || material === "steel") {
        noise(0.11, 450, vol);
        tone(110, 65, 0.09, "square", vol * 0.55);
      } else {
        noise(0.1, 900, vol);
        tone(220, 120, 0.08, "triangle", vol * 0.6);
      }
    },
    destroy(material) {
      if (material === "ice" || material === "crystal") {
        tone(1400, 2400, 0.12, "sine", 0.15);
        tone(1800, 900, 0.14, "triangle", 0.12, 0.03);
      } else if (material === "tnt") {
        noise(0.6, 560, 0.45);
        tone(150, 28, 0.5, "sawtooth", 0.28);
      } else {
        noise(0.2, 1100, 0.22);
        tone(180, 70, 0.15, "square", 0.1);
      }
    },
    pigPop() {
      tone(420, 190, 0.12, "sine", 0.18);
      tone(680, 980, 0.12, "triangle", 0.14, 0.05);
    },
    bounce() {
      tone(210, 640, 0.18, "sine", 0.18);
    },
    portal() {
      tone(440, 1120, 0.16, "sine", 0.16);
      tone(880, 440, 0.18, "triangle", 0.12, 0.06);
    },
    goldenEgg() {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        tone(f, f * 1.04, 0.18, "sine", 0.15, i * 0.06);
      });
    },
    bossRoar() {
      tone(150, 62, 0.48, "sawtooth", 0.24);
      noise(0.35, 380, 0.22);
    },
    bossHit() {
      tone(180, 90, 0.16, "square", 0.2);
      noise(0.14, 620, 0.18);
    },
    bossDefeat() {
      noise(0.75, 580, 0.45);
      tone(180, 32, 0.65, "sawtooth", 0.28);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        tone(f, f * 1.03, 0.25, "triangle", 0.18, 0.35 + idx * 0.1);
      });
    },
    unlockBird() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        tone(f, f, 0.22, "sine", 0.17, idx * 0.09);
      });
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, f * 1.02, 0.22, "triangle", 0.16, idx * 0.11);
      });
    },
    lose() {
      [349.23, 311.13, 277.18, 220].forEach((f, idx) => {
        tone(f, f * 0.96, 0.24, "sawtooth", 0.1, idx * 0.14);
      });
    }
  };
})();
