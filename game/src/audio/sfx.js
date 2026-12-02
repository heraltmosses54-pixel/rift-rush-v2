// Synthesized sound effects (WebAudio, no audio files): ring chime,
// near-miss whoosh, pickup blip, shield break, explosion, wave fanfare.
export function createSfx() {
  const sfx = { ctx: null, muted: false };

  sfx.ensure = function ensure() {
    if (!sfx.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        sfx.ctx = new AC();
      } catch {
        sfx.ctx = null;
      }
    }
    if (sfx.ctx && sfx.ctx.state === 'suspended') sfx.ctx.resume();
    return sfx.ctx;
  };

  function tone(freq, dur, type, vol, slideTo) {
    const ctx = sfx.ensure();
    if (!ctx || sfx.muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq) {
    const ctx = sfx.ensure();
    if (!ctx || sfx.muted) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(t);
  }

  sfx.ring = function ring(gold) {
    tone(gold ? 1318 : 880, 0.16, 'sine', 0.14);
    setTimeout(() => tone(gold ? 1760 : 1174, 0.22, 'sine', 0.12), 70);
    if (gold) setTimeout(() => tone(2093, 0.3, 'sine', 0.1), 140);
  };
  sfx.nearMiss = function nearMiss() { noise(0.18, 0.1, 2600); };
  sfx.pickup = function pickup(kind) {
    if (kind === 'overdrive') { tone(520, 0.1, 'square', 0.1, 1040); }
    else { tone(660, 0.12, 'triangle', 0.14, 990); }
  };
  sfx.shieldBreak = function shieldBreak() { noise(0.3, 0.18, 700); tone(220, 0.25, 'square', 0.08, 110); };
  sfx.explode = function explode() { noise(0.5, 0.25, 300); tone(160, 0.5, 'sawtooth', 0.12, 40); };
  sfx.waveClear = function waveClear() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 90));
  };
  sfx.click = function click() { tone(440, 0.06, 'square', 0.06); };
  return sfx;
}
