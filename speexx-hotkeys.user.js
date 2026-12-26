// ==UserScript==
// @name         Speexx Exercise Hotkeys
// @namespace    https://github.com/gogamid/userscripts
// @version      1.0.0
// @description  Keyboard shortcuts for Speexx exercises: p play sentence, u play recording, r record, h previous exercise, l next exercise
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

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (isEditable(e.target) || isEditable(document.activeElement)) return;

      const action = ACTIONS[(e.key || '').toLowerCase()];
      if (!action) return;

      const target = findTarget(action);
      if (!target) return;

      target.click();
      console.debug('[speexx-hotkeys]', e.key.toLowerCase(), '->', action.label);
      e.preventDefault();
    },
    true
  );
})();
