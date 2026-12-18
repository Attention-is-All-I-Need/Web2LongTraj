/* Optional motion: reading and every data control also work without this file. */
(() => {
  'use strict';
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const contents = document.querySelector('.contents nav');
  const viewer = document.querySelector('#figure-dialog');
  const selectors = new Map();
  const scenes = [];
  let closeTimer;

  // Keep a heading and its explanation in the same scroll scene. No text moves.
  function markScene(element) {
    element.classList.add('scroll-scene');
    scenes.push(element);
  }
  function groupNarrative(parent) {
    let pending = [];
    function flush() {
      if (!pending.length) return;
      const wrapper = document.createElement('div');
      pending[0].before(wrapper);
      pending.forEach(element => wrapper.append(element));
      markScene(wrapper);
      pending = [];
    }
    [...parent.children].forEach(element => {
      if (element.matches('.chapter-kicker, h2, h3, p')) {
        // A subsection heading begins a fresh narrative, with its own body.
        if (element.matches('h3') && pending.some(item => item.matches('p:not(.operator-name)'))) flush();
        pending.push(element);
        return;
      }
      if (pending.length && !pending.some(item => item.matches('p:not(.operator-name)'))) {
        pending.push(element);
        flush();
        return;
      }
      flush();
      if (element.matches('.operator-panel')) groupNarrative(element);
      else if (element.matches('.recipe-guide')) {
        const heading = document.createElement('div');
        element.prepend(heading);
        [...element.children].filter(item => item.matches('h3, p')).forEach(item => heading.append(item));
        markScene(heading);
        element.querySelectorAll('dl > div').forEach(markScene);
      } else if (element.matches('.insight-list')) {
        [...element.children].forEach(markScene);
      } else markScene(element);
    });
    flush();
  }
  document.querySelectorAll('.chapter').forEach(groupNarrative);
  document.querySelectorAll('.thesis-inner, .resources').forEach(markScene);

  // A single CSS transition fades each complete scene after it enters the
  // reading area. Its visible state persists; finishing never resets opacity.
  let sceneObserver;
  let pendingFrame = false;
  const nearby = new Set();
  function isInReadingArea(rect, height) {
    return rect.top < height * .86 && rect.bottom > height * .10;
  }
  function updateScenes() {
    pendingFrame = false;
    if (preference.matches) return;
    const height = window.innerHeight;
    const states = [...nearby].map(element => {
      const rect = element.getBoundingClientRect();
      return [element, isInReadingArea(rect, height), rect.top < height * 1.25 && rect.bottom > -height * .25];
    });
    states.forEach(([element, visible, close]) => {
      element.classList.toggle('is-nearby', close);
      element.classList.toggle('is-visible', visible);
    });
  }
  function requestSceneUpdate() {
    if (!pendingFrame && !preference.matches) {
      pendingFrame = true;
      requestAnimationFrame(updateScenes);
    }
  }
  function configureScroll() {
    sceneObserver?.disconnect();
    nearby.clear();
    root.classList.remove('scroll-fade');
    scenes.forEach(element => element.classList.remove('is-visible', 'is-nearby'));
    if (preference.matches) return;
    scenes.forEach(element => nearby.add(element));
    updateScenes();
    root.classList.add('scroll-fade');
    if ('IntersectionObserver' in window) {
      sceneObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            nearby.add(entry.target);
            entry.target.classList.add('is-nearby');
          }
          else {
            nearby.delete(entry.target);
            entry.target.classList.remove('is-visible', 'is-nearby');
          }
        });
        requestSceneUpdate();
      }, {rootMargin: '25% 0px'});
      scenes.forEach(element => sceneObserver.observe(element));
    }
  }
  window.addEventListener('scroll', requestSceneUpdate, {passive: true});
  window.addEventListener('resize', requestSceneUpdate, {passive: true});

  // Keep the final values available without motion or JavaScript. Only the
  // visual digits count up, once, when the result card reaches the reading area.
  const gains = document.querySelector('#result-gains');
  let gainObserver;
  let gainTimer;
  let gainFrame;
  let gainsStarted = false;
  const gainCounters = [];
  function finishGainCounts() {
    clearTimeout(gainTimer);
    cancelAnimationFrame(gainFrame);
    gainObserver?.disconnect();
    gainCounters.forEach(counter => { counter.visual.textContent = counter.final; });
    gainsStarted = true;
  }
  function startGainCounts() {
    if (gainsStarted) return;
    gainsStarted = true;
    gainObserver.disconnect();
    // Let the card's existing fade begin before its numbers accelerate.
    gainTimer = setTimeout(() => {
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / 720);
        const eased = 1 - Math.pow(1 - progress, 3);
        gainCounters.forEach(counter => {
          counter.visual.textContent = progress === 1 ? counter.final : '+' + (counter.value * eased).toFixed(1);
        });
        if (progress < 1) gainFrame = requestAnimationFrame(tick);
      }
      gainFrame = requestAnimationFrame(tick);
    }, 120);
  }
  if (gains && !preference.matches && 'IntersectionObserver' in window) {
    gains.querySelectorAll(':scope > div > strong').forEach(strong => {
      const number = [...strong.childNodes].find(node => node.nodeType === Node.TEXT_NODE && /^\s*\+\d+(?:\.\d+)?\s*$/.test(node.textContent));
      if (!number) return;
      const final = number.textContent.trim();
      const visual = document.createElement('span');
      visual.className = 'count-up-value';
      visual.setAttribute('aria-hidden', 'true');
      visual.textContent = '+0.0';
      const accessible = document.createElement('span');
      accessible.className = 'sr-only';
      accessible.textContent = final;
      number.replaceWith(accessible, visual);
      gainCounters.push({visual, final, value: Number(final)});
    });
    if (gainCounters.length) {
      gainObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) startGainCounts();
      }, {rootMargin: '-10% 0px -14% 0px', threshold: .08});
      gainObserver.observe(gains);
      window.addEventListener('beforeprint', finishGainCounts);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && gainsStarted) finishGainCounts();
      });
    }
  }

  function positionSelection(group) {
    const state = selectors.get(group);
    if (!state || state.drag?.moved) return;
    const index = state.buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    const box = state.boxes[index];
    if (!box) return;
    state.indicator.style.width = box.width + 'px';
    state.indicator.style.height = box.height + 'px';
    state.indicator.style.transform = `translate3d(${box.left}px,${box.top}px,0)`;
  }
  function measureSelector(group) {
    const state = selectors.get(group);
    if (!group.offsetWidth) return;
    const bounds = group.getBoundingClientRect();
    state.left = bounds.left;
    state.boxes = state.buttons.map(button => ({
      left: button.offsetLeft, top: button.offsetTop,
      width: button.offsetWidth, height: button.offsetHeight,
      center: button.offsetLeft + button.offsetWidth / 2
    }));
    positionSelection(group);
    group.classList.add('indicator-positioned');
  }
  function selectIndex(state, index) {
    if (state.buttons[index].getAttribute('aria-pressed') !== 'true') state.buttons[index].click();
  }
  function nearestIndex(state, center) {
    return state.boxes.reduce((best, box, index) =>
      Math.abs(box.center - center) < Math.abs(state.boxes[best].center - center) ? index : best, 0);
  }

  document.querySelectorAll('.result-controls').forEach(group => {
    const indicator = document.createElement('span');
    indicator.className = 'selection-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    group.prepend(indicator);
    group.classList.add('motion-selector');
    const state = {indicator, buttons: [...group.querySelectorAll('button')], boxes: [], drag: null, suppressUntil: 0};
    selectors.set(group, state);
    measureSelector(group);
    requestAnimationFrame(() => group.classList.add('indicator-ready'));
    group.addEventListener('click', event => {
      if (event.isTrusted && event.detail > 0 && performance.now() < state.suppressUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    group.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const button = event.target.closest('button');
      if (!button) return;
      group.classList.add('pointer-interaction');
      measureSelector(group);
      const original = state.buttons.findIndex(item => item.getAttribute('aria-pressed') === 'true');
      const index = state.buttons.indexOf(button);
      state.drag = {
        id: event.pointerId, x: event.clientX, y: event.clientY, original,
        offset: event.clientX - state.left - state.boxes[index].center, moved: false
      };
      state.suppressUntil = performance.now() + 600;
      selectIndex(state, index);
      button.focus({preventScroll: true});
      group.setPointerCapture(event.pointerId);
    });
    group.addEventListener('pointermove', event => {
      const drag = state.drag;
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        endDrag(true);
        return;
      }
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      group.classList.add('is-dragging');
      const first = state.boxes[0].center;
      const last = state.boxes[state.boxes.length - 1].center;
      const center = Math.max(first, Math.min(last, event.clientX - state.left - drag.offset));
      const index = nearestIndex(state, center);
      selectIndex(state, index);
      const box = state.boxes[index];
      indicator.style.width = box.width + 'px';
      indicator.style.transform = `translate3d(${center - box.width / 2}px,${box.top}px,0)`;
    });
    function endDrag(cancelled = false) {
      if (!state.drag) return;
      const drag = state.drag;
      state.drag = null;
      state.suppressUntil = performance.now() + 350;
      group.classList.remove('is-dragging');
      if (cancelled) selectIndex(state, drag.original);
      positionSelection(group);
      if (!cancelled) state.buttons.find(button => button.getAttribute('aria-pressed') === 'true')?.focus({preventScroll: true});
      if (group.hasPointerCapture(drag.id)) group.releasePointerCapture(drag.id);
    }
    group.addEventListener('pointerup', () => endDrag());
    group.addEventListener('pointercancel', () => endDrag(true));
    group.addEventListener('lostpointercapture', () => endDrag());
    group.addEventListener('keydown', () => group.classList.remove('pointer-interaction'));
  });

  function positionContents(link) {
    if (!contents || !link || !contents.offsetWidth) return;
    contents.style.setProperty('--contents-y', link.offsetTop + 'px');
    contents.style.setProperty('--contents-height', link.offsetHeight + 'px');
  }
  if (contents) {
    const indicator = document.createElement('span');
    indicator.className = 'contents-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    contents.append(indicator);
    positionContents(contents.querySelector('a.active'));
  }
  function refreshPositions() {
    selectors.forEach((state, group) => measureSelector(group));
    positionContents(contents?.querySelector('a.active'));
    requestSceneUpdate();
  }
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(refreshPositions);
    selectors.forEach((state, group) => sizes.observe(group));
    scenes.forEach(element => sizes.observe(element));
    if (contents) sizes.observe(contents);
  } else window.addEventListener('resize', refreshPositions, {passive: true});
  document.fonts?.ready.then(refreshPositions);
  document.querySelectorAll('details').forEach(details => details.addEventListener('toggle', refreshPositions));

  function finishClosing() {
    clearTimeout(closeTimer);
    viewer.classList.remove('is-closing');
    if (viewer.open) viewer.close();
  }
  function closeFigure() {
    if (!viewer.open || viewer.classList.contains('is-closing')) return;
    if (preference.matches) return finishClosing();
    viewer.classList.add('is-closing');
    closeTimer = setTimeout(finishClosing, 200);
  }
  viewer.addEventListener('animationend', event => {
    if (event.animationName === 'figure-exit') finishClosing();
  });
  viewer.addEventListener('close', () => {
    clearTimeout(closeTimer);
    viewer.classList.remove('is-closing');
  });
  window.Web2Motion = {selection: positionSelection, contents: positionContents, closeFigure};
  preference.addEventListener('change', () => {
    if (viewer.classList.contains('is-closing')) finishClosing();
    if (preference.matches) finishGainCounts();
    configureScroll();
    refreshPositions();
  });
  root.classList.add('motion-enhanced');
  configureScroll();
})();
