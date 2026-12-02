// Wave banners: big centre text with a sub-line, shown for a few
// seconds ("WAVE 3", "SUPERMASSIVE WELL", "GOLD RING! +900").
export function createBanner() {
  return { text: '', sub: '', t: 0, dur: 0 };
}

export function showBanner(banner, text, sub, dur) {
  banner.text = text;
  banner.sub = sub || '';
  banner.t = 0;
  banner.dur = dur || 2.4;
}

export function updateBanner(banner, dt) {
  if (banner.t < banner.dur) banner.t += dt;
}

/** True while the banner is on screen. */
export function bannerVisible(banner) {
  return banner.t < banner.dur && banner.text !== '';
}
