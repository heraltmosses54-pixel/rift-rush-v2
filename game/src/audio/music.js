// Original chiptune loop, composed in code: 150 BPM, 4 bars Am | F | C
// | G, square-wave arpeggio lead + triangle bass + offbeat hats.
// Starts on the first gesture, loops forever, M mutes it with the SFX.
import { CFG } from '../config.js';
import { CHORDS, LEAD_PATTERN, BASS_PATTERN, toneFreq } from './notes.js';

export function createMusic() {
  const music = { ctx: null, muted: false, playing: false, timer: null, step: 0 };

  music.ensure = function ensure() {
    if (!music.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        music.ctx = new AC();
      } catch {
        music.ctx = null;
      }
    }
    if (music.ctx && music.ctx.state === 'suspended') music.ctx.resume();
    return music.ctx;
  };

  function blip(freq, dur, type, vol, when) {
    const ctx = music.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(when); o.stop(when + dur + 0.02);
  }

  function hat(when) {
    const ctx = music.ctx;
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.03);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 6000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.03);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(when);
  }

  function scheduleStep(when) {
    if (music.muted) return;
    const stepInBar = music.step % 16;
    const bar = Math.floor(music.step / 16) % 4;
    const chord = CHORDS[bar];
    // Lead: 16th arpeggio.
    const tone = chord.tones[LEAD_PATTERN[stepInBar] % chord.tones.length];
    blip(toneFreq(chord, tone), 0.11, 'square', 0.045, when);
    // Bass: quarters, octave hop on beat 4.
    if (stepInBar % 4 === 0) {
      const bass = BASS_PATTERN[Math.floor(stepInBar / 4)];
      blip(toneFreq(chord, bass - 12), 0.22, 'triangle', 0.11, when);
    }
    // Hats on the offbeats.
    if (stepInBar % 4 === 2) hat(when);
  }

  music.start = function start() {
    const ctx = music.ensure();
    if (!ctx || music.playing) return;
    music.playing = true;
    const stepDur = 60 / CFG.BPM / 4;
    let next = ctx.currentTime + 0.06;
    music.timer = setInterval(() => {
      while (next < ctx.currentTime + 0.25) {
        scheduleStep(next);
        music.step += 1;
        next += stepDur;
      }
    }, 60);
  };

  music.stop = function stop() {
    music.playing = false;
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
  };

  /** 'off' | 'playing' | 'muted' — for the HUD mute toggle. */
  music.state = function state() {
    if (music.muted) return 'muted';
    return music.playing ? 'playing' : 'off';
  };

  return music;
}
