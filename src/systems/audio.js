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

// Each row names a scale of notes, a subdivision in seconds, and a bass figure.
const themes = {
  campus: [[60, 64, 67, 69, 72, 67, 64, 62, 65, 69, 72, 74, 72, 69, 65, 62], 0.49, [48, 45, 41, 43]],
  library: [[57, 60, 64, null, 67, 64, null, 60, 55, 59, 62, null, 67, 62, null, 59], 0.64, [45, 45, 43, 43]],
  coffee: [[60, null, 64, 70, 67, null, 65, 64, 65, 69, 72, null, 70, 67, 62, null], 0.47, [48, 48, 41, 43]],
  lesson: [[64, 67, null, 71, 72, null, 67, null, 62, 65, null, 69, 67, null, 65, null], 0.59, [48, 48, 50, 43]],
  night: [[57, null, 60, null, 64, null, 67, 64, 55, null, 59, null, 62, null, 60, null], 0.74, [45, 45, 43, 41]],
  boss: [[50, 60, 57, 55, 50, 57, 60, 62, 53, 65, 60, 57, 55, 62, 65, 67], 0.35, [38, 38, 41, 43]],
  final: [[60, 65, 69, 72, 76, 72, 69, 67, 62, 67, 71, 74, 77, 76, 74, 71], 0.54, [48, 41, 43, 48]],
  lab: [[60, null, 65, 67, 65, null, 62, 60, 62, null, 67, 69, 67, null, 64, 62], 0.51, [48, 48, 50, 43]],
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

  function scheduleMusic() {
    if (!context || context.state !== 'running' || settings.mute) return;
    const now = context.currentTime;
    const theme = themes[currentScene];
    if (theme && settings.music > 0) {
      const [melody, beat, bass] = theme;
      if (melodyTime < now) melodyTime = now + 0.015;
      while (melodyTime < now + 0.15) {
        const pitch = melody[melodyStep % melody.length];
        if (pitch !== null) {
          note(channels.music, pitch, melodyTime, beat * 1.6, 0.15, 'triangle', 0.027);
          note(channels.music, pitch + 12, melodyTime + 0.002, beat * 1.14, 0.026, 'sine');
        }
        if (melodyStep % 4 === 0) {
          const root = bass[Math.floor(melodyStep / 4) % bass.length];
          note(channels.music, root, melodyTime, beat * 3.8, 0.12, 'sine', 0.07);
          note(channels.music, root + 7, melodyTime + 0.06, beat * 2.7, 0.055, 'sine', 0.06);
        }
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
