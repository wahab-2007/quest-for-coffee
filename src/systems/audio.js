const defaults = { master: 0.65, music: 0.3, sfx: 0.6, ambience: 0.35, mute: false };

// Notes are MIDI pitches. Each short phrase has its own envelope in the player.
const phrases = {
  hover: [[78, 0, 0.028, 0.16]],
  press: [[62, 0, 0.054, 0.3]],
  menuOpen: [[55, 0, 0.09], [62, 0.045, 0.12], [67, 0.09, 0.13]],
  menuClose: [[65, 0, 0.07], [60, 0.035, 0.1], [53, 0.075, 0.13]],
  dialogue: [[64, 0, 0.045, 0.24], [67, 0.034, 0.046, 0.13]],
  typing: [[54, 0, 0.023, 0.15]],
  select: [[70, 0, 0.065], [77, 0.04, 0.075, 0.15]],
  deselect: [[66, 0, 0.07], [61, 0.045, 0.08, 0.16]],
  correct: [[64, 0, 0.15], [67, 0.055, 0.22], [72, 0.105, 0.27], [76, 0.15, 0.25, 0.24]],
  incorrect: [[56, 0, 0.12, 0.25], [53, 0.06, 0.17, 0.26]],
  question: [[67, 0, 0.07], [69, 0.045, 0.15]],
  lesson: [[60, 0, 0.22], [65, 0.09, 0.23], [69, 0.19, 0.32], [72, 0.29, 0.5], [77, 0.4, 0.42, 0.24]],
  bean: [[76, 0, 0.1, 0.5], [88, 0.012, 0.09, 0.15]],
  beans: [[74, 0, 0.13], [77, 0.08, 0.13], [81, 0.15, 0.16], [86, 0.23, 0.2]],
  level: [[60, 0, 0.22], [65, 0.06, 0.24], [69, 0.13, 0.28], [72, 0.19, 0.3], [77, 0.25, 0.42], [81, 0.35, 0.43]],
  chest: [[42, 0, 0.17, 0.22], [55, 0.06, 0.17], [62, 0.14, 0.22], [71, 0.22, 0.45], [74, 0.28, 0.49]],
  item: [[79, 0, 0.13], [83, 0.065, 0.2]],
  purchase: [[62, 0, 0.13], [69, 0.1, 0.13], [76, 0.18, 0.25]],
  unlock: [[48, 0, 0.3], [57, 0.15, 0.32], [62, 0.29, 0.46], [66, 0.36, 0.4], [69, 0.44, 0.54]],
  step: [[41, 0, 0.037, 0.16]],
  doorOpen: [[42, 0, 0.12, 0.18], [47, 0.07, 0.16, 0.2], [52, 0.13, 0.21, 0.12]],
  doorClose: [[49, 0, 0.13, 0.18], [40, 0.085, 0.1, 0.24]],
  bossHit: [[46, 0, 0.11], [69, 0.045, 0.17], [72, 0.09, 0.19]],
  bossWin: [[48, 0, 0.31], [60, 0.1, 0.29], [65, 0.23, 0.29], [72, 0.36, 0.55], [77, 0.46, 0.66]],
  achievement: [[69, 0, 0.16], [73, 0.085, 0.2], [76, 0.17, 0.28], [81, 0.28, 0.42]],
  brew: [[42, 0, 0.22, 0.14], [39, 0.16, 0.39, 0.1]],
  pour: [[50, 0.03, 0.17, 0.12], [47, 0.17, 0.26, 0.09]],
  cup: [[67, 0, 0.07], [87, 0.014, 0.125, 0.22]],
  page: [[54, 0, 0.035, 0.09], [58, 0.059, 0.045, 0.11]],
};

const textures = {
  press: [0.07, 1050, 0.024],
  menuOpen: [0.13, 1000, 0.037],
  menuClose: [0.17, 540, 0.034],
  typing: [0.043, 1900, 0.048],
  incorrect: [0.13, 430, 0.022],
  chest: [0.21, 960, 0.064],
  purchase: [0.12, 2500, 0.032],
  step: [0.065, 410, 0.042],
  doorOpen: [0.22, 630, 0.043],
  doorClose: [0.18, 400, 0.052],
  bossHit: [0.12, 620, 0.05],
  brew: [0.58, 1000, 0.06],
  pour: [0.4, 1750, 0.062],
  cup: [0.042, 880, 0.045],
  page: [0.24, 1900, 0.046],
};

// Original eight-bar instrumentals. Subdivisions give the chords, pocket drums
// and sparse upper motif independent entrances, including deliberately empty bars.
const cues = {
  campus: {
    bpm: 78, swing: .075,
    chords: [[45, 55, 59, 62, 65], [43, 53, 57, 62, 64], [40, 52, 55, 59, 62], [41, 52, 57, 60, 67]],
    hooks: { 5: 74, 11: 69, 19: 67, 30: 72, 36: 71, 43: 65, 55: 69 },
    drums: true,
  },
  coffee: {
    bpm: 86, swing: .11,
    chords: [[46, 53, 57, 60, 65], [48, 55, 58, 62, 65], [43, 53, 55, 58, 62], [45, 55, 59, 62, 64]],
    hooks: { 3: 67, 9: 69, 16: 65, 21: 62, 34: 70, 47: 67, 52: 64, 60: 65 },
    drums: true,
  },
  calm: {
    bpm: 71, swing: .025,
    chords: [[40, 55, 57, 59, 64], [47, 54, 59, 62, 66], [45, 52, 55, 60, 64], [43, 50, 55, 62, 66]],
    hooks: { 8: 71, 14: 69, 21: 66, 34: 67, 50: 71, 59: 66 },
    drums: false,
  },
  challenge: {
    bpm: 88, swing: .055,
    chords: [[38, 53, 57, 60, 64], [43, 53, 58, 62, 65], [46, 53, 57, 60, 67], [45, 52, 55, 61, 65]],
    hooks: { 2: 65, 7: 69, 14: 64, 23: 67, 37: 70, 48: 69, 55: 64, 60: 61 },
    drums: true,
  },
};
const themes = {
  campus: cues.campus, coffee: cues.coffee, library: cues.calm, lesson: cues.calm,
  night: cues.calm, lab: cues.campus, boss: cues.challenge, final: cues.challenge,
};

const ambienceLayers = {
  campus: [420, 0.11],
  library: [245, 0.046],
  coffee: [750, 0.095],
  night: [310, 0.087],
  lab: [195, 0.083],
  rain: [2200, 0.12],
  wind: [290, 0.12],
  quiet: [180, 0.033],
};

const sceneAmbience = { lesson: 'quiet', boss: 'lab', final: 'campus' };
const hold = { hover: 165, typing: 65, step: 115, dialogue: 110, incorrect: 180 };

const volume = value => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
const frequency = note => 440 * 2 ** ((note - 69) / 12);

export function createAudio(initialSettings = {}) {
  let settings = { ...defaults, ...initialSettings };
  let context;
  let channels;
  let staticNoise;
  let timer;
  let currentScene = 'campus';
  let currentWeather = 'off';
  let melodyStep = 0;
  let melodyTime = 0;
  let nextDetail = 0;
  let ambienceVoices = [];
  let activeVoices = 0;
  const lastPlayback = new Map();

  function applyMixer() {
    if (!channels) return;
    const time = context.currentTime;
    channels.master.gain.setTargetAtTime(settings.mute ? 0 : volume(settings.master) * 0.72, time, 0.04);
    channels.music.gain.setTargetAtTime(volume(settings.music) * 0.37, time, 0.05);
    channels.sfx.gain.setTargetAtTime(volume(settings.sfx) * 0.56, time, 0.035);
    channels.ambience.gain.setTargetAtTime(volume(settings.ambience) * 0.77, time, 0.1);
  }

  function note(output, pitch, when, duration, strength, type = 'sine', attack = 0.009) {
    if (activeVoices >= 32) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency(pitch);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, strength), when + Math.min(attack, duration / 3));
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      activeVoices--;
    };
    activeVoices++;
    oscillator.start(when);
    oscillator.stop(when + duration + 0.004);
  }

  function noiseVoice(output, when, duration, cutoff, strength) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = staticNoise;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(strength, when + Math.min(0.025, duration / 4));
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter).connect(envelope).connect(output);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      envelope.disconnect();
    };
    source.start(when, Math.random() * 1.6, duration + 0.01);
  }

  function playChord(pitches, when, length, weight) {
    for (const [voice, pitch] of pitches.entries()) {
      const start = when + voice * .025;
      note(channels.music, pitch, start, length, weight, 'sine', .048);
      if (voice > 0) note(channels.echo, pitch + 12, start + .03, length * .56, weight * .20, 'triangle', .018);
    }
  }

  function kick(when, weight) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.frequency.setValueAtTime(94, when);
    oscillator.frequency.exponentialRampToValueAtTime(42, when + .14);
    envelope.gain.setValueAtTime(.0001, when);
    envelope.gain.exponentialRampToValueAtTime(weight, when + .008);
    envelope.gain.exponentialRampToValueAtTime(.0001, when + .22);
    oscillator.connect(envelope).connect(channels.music);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(when);
    oscillator.stop(when + .23);
  }

  function playSubdivision(theme, tick, when, beat) {
    const bar = Math.floor(tick / 8);
    const position = tick % 8;
    const [bass, ...chord] = theme.chords[Math.floor(bar / 2)];
    const sparse = bar === 3 || bar === 7;
    if (position === 0 && !sparse) {
      playChord(chord, when, beat * 6.7, .09);
      note(channels.music, bass - 12, when, beat * 5.4, .16, 'sine', .075);
    } else if (position === 5 && bar % 2 === 0) {
      playChord([chord[1], chord[3]], when, beat * 3, .055);
    }
    if (Object.hasOwn(theme.hooks, tick)) {
      note(channels.echo, theme.hooks[tick], when, beat * 3.6, .072, 'sine', .028);
      note(channels.echo, theme.hooks[tick] + 12, when + .06, beat * 1.8, .017, 'sine');
    }
    if (!theme.drums || sparse) return;
    if (position === 0 || position === (bar % 2 ? 5 : 6)) kick(when, position ? .20 : .32);
    if (position === 4) {
      noiseVoice(channels.music, when + .019, .12, 1530, .067);
      note(channels.music, 47, when + .016, .068, .048, 'triangle');
    }
    if ([2, 5, 7].includes(position)) noiseVoice(channels.music, when + .026, .045, 4200, position === 7 ? .022 : .036);
  }

  function scheduleMusic() {
    if (!context || context.state !== 'running' || settings.mute) return;
    const now = context.currentTime;
    const theme = themes[currentScene];
    if (theme && settings.music > 0) {
      const beat = 30 / theme.bpm;
      if (melodyTime < now) melodyTime = now + .02;
      while (melodyTime < now + .15) {
        const tick = melodyStep % 64;
        playSubdivision(theme, tick, melodyTime + (tick % 2 ? theme.swing : 0), beat);
        melodyStep++;
        melodyTime += beat;
      }
    }
    if (settings.ambience <= 0 || now < nextDetail) return;
    nextDetail = now + 3.5 + Math.random() * 7;
    if (currentScene === 'campus' && currentWeather !== 'rain') {
      const pitch = 84 + Math.round(Math.random() * 4);
      note(channels.ambience, pitch, now, 0.1, 0.035, 'sine', 0.005);
      note(channels.ambience, pitch + 3, now + 0.11, 0.13, 0.026, 'sine', 0.006);
      noiseVoice(channels.ambience, now + 0.5, 0.11, 300, 0.024);
      noiseVoice(channels.ambience, now + 0.72, 0.12, 330, 0.022);
    } else if (currentScene === 'coffee') {
      noiseVoice(channels.ambience, now, 0.22, 400, 0.046);
      note(channels.ambience, 77, now + 0.3, 0.185, 0.025, 'sine');
    } else if (currentScene === 'library') {
      noiseVoice(channels.ambience, now, 0.29, 1000, 0.031);
    }
  }

  function mixAmbience() {
    if (!channels) return;
    const now = context.currentTime;
    for (const voice of ambienceVoices) {
      voice.gain.gain.setTargetAtTime(0, now, 0.24);
      voice.source.stop(now + 1.25);
    }
    const scene = sceneAmbience[currentScene] ?? currentScene;
    const layers = [scene, currentWeather].filter((name, index, all) => ambienceLayers[name] && all.indexOf(name) === index);
    ambienceVoices = layers.map(name => {
      const [cutoff, strength] = ambienceLayers[name];
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = staticNoise;
      source.loop = true;
      filter.type = name === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = cutoff;
      filter.Q.value = 0.58;
      gain.gain.setValueAtTime(0, now);
      gain.gain.setTargetAtTime(strength, now, 0.25);
      source.connect(filter).connect(gain).connect(channels.ambience);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      source.start(now);
      return { source, gain };
    });
  }

  function createContext() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return false;
    context = new Audio();
    const master = context.createGain();
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -13;
    compressor.knee.value = 15;
    compressor.ratio.value = 3;
    master.gain.value = 0;
    master.connect(compressor).connect(context.destination);
    channels = { master };
    for (const name of ['music', 'sfx', 'ambience']) {
      const gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(master);
      channels[name] = gain;
    }
    const echo = context.createGain();
    const delay = context.createDelay(.45);
    const damping = context.createBiquadFilter();
    const returnGain = context.createGain();
    delay.delayTime.value = .28;
    damping.type = 'lowpass';
    damping.frequency.value = 1200;
    returnGain.gain.value = .32;
    echo.connect(channels.music);
    echo.connect(delay).connect(damping).connect(returnGain).connect(channels.music);
    channels.echo = echo;
    staticNoise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const samples = staticNoise.getChannelData(0);
    for (let index = 0; index < samples.length; index++) {
      // Fade the loop seam to zero over the final and first 12 ms.
      const level = Math.min(1, index / 576, (samples.length - index - 1) / 576);
      samples[index] = (Math.random() * 2 - 1) * level;
    }
    applyMixer();
    mixAmbience();
    timer = setInterval(scheduleMusic, 75);
    return true;
  }

  return {
    unlock() {
      if (!context && !createContext()) return;
      if (context.state === 'suspended') void context.resume().catch(() => {});
    },
    play(name) {
      if (!channels || context.state !== 'running' || settings.mute || settings.sfx <= 0 || !Object.hasOwn(phrases, name)) return;
      const now = context.currentTime;
      if (now - (lastPlayback.get(name) ?? -Infinity) < (hold[name] ?? 70) / 1000) return;
      lastPlayback.set(name, now);
      const when = now + 0.003;
      for (const [pitch, offset, length, strength = 0.36] of phrases[name]) {
        const shift = name === 'typing' || name === 'step' ? (Math.random() - 0.5) * 3 : 0;
        note(channels.sfx, pitch + shift, when + offset, length, strength, offset > 0.06 ? 'sine' : 'triangle');
      }
      if (textures[name]) noiseVoice(channels.sfx, when, ...textures[name]);
    },
    setScene(name) {
      if (name === currentScene || !(Object.hasOwn(themes, name) || Object.hasOwn(ambienceLayers, name))) return;
      currentScene = name;
      melodyTime = context?.currentTime ?? 0;
      melodyStep = 0;
      mixAmbience();
    },
    setWeather(name) {
      const next = name === 'rain' || name === 'wind' ? name : 'off';
      if (currentWeather === next) return;
      currentWeather = next;
      mixAmbience();
    },
    configure(next) {
      settings = { ...settings, ...next };
      applyMixer();
    },
    destroy() {
      clearInterval(timer);
      const prior = context;
      context = undefined;
      channels = undefined;
      ambienceVoices = [];
      activeVoices = 0;
      if (prior && prior.state !== 'closed') void prior.close().catch(() => {});
    },
  };
}
