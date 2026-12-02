// Chiptune note data: 4 bars Am | F | C | G at 150 BPM. Chord tones
// only — the progression is generic, the patterns are ours.
export const CHORDS = [
  { name: 'Am', root: 110.00, tones: [0, 3, 7, 12, 15, 19] },
  { name: 'F', root: 87.31, tones: [0, 4, 7, 12, 16, 19] },
  { name: 'C', root: 130.81, tones: [0, 4, 7, 12, 16, 19] },
  { name: 'G', root: 98.00, tones: [0, 4, 7, 12, 16, 19] },
];

// 16th-note lead pattern per bar (indices into the chord's tones).
export const LEAD_PATTERN = [0, 2, 4, 2, 1, 3, 5, 3, 0, 2, 4, 5, 3, 2, 1, 2];

// Bass plays the root on quarters, with an octave hop on beat 4.
export const BASS_PATTERN = [0, 0, 0, 12];

/** Frequency of a chord tone (semitone offset from the root). */
export function toneFreq(chord, semitones) {
  return chord.root * Math.pow(2, semitones / 12);
}
