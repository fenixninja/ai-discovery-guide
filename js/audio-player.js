/* ==========================================================================
   geo.fenix.ninja — Motor Singleton de Audio Briefing + Karaoke JSON + Tour
   Reutiliza el patrón ejecutivo minimalista de fenix.ninja (#0F0F0F/#F2F2F0/#F25C1F)
   ========================================================================== */

(function () {
  'use strict';

  const RATES = [1, 1.25, 1.5, 2];
  const PAUSE_COOLDOWN_MS = 350;
  const HOVER_DEBOUNCE_MS = 120;

  const existing = window.__geoAudioEngine;
  const engine = existing || {
    audio: new Audio(),
    activeId: null,
    currentSrc: '',
    pinnedId: null,
    positions: {},
    durations: {},
    rate: 1,
    ccEnabled: true,
    unlocked: false,
    needsUnlockHint: false,
    rafId: null,
    listeners: new Set(),
    onTabRequest: null,
    itemsByTab: {},
    itemsById: {},
    controllersByTab: {},
    unlockBound: false,
    pauseCooldownUntil: 0,
    lastPointerDownTs: 0,
    spotlightTimer: null
  };

  engine.audio.preload = 'metadata';
  window.__geoAudioEngine = engine;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanScript(raw) {
    return String(raw || '')
      .replace(/\[[^\]]*\]\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function emit() {
    engine.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        /* noop */
      }
    });
  }

  function startRaf() {
    if (engine.rafId !== null) return;
    const tick = () => {
      if (engine.activeId && !engine.audio.paused) {
        engine.positions[engine.activeId] = engine.audio.currentTime || 0;
        if (isFinite(engine.audio.duration) && engine.audio.duration > 0) {
          engine.durations[engine.activeId] = engine.audio.duration;
        }
        emit();
        engine.rafId = requestAnimationFrame(tick);
      } else {
        engine.rafId = null;
      }
    };
    engine.rafId = requestAnimationFrame(tick);
  }

  function stopRaf() {
    if (engine.rafId !== null) {
      cancelAnimationFrame(engine.rafId);
      engine.rafId = null;
    }
  }

  function bindGlobalUnlock() {
    if (engine.unlockBound) return;
    engine.unlockBound = true;

    const onGesture = (ev) => {
      const target = ev && ev.target;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('.voice-player') &&
        !target.closest('.voice-unlock')
      ) {
        return;
      }
      unbindGlobalUnlock();
      if (engine.needsUnlockHint && engine.activeId && engine.itemsById[engine.activeId]) {
        engine.needsUnlockHint = false;
        playItem(engine.itemsById[engine.activeId], { pin: true });
      }
    };

    engine._unlockHandler = onGesture;
    window.addEventListener('click', onGesture);
    window.addEventListener('keydown', onGesture);
  }

  function unbindGlobalUnlock() {
    if (!engine.unlockBound) return;
    engine.unlockBound = false;
    if (engine._unlockHandler) {
      window.removeEventListener('click', engine._unlockHandler);
      window.removeEventListener('keydown', engine._unlockHandler);
      engine._unlockHandler = null;
    }
  }

  function markUnlockedFromGesture() {
    if (!engine.unlocked) {
      engine.unlocked = true;
    }
    if (engine.needsUnlockHint && !engine.activeId) {
      engine.needsUnlockHint = false;
      emit();
    }
  }

  ['pointerdown', 'keydown'].forEach((ev) => {
    window.addEventListener(ev, markUnlockedFromGesture, { passive: true });
  });

  function spotlightTarget(selector) {
    const el = selector ? document.querySelector(selector) : null;
    if (!el) return;
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      el.scrollIntoView();
    }
    el.classList.remove('is-tour-spotlight');
    void el.offsetWidth;
    el.classList.add('is-tour-spotlight');
    clearTimeout(engine.spotlightTimer);
    engine.spotlightTimer = setTimeout(() => {
      el.classList.remove('is-tour-spotlight');
    }, 3200);
  }

  engine.audio.addEventListener('loadedmetadata', () => {
    if (engine.activeId && isFinite(engine.audio.duration) && engine.audio.duration > 0) {
      engine.durations[engine.activeId] = engine.audio.duration;
      emit();
    }
  });

  engine.audio.addEventListener('durationchange', () => {
    if (engine.activeId && isFinite(engine.audio.duration) && engine.audio.duration > 0) {
      engine.durations[engine.activeId] = engine.audio.duration;
      emit();
    }
  });

  engine.audio.addEventListener('play', () => {
    engine.unlocked = true;
    engine.needsUnlockHint = false;
    unbindGlobalUnlock();
    startRaf();
    emit();
  });

  engine.audio.addEventListener('pause', () => {
    if (engine.activeId) {
      engine.positions[engine.activeId] = engine.audio.currentTime || 0;
    }
    stopRaf();
    emit();
  });

  engine.audio.addEventListener('seeked', () => {
    if (engine.activeId) {
      engine.positions[engine.activeId] = engine.audio.currentTime || 0;
    }
    emit();
  });

  engine.audio.addEventListener('timeupdate', () => {
    if (engine.audio.paused) {
      if (engine.activeId) {
        engine.positions[engine.activeId] = engine.audio.currentTime || 0;
      }
      emit();
    }
  });

  engine.audio.addEventListener('ended', () => {
    const endedId = engine.activeId;
    const item = endedId ? engine.itemsById[endedId] : null;
    if (endedId) {
      engine.positions[endedId] = 0;
    }
    engine.pinnedId = null;
    stopRaf();
    emit();

    if (!item) return;

    if (item.nextTab) {
      const nextItem = engine.itemsByTab[item.nextTab];
      if (typeof engine.onTabRequest === 'function') {
        engine.onTabRequest(item.nextTab);
      }
      if (nextItem) {
        playItem(nextItem, { pin: true });
      }
    } else {
      spotlightTarget(item.actionTarget || '#mcp-server-card');
    }
  });

  function buildFallbackBlocks(cleanText) {
    const words = cleanText.split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const wordMeta = words.map((w) => {
      let weight = Math.max(2, w.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ0-9]/g, '').length);
      if (/[.?!…]$/.test(w)) weight += 6;
      else if (/[,;:]$/.test(w)) weight += 3;
      return { word: w, weight };
    });
    const totalWeight = wordMeta.reduce((acc, x) => acc + x.weight, 0) || 1;
    let cursor = 0;
    const timedWords = wordMeta.map((x) => {
      const start = cursor / totalWeight;
      cursor += x.weight;
      return { word: x.word, start, end: cursor / totalWeight };
    });

    const blocks = [];
    let current = [];
    for (let i = 0; i < timedWords.length; i++) {
      current.push(timedWords[i]);
      const endsPause = /[.?!…,;:]$/.test(timedWords[i].word);
      if (current.length >= 6 || (current.length >= 4 && endsPause) || i === timedWords.length - 1) {
        blocks.push({
          start: current[0].start,
          end: current[current.length - 1].end,
          words: current
        });
        current = [];
      }
    }
    return blocks;
  }

  function buildTimestampBlocks(rawWords) {
    const cleaned = [];
    for (let i = 0; i < rawWords.length; i++) {
      const rw = rawWords[i];
      if (!rw) continue;
      const word = cleanScript(rw.word);
      if (!word) continue;
      const start = Math.max(0, Number(rw.start) || 0);
      const end = Math.max(start, Number(rw.end) || start);
      cleaned.push({ word, start, end });
    }
    if (!cleaned.length) return [];

    const blocks = [];
    let current = [];
    for (let i = 0; i < cleaned.length; i++) {
      current.push(cleaned[i]);
      const endsPause = /[.?!…,;:]$/.test(cleaned[i].word);
      if (current.length >= 6 || (current.length >= 4 && endsPause) || i === cleaned.length - 1) {
        blocks.push({
          start: current[0].start,
          end: current[current.length - 1].end,
          words: current
        });
        current = [];
      }
    }
    return blocks;
  }

  function findActiveBlock(blocks, t) {
    if (!blocks.length) return null;
    if (t < blocks[0].start) return blocks[0];
    let matched = blocks[0];
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i].start <= t) {
        matched = blocks[i];
      } else {
        break;
      }
    }
    return matched;
  }

  async function playItem(item, { pin = false } = {}) {
    if (!item || !item.src) return;
    const prevId = engine.activeId;
    if (prevId && prevId !== item.id) {
      if (!engine.audio.ended) {
        engine.positions[prevId] = engine.audio.currentTime || 0;
      }
      engine.pinnedId = null;
    }

    const isSame = engine.activeId === item.id && engine.currentSrc === item.src;
    engine.activeId = item.id;
    if (pin) {
      engine.pinnedId = item.id;
      engine.unlocked = true;
      engine.needsUnlockHint = false;
      unbindGlobalUnlock();
    }

    if (!isSame) {
      engine.audio.pause();
      engine.currentSrc = item.src;
      engine.audio.src = item.src;
      engine.audio.playbackRate = engine.rate;

      const saved = engine.positions[item.id] || 0;
      const dur = engine.durations[item.id] || 0;
      const resumeAt = dur > 0 && saved >= dur - 0.4 ? 0 : saved;
      if (resumeAt > 0) {
        const applySeek = () => {
          try {
            engine.audio.currentTime = resumeAt;
          } catch {
            /* noop */
          }
        };
        if (engine.audio.readyState >= 1) applySeek();
        else engine.audio.addEventListener('loadedmetadata', applySeek, { once: true });
      }
    } else {
      engine.audio.playbackRate = engine.rate;
    }

    try {
      await engine.audio.play();
      engine.unlocked = true;
      engine.needsUnlockHint = false;
      unbindGlobalUnlock();
      emit();
    } catch (err) {
      const errName = err && err.name ? err.name : '';
      if (errName === 'AbortError') {
        return;
      }
      engine.needsUnlockHint = true;
      if (pin) engine.pinnedId = null;
      bindGlobalUnlock();
      emit();
    }
  }

  function pauseItem(id, { clearPin = true } = {}) {
    if (engine.activeId !== id) return;
    if (clearPin) {
      engine.pinnedId = null;
      engine.pauseCooldownUntil = Date.now() + PAUSE_COOLDOWN_MS;
    }
    if (!engine.audio.paused) {
      engine.positions[id] = engine.audio.currentTime || 0;
      engine.audio.pause();
    }
    emit();
  }

  function pauseAll() {
    Object.keys(engine.controllersByTab).forEach((tabId) => {
      try {
        engine.controllersByTab[tabId].resetHold();
      } catch {
        /* noop */
      }
    });
    if (engine.activeId) {
      pauseItem(engine.activeId, { clearPin: true });
    }
  }

  function pauseIfOtherTab(nextTabId) {
    engine.pauseCooldownUntil = Math.max(engine.pauseCooldownUntil, Date.now() + 450);
    Object.keys(engine.controllersByTab).forEach((tabId) => {
      try {
        engine.controllersByTab[tabId].resetHold();
      } catch {
        /* noop */
      }
    });
    if (engine.activeId) {
      const activeItem = engine.itemsById[engine.activeId];
      if (!activeItem || activeItem.tabId !== nextTabId) {
        pauseItem(engine.activeId, { clearPin: true });
        if (engine.needsUnlockHint) {
          engine.needsUnlockHint = false;
          unbindGlobalUnlock();
          emit();
        }
      }
    }
  }

  function seekDelta(item, delta) {
    const dur =
      engine.activeId === item.id && isFinite(engine.audio.duration) && engine.audio.duration > 0
        ? engine.audio.duration
        : engine.durations[item.id] || 0;
    const base = engine.activeId === item.id ? engine.audio.currentTime || 0 : engine.positions[item.id] || 0;
    const maxSec = dur > 0 ? dur : 9999;
    const next = Math.max(0, Math.min(maxSec, base + delta));
    engine.positions[item.id] = next;
    if (engine.activeId === item.id) {
      try {
        engine.audio.currentTime = next;
      } catch {
        /* noop */
      }
    }
    emit();
  }

  function seekRatio(item, ratio) {
    const dur =
      engine.activeId === item.id && isFinite(engine.audio.duration) && engine.audio.duration > 0
        ? engine.audio.duration
        : engine.durations[item.id] || 0;
    if (!dur) return;
    const target = Math.max(0, Math.min(dur, dur * ratio));
    engine.positions[item.id] = target;
    if (engine.activeId === item.id) {
      try {
        engine.audio.currentTime = target;
      } catch {
        /* noop */
      }
    }
    emit();
  }

  function cycleRate() {
    engine.rate = RATES[(RATES.indexOf(engine.rate) + 1) % RATES.length];
    engine.audio.playbackRate = engine.rate;
    emit();
  }

  function toggleCC() {
    engine.ccEnabled = !engine.ccEnabled;
    emit();
  }

  function mountAudioPlayer(container, item, options = {}) {
    if (!container || !item) return;

    engine.itemsById[item.id] = item;
    if (item.tabId) {
      engine.itemsByTab[item.tabId] = item;
    }

    const clean = cleanScript(item.script);
    const blocksState = {
      mode: 'ratio',
      blocks: buildFallbackBlocks(clean)
    };

    let showText = false;
    let triggerTimer = null;
    let isHovered = false;
    let isFocused = false;

    const nextBtnHtml = item.nextLabel
      ? `<button type="button" class="voice-ctl voice-next-btn" data-act="next">${escapeHtml(item.nextLabel)}</button>`
      : '';

    container.innerHTML = `
      <div class="voice-player" data-voice-id="${escapeHtml(item.id)}" data-audio-tab="${escapeHtml(item.tabId)}" tabindex="0">
        <div class="voice-top">
          <div class="voice-left">
            <button type="button" class="voice-play-btn" aria-label="Reproducir o pausar Audio Briefing">▶</button>
            <div class="voice-meta">
              <span class="voice-eyebrow">${escapeHtml(item.eyebrow || 'Audio Briefing')}</span>
              <div class="voice-title-row">
                <span class="voice-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="voice-title">${escapeHtml(item.title)}</span>
              </div>
            </div>
          </div>
          <div class="voice-controls">
            <button type="button" class="voice-ctl" data-act="back" title="Retroceder 10 segundos">-10s</button>
            <button type="button" class="voice-ctl" data-act="fwd" title="Avanzar 10 segundos">+10s</button>
            <button type="button" class="voice-ctl" data-act="rate" title="Velocidad de reproducción">1x</button>
            <button type="button" class="voice-ctl is-on" data-act="cc" title="Subtítulos karaoke">CC</button>
            <button type="button" class="voice-ctl" data-act="txt" title="Mostrar transcripción completa">Texto</button>
            ${nextBtnHtml}
          </div>
        </div>
        <div class="voice-progress-row">
          <div class="voice-bar" role="slider" aria-label="Progreso del audio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            <div class="voice-bar-fill"></div>
          </div>
          <span class="voice-time mono">0:00 / 0:00</span>
        </div>
        <div class="voice-reel" aria-live="polite"></div>
        <div class="voice-unlock hidden">Haz clic una vez para activar la reproducción automática del tour</div>
        <div class="voice-transcript hidden">${escapeHtml(clean)}</div>
      </div>
    `;

    const root = container.querySelector('.voice-player');
    const playBtn = root.querySelector('.voice-play-btn');
    const bar = root.querySelector('.voice-bar');
    const barFill = root.querySelector('.voice-bar-fill');
    const timeEl = root.querySelector('.voice-time');
    const reelEl = root.querySelector('.voice-reel');
    const unlockEl = root.querySelector('.voice-unlock');
    const transcriptEl = root.querySelector('.voice-transcript');
    const rateBtn = root.querySelector('[data-act="rate"]');
    const ccBtn = root.querySelector('[data-act="cc"]');
    const txtBtn = root.querySelector('[data-act="txt"]');
    const nextBtn = root.querySelector('[data-act="next"]');

    function renderState() {
      const isCurrent = engine.activeId === item.id;
      const isPlaying = isCurrent && !engine.audio.paused;
      const cur = isCurrent ? engine.audio.currentTime || 0 : engine.positions[item.id] || 0;
      const dur =
        isCurrent && isFinite(engine.audio.duration) && engine.audio.duration > 0
          ? engine.audio.duration
          : engine.durations[item.id] || 0;
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;

      root.classList.toggle('is-playing', isPlaying);
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');

      barFill.style.width = `${pct.toFixed(2)}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      rateBtn.textContent = `${engine.rate}x`;
      ccBtn.classList.toggle('is-on', engine.ccEnabled);
      ccBtn.setAttribute('aria-pressed', engine.ccEnabled ? 'true' : 'false');
      txtBtn.classList.toggle('is-on', showText);
      txtBtn.setAttribute('aria-pressed', showText ? 'true' : 'false');
      transcriptEl.classList.toggle('hidden', !showText);
      unlockEl.classList.toggle('hidden', !(isCurrent && engine.needsUnlockHint));

      const currentBlocks = blocksState.blocks;
      if (!engine.ccEnabled || !currentBlocks.length) {
        reelEl.classList.add('hidden');
      } else {
        reelEl.classList.remove('hidden');
        const lookupTime =
          blocksState.mode === 'seconds' ? cur : dur > 0 ? cur / dur : 0;
        const activeBlock = findActiveBlock(currentBlocks, lookupTime);
        if (activeBlock) {
          const showHighlight = isPlaying || cur > 0;
          reelEl.innerHTML = activeBlock.words
            .map((wObj) => {
              let cls = 'reel-word';
              if (showHighlight) {
                if (lookupTime >= wObj.start && lookupTime <= wObj.end) cls += ' is-active';
                else if (lookupTime > wObj.end) cls += ' is-past';
              }
              return `<span class="${cls}">${escapeHtml(wObj.word)}</span>`;
            })
            .join(' ');
        }
      }
    }

    function cancelTriggerAndMarkPointer() {
      clearTimeout(triggerTimer);
      engine.lastPointerDownTs = Date.now();
    }

    root.querySelectorAll('.voice-ctl, .voice-play-btn, .voice-bar').forEach((el) => {
      el.addEventListener('pointerdown', cancelTriggerAndMarkPointer);
      el.addEventListener('click', cancelTriggerAndMarkPointer);
    });

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cancelTriggerAndMarkPointer();
      const isPlaying = engine.activeId === item.id && !engine.audio.paused;
      if (isPlaying) {
        pauseItem(item.id, { clearPin: true });
      } else {
        playItem(item, { pin: true });
      }
    });

    root.querySelector('[data-act="back"]').addEventListener('click', (e) => {
      e.stopPropagation();
      seekDelta(item, -10);
    });

    root.querySelector('[data-act="fwd"]').addEventListener('click', (e) => {
      e.stopPropagation();
      seekDelta(item, 10);
    });

    rateBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cycleRate();
    });

    ccBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCC();
    });

    txtBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      showText = !showText;
      renderState();
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cancelTriggerAndMarkPointer();
        engine.unlocked = true;
        engine.needsUnlockHint = false;
        unbindGlobalUnlock();

        if (item.nextTab) {
          const nextItem = engine.itemsByTab[item.nextTab];
          if (typeof engine.onTabRequest === 'function') {
            engine.onTabRequest(item.nextTab);
          }
          if (nextItem) {
            playItem(nextItem, { pin: true });
          }
        } else {
          spotlightTarget(item.actionTarget || '#mcp-server-card');
        }
      });
    }

    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = bar.getBoundingClientRect();
      if (!rect.width) return;
      seekRatio(item, Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    });

    bar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        seekDelta(item, -5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        seekDelta(item, 5);
      }
    });

    function schedulePlay() {
      clearTimeout(triggerTimer);
      triggerTimer = setTimeout(() => {
        if (!root.closest('.tab-panel.active')) return;
        if (Date.now() < engine.pauseCooldownUntil) return;
        if (!isHovered && !isFocused) return;
        if (engine.activeId === item.id && !engine.audio.paused) return;
        playItem(item, { pin: false });
      }, HOVER_DEBOUNCE_MS);
    }

    function maybePause() {
      clearTimeout(triggerTimer);
      if (!isHovered && !isFocused && engine.activeId === item.id && engine.pinnedId !== item.id) {
        pauseItem(item.id, { clearPin: false });
      }
    }

    function resetHold() {
      clearTimeout(triggerTimer);
      isHovered = false;
      isFocused = false;
    }

    if (item.tabId) {
      engine.controllersByTab[item.tabId] = { resetHold };
    }

    const zone = options.hoverZoneEl || root;
    zone.addEventListener('mouseenter', () => {
      if (!root.closest('.tab-panel.active')) return;
      if (Date.now() < engine.pauseCooldownUntil) return;
      isHovered = true;
      schedulePlay();
    });

    zone.addEventListener('mouseleave', () => {
      isHovered = false;
      maybePause();
    });

    zone.addEventListener('focusin', (e) => {
      if (!root.closest('.tab-panel.active')) return;
      if (Date.now() < engine.pauseCooldownUntil) return;
      if (Date.now() - engine.lastPointerDownTs < 250) return;
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('.voice-ctl, .voice-play-btn, .voice-bar')) {
        return;
      }
      isFocused = true;
      schedulePlay();
    });

    zone.addEventListener('focusout', (e) => {
      if (!zone.contains(e.relatedTarget)) {
        isFocused = false;
        maybePause();
      }
    });

    if (item.timestampsSrc && typeof fetch === 'function') {
      fetch(item.timestampsSrc)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!json) return;
          if (typeof json.duration === 'number' && isFinite(json.duration) && json.duration > 0) {
            engine.durations[item.id] = json.duration;
          }
          if (Array.isArray(json.words) && json.words.length > 0) {
            const realBlocks = buildTimestampBlocks(json.words);
            if (realBlocks.length > 0) {
              blocksState.mode = 'seconds';
              blocksState.blocks = realBlocks;
            }
          }
          if (typeof json.text === 'string' && json.text.trim()) {
            transcriptEl.textContent = cleanScript(json.text);
          }
          renderState();
        })
        .catch(() => {
          /* Fallback to weighted estimation */
        });
    }

    engine.listeners.add(renderState);
    renderState();
  }

  function registerTabHandler(fn) {
    engine.onTabRequest = typeof fn === 'function' ? fn : null;
  }

  function playTab(tabId, opts = { pin: true }) {
    const item = engine.itemsByTab[tabId];
    if (item) {
      playItem(item, opts);
    }
  }

  window.GEO_AUDIO = {
    mount: mountAudioPlayer,
    pauseAll,
    pauseIfOtherTab,
    playTab,
    registerTabHandler,
    engine
  };
})();
