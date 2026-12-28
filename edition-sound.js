// SPDX-License-Identifier: GPL-3.0-or-later
// Local preview only. A cue is one small noise transient, rendered on demand.
(() => {
  'use strict';
  const actions = {
    move:   {seconds: .045, peak: .040},
    select: {seconds: .094, peak: .074},
    open:   {seconds: .150, peak: .071},
    boot:   {seconds: .245, peak: .065}
  };
  const profiles = ['Coin', 'Brush', 'Pixel', 'Data', 'Glass', 'Star'];
  const cache = new Map();
  let enabled = false, context, voice, ticket = 0, last = -Infinity;

  // A pair of short, inharmonic resonances gives the impact a material.
  function resonator(hz, decay, rate) {
    const r = Math.exp(-1 / (decay * rate));
    const a = 2 * r * Math.cos(2 * Math.PI * hz / rate);
    let y = 0, previous = 0;
    return x => {
      const next = x + a * y - r * r * previous;
      previous = y;
      return y = next;
    };
  }

  function synth(ctx, profile, action) {
    const key = profile + action;
    if (cache.has(key)) return cache.get(key);
    const rate = 24000;
    const {seconds, peak} = actions[action];
    const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate);
    const samples = buffer.getChannelData(0);
    const [f1, f2, decay] = profile === 'Coin' ? [2110, 3620, .009]
      : profile === 'Glass' ? [1470, 4210, .022] : [3050, 5360, .016];
    const body = resonator(f1, decay, rate), edge = resonator(f2, decay * .55, rate);
    let seed = 137, slow = 0, fast = 0, held = 0, high = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate, u = t / seconds;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      slow += .08 * (noise - slow);
      fast += .56 * (noise - fast);
      const hiss = fast - slow;
      let x;
      if (profile === 'Brush') {
        x = (slow + .37 * hiss) * Math.sqrt(u) * (1 - u);
      } else if (profile === 'Pixel') {
        if (i % 9 === 0) held = Math.round(noise * 2) / 2;
        x = held * Math.exp(-6 * u);
      } else if (profile === 'Data') {
        x = hiss * (i % 157 < 51 ? 1 : .10) * Math.exp(-4 * u);
      } else {
        const strike = hiss * Math.exp(-t * 660);
        x = body(strike) + .7 * edge(strike) + 1.2 * strike;
        if (profile === 'Star') x += 1.8 * (noise - fast) * Math.exp(-3 * u);
      }
      // Smooth the edges, then normalize each transient to a quiet peak.
      samples[i] = x * Math.min(1, t * 1600) * (1 - u) ** 2;
      high = Math.max(high, Math.abs(samples[i]));
    }
    for (let i = 0; i < samples.length; i++) samples[i] *= peak / high;
    cache.set(key, buffer);
    return buffer;
  }

  function silence() {
    ticket++;
    if (voice) {
      voice.stop();
      voice.disconnect();
      voice = null;
    }
  }

  function enableCues(value) {
    enabled = value === true;
    if (!enabled) {
      silence();
      last = -Infinity;
      if (context) context.close().catch(() => {});
      context = null;
    }
  }

  async function playCue(profile, action) {
    if (!enabled || !profiles.includes(profile) || !Object.hasOwn(actions, action)) return;
    if (globalThis.document?.hidden) return;
    const now = performance.now();
    if (now - last < (action === 'move' ? 68 : 32)) return;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      // Never unlock a suspended audio device on a timer or page load.
      if (context?.state !== 'running' && globalThis.navigator?.userActivation?.isActive === false) return;
      if (!context || context.state === 'closed') context = new Audio({latencyHint: 'interactive'});
      const ctx = context, current = ++ticket;
      last = now;
      if (ctx.state !== 'running') await ctx.resume();
      // A browser may defer resume until a later gesture. Drop stale requests.
      if (!enabled || current !== ticket || ctx.state !== 'running' ||
          performance.now() - now > 180 || globalThis.document?.hidden) return;
      const samples = synth(ctx, profile, action);
      silence();
      const source = ctx.createBufferSource();
      source.buffer = samples;
      source.connect(ctx.destination);
      source.onended = () => {
        source.disconnect();
        if (voice === source) voice = null;
      };
      source.start();
      voice = source;
    } catch {
      // Sound is optional on browsers without a working audio output.
    }
  }

  globalThis.enableCues = enableCues;
  globalThis.playCue = playCue;
})();
