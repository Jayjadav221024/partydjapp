let ctx;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx ??= new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function makeNoiseBuffer(audio, dur) {
  const length = Math.max(1, Math.floor(audio.sampleRate * dur));
  const buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playSubDrop(audio, startTime, dur, peak, startHz = 115, endHz = 42) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, startTime);
  osc.frequency.exponentialRampToValueAtTime(endHz, startTime + dur);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
  osc.connect(gain).connect(audio.destination);
  osc.start(startTime);
  osc.stop(startTime + dur + 0.05);
}

/**
 * Subtle synthesized transition sweep matched to the active mix style.
 * Respects master volume.
 */
export function playTransitionSfx(durationMs = 2400, volumePct = 100, style = 'automix') {
  const audio = getCtx();
  if (!audio || volumePct <= 0) return;

  const now = audio.currentTime;
  const dur = Math.min(4.0, Math.max(0.9, durationMs / 1000));
  const master = (volumePct / 100) * 0.075;

  if (style === 'velvet') {
    const notes = [196, 293.66];
    for (const freq of notes) {
      const osc = audio.createOscillator();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + dur * 0.5);
      filter.frequency.exponentialRampToValueAtTime(320, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(master * 0.55, now + dur * 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(filter).connect(gain).connect(audio.destination);
      osc.start(now);
      osc.stop(now + dur + 0.08);
    }
    return;
  }

  if (style === 'echo') {
    const noise = audio.createBufferSource();
    noise.buffer = makeNoiseBuffer(audio, dur);
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + dur);

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    const pulses = [0.08, 0.34, 0.6, 0.84];
    pulses.forEach((p, idx) => {
      const t = now + dur * p;
      const amp = master * 0.85 * Math.pow(0.55, idx);
      gain.gain.linearRampToValueAtTime(amp, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.14), t + dur * 0.18);
    });
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start(now);
    noise.stop(now + dur + 0.05);

    playSubDrop(audio, now + dur * 0.52, Math.min(0.85, dur * 0.45), master * 1.4, 96, 36);
    return;
  }

  if (style === 'club') {
    const riserLen = dur * 0.56;
    const noise = audio.createBufferSource();
    noise.buffer = makeNoiseBuffer(audio, riserLen);
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + riserLen);

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(master * 1.25, now + riserLen - 0.06);
    gain.gain.linearRampToValueAtTime(0.0001, now + riserLen);
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start(now);
    noise.stop(now + riserLen + 0.04);

    for (let i = 0; i < 4; i += 1) {
      playSubDrop(audio, now + (riserLen / 4) * i, 0.14, master * (0.45 + i * 0.18), 160, 75);
    }
    playSubDrop(audio, now + riserLen, 0.9, master * 2.1, 132, 38);
    return;
  }

  // Default transition sweep + subtle low-end drop
  const noise = audio.createBufferSource();
  noise.buffer = makeNoiseBuffer(audio, dur);
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.6;
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(2800, now + dur * 0.62);
  filter.frequency.exponentialRampToValueAtTime(420, now + dur);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(master * 0.9, now + dur * 0.58);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  noise.connect(filter).connect(gain).connect(audio.destination);
  noise.start(now);
  noise.stop(now + dur + 0.05);

  playSubDrop(audio, now + dur * 0.54, 0.72, master * 1.45, 108, 42);
}
