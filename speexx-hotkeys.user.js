// ==UserScript==
// @name         Speexx Exercise Hotkeys
// @namespace    https://github.com/gogamid/userscripts
// @version      1.1.0
// @description  Keyboard and two-finger touch shortcuts for Speexx exercises: play sentence, play recording, record, previous/next exercise
// @author       gogamid
// @match        https://portal.speexx.com/articles/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const ACTIONS = {
    p: { selectors: ['.play-button'], label: 'play sentence' },
    u: { selectors: ['.replay-button'], label: 'play recording' },
    r: { selectors: ['.microphone-button'], label: 'record' },
    h: {
      selectors: [
        '.exercises-large-navigation .previous-exercise-arrow',
        '.exercises-small-navigation .previous-exercise-arrow',
      ],
      label: 'previous exercise',
    },
    l: {
      selectors: [
        '.exercises-large-navigation .next-exercise-arrow',
        '.exercises-small-navigation .next-exercise-arrow',
      ],
      label: 'next exercise',
    },
  };

  // Two-finger gesture tuning (CSS pixels / milliseconds).
  const TAP_MAX_DIST = 12;
  const TAP_MAX_MS = 350;
  const SWIPE_MIN_DIST = 30;
  const SWIPE_MAX_MS = 800;
  const PINCH_MIN_DELTA = 12;

  function isEditable(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function findTarget(action) {
    for (const selector of action.selectors) {
      const el = document.querySelector(selector);
      if (el && !el.disabled && !el.classList.contains('disabled')) return el;
    }
    return null;
  }

  function triggerAction(key) {
    const action = ACTIONS[key];
    if (!action) return false;
    const target = findTarget(action);
    if (!target) return false;
    target.click();
    console.debug('[speexx-hotkeys]', key, '->', action.label);
    return action.label;
  }

  let toastEl = null;
  let toastTimer = null;

  function showToast(text) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      Object.assign(toastEl.style, {
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(0, 0, 0, 0.78)',
        color: '#fff',
        padding: '8px 14px',
        borderRadius: '999px',
        font: '14px/1.2 system-ui, -apple-system, sans-serif',
        zIndex: '2147483647',
        pointerEvents: 'none',
        opacity: '0',
        transition: 'opacity 0.15s ease',
        whiteSpace: 'nowrap',
      });
      (document.body || document.documentElement).appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.style.opacity = '0';
    }, 700);
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (isEditable(e.target) || isEditable(document.activeElement)) return;

      const action = ACTIONS[(e.key || '').toLowerCase()];
      if (!action) return;

      if (triggerAction(e.key.toLowerCase())) e.preventDefault();
    },
    true
  );

  function centroid(touches) {
    const a = touches[0];
    const b = touches[1];
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
  }

  let gesture = null;

  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 2) {
        if (e.touches.length > 2) gesture = null;
        return;
      }
      if (isEditable(e.target) || isEditable(document.activeElement)) return;
      const c = centroid(e.touches);
      gesture = {
        startX: c.x,
        startY: c.y,
        x: c.x,
        y: c.y,
        d: c.d,
        t: Date.now(),
        locked: false,
      };
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!gesture) return;
      if (e.touches.length !== 2) {
        if (e.touches.length > 2) gesture = null;
        return;
      }
      const c = centroid(e.touches);
      if (!gesture.locked) {
        const moved = Math.hypot(c.x - gesture.startX, c.y - gesture.startY);
        const spread = Math.abs(c.d - gesture.d);
        // Two fingers moving apart/together = pinch zoom: let the browser handle it.
        if (spread > PINCH_MIN_DELTA && spread > moved) {
          gesture = null;
          return;
        }
        if (moved < SWIPE_MIN_DIST) return;
        gesture.locked = true;
      }
      gesture.x = c.x;
      gesture.y = c.y;
      if (e.cancelable) e.preventDefault();
    },
    { capture: true, passive: false }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      if (!gesture || e.touches.length >= 2) return;

      const g = gesture;
      gesture = null;

      const dt = Date.now() - g.t;
      const dx = g.x - g.startX;
      const dy = g.y - g.startY;
      const dist = Math.hypot(dx, dy);

      let key = null;
      if (g.locked || dist >= SWIPE_MIN_DIST) {
        if (dt <= SWIPE_MAX_MS) {
          if (Math.abs(dx) >= Math.abs(dy)) {
            key = dx > 0 ? 'l' : 'h'; // swipe right = next, swipe left = previous
          } else {
            key = dy < 0 ? 'r' : 'u'; // swipe up = record, swipe down = play recording
          }
        }
      } else if (dist <= TAP_MAX_DIST && dt <= TAP_MAX_MS) {
        key = 'p'; // two-finger tap = play sentence
      }

      if (!key) return;
      const label = triggerAction(key);
      if (label) {
        if (e.cancelable) e.preventDefault();
        showToast(label);
      }
    },
    { capture: true, passive: false }
  );

  document.addEventListener(
    'touchcancel',
    () => {
      gesture = null;
    },
    { capture: true, passive: true }
  );
})();
