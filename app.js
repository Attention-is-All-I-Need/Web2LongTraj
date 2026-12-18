'use strict';

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];

const citationButton = qs('#copy-citation');
let citationTimer;
citationButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(qs('#bibtex').textContent);
  citationButton.textContent = 'Copied';
  clearTimeout(citationTimer);
  citationTimer = setTimeout(() => {
    citationButton.textContent = 'Copy BibTeX';
  }, 2000);
});

const distances = [
  {window: '64K', distance: '52K tokens', episodes: '33 episodes'},
  {window: '128K', distance: '109K tokens', episodes: '69 episodes'},
  {window: '256K', distance: '227K tokens', episodes: '143 episodes'}
];
const contextWindow = qs('#context-window');
const contextSlider = qs('.context-slider');
function setContextWindow(position, snap = false) {
  const value = Math.max(0, Math.min(2, Number(position)));
  const index = Math.round(value);
  const item = distances[index];
  contextWindow.value = snap ? index : value;
  contextSlider.style.setProperty('--window-position', (snap ? index : value) / 2);
  contextWindow.setAttribute('aria-valuetext', item.window + ' context window');
  qs('#context-window-value').textContent = item.window;
  qs('#distance').textContent = item.distance;
  qs('#detour-count').textContent = item.episodes;
  qs('#detour').dataset.level = index;
}
contextWindow.addEventListener('input', () => setContextWindow(contextWindow.value));
contextWindow.addEventListener('change', () => {
  contextSlider.classList.remove('is-dragging');
  setContextWindow(contextWindow.value, true);
});
contextWindow.addEventListener('pointerdown', () => contextSlider.classList.add('is-dragging'));
function finishContextDrag() {
  if (!contextSlider.classList.contains('is-dragging')) return;
  contextSlider.classList.remove('is-dragging');
  setContextWindow(contextWindow.value, true);
}
window.addEventListener('pointerup', finishContextDrag);
contextWindow.addEventListener('pointercancel', finishContextDrag);
contextWindow.addEventListener('keydown', event => {
  let index = Math.round(Number(contextWindow.value));
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') index++;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') index--;
  else if (event.key === 'Home') index = 0;
  else if (event.key === 'End') index = 2;
  else return;
  event.preventDefault();
  setContextWindow(index, true);
});

const experimentData = {
  main: {
    labelColumns: ['Data recipe'],
    metrics: ['BFCL-V4', 'InterCode-Bash', 'τ²-bench', 'LongMemEval', 'AMA-Bench', 'CL-bench', 'MBPP+', 'BigCodeBench'],
    settings: {
      '7b-instruct': {
        tab: '7B · Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [23.9, 75.8, 9.0, 23.3, 24.6, 20.3, 45.2, 24.5]},
          {labels: ['SeedTraj'], values: [25.4, 77.6, 10.8, 28.2, 25.2, 22.0, 47.1, 25.4]},
          {labels: ['SeedTraj + AnchorStretch'], values: [29.1, 80.2, 11.0, 29.9, 27.0, 23.7, 50.8, 26.8]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [25.9, 79.5, 12.9, 30.1, 26.8, 22.1, 49.7, 26.3]},
          {labels: ['Web2LongTraj'], values: [29.5, 80.6, 12.6, 30.5, 27.8, 23.8, 52.1, 27.5], highlight: true}
        ]
      },
      '7b-think': {
        tab: '7B · Think',
        caption: 'Olmo-3-7B · Think SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [12.6, 60.9, 17.7, 21.7, 12.6, 14.5, 24.1, 19.0]},
          {labels: ['SeedTraj'], values: [23.0, 68.9, 19.7, 26.5, 16.6, 15.8, 33.3, 21.2]},
          {labels: ['SeedTraj + AnchorStretch'], values: [24.3, 70.0, 19.8, 32.6, 20.9, 16.3, 36.0, 21.3]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [23.4, 69.0, 24.0, 26.1, 19.0, 15.6, 35.4, 21.3]},
          {labels: ['Web2LongTraj'], values: [25.3, 78.1, 27.2, 33.9, 21.3, 17.2, 36.0, 23.4], highlight: true}
        ]
      },
      '32b-instruct': {
        tab: '32B · Instruct',
        caption: 'Olmo-3-32B · Instruct SFT · fixed 40B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [31.3, 81.1, 14.7, 14.4, 31.9, 28.5, 56.3, 36.8]},
          {labels: ['SeedTraj'], values: [31.7, 81.7, 14.0, 19.6, 32.9, 28.4, 55.8, 37.0]},
          {labels: ['SeedTraj + AnchorStretch'], values: [32.1, 84.0, 14.9, 23.4, 33.0, 29.4, 58.2, 37.4]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [32.7, 83.2, 14.2, 25.4, 32.0, 29.4, 56.9, 36.1]},
          {labels: ['Web2LongTraj'], values: [33.2, 84.8, 16.6, 27.4, 33.3, 30.2, 59.5, 37.3], highlight: true}
        ]
      },
      '32b-think': {
        tab: '32B · Think',
        caption: 'Olmo-3-32B · Think SFT · fixed 40B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [27.2, 70.8, 27.4, 37.0, 20.8, 27.0, 46.0, 34.7]},
          {labels: ['SeedTraj'], values: [28.4, 77.4, 28.1, 28.2, 20.8, 27.4, 51.3, 36.1]},
          {labels: ['SeedTraj + AnchorStretch'], values: [29.7, 79.2, 29.1, 44.0, 24.9, 27.8, 52.6, 36.2]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [29.6, 75.4, 28.8, 38.0, 25.0, 26.6, 51.1, 34.6]},
          {labels: ['Web2LongTraj'], values: [30.8, 80.0, 38.8, 43.2, 27.9, 28.2, 52.9, 35.7], highlight: true}
        ]
      }
    },
    sources: ['tab:exp:main']
  },
  additive: {
    labelColumns: ['Data recipe'],
    metrics: ['BFCL-V4', 'InterCode-Bash', 'τ²-bench', 'LongMemEval', 'AMA-Bench', 'CL-bench', 'MBPP+', 'BigCodeBench'],
    settings: {
      instruct: {
        tab: 'Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · 150B versus 150B + 12B tokens',
        rows: [
          {labels: ['Olmo 3 long data (150B)'], values: [27.1, 77.0, 12.1, 25.6, 26.3, 23.4, 50.8, 26.1]},
          {labels: ['Olmo 3 long data (150B) + Web2LongTraj (12B)'], values: [29.1, 80.3, 12.4, 28.0, 30.5, 24.2, 53.7, 32.6], highlight: true}
        ]
      },
      think: {
        tab: 'Think',
        caption: 'Olmo-3-7B · Think SFT · 150B versus 150B + 12B tokens',
        rows: [
          {labels: ['Olmo 3 long data (150B)'], values: [23.6, 75.0, 19.6, 26.6, 12.2, 16.0, 40.2, 16.1]},
          {labels: ['Olmo 3 long data (150B) + Web2LongTraj (12B)'], values: [24.8, 77.1, 22.3, 33.3, 17.3, 16.1, 41.5, 20.9], highlight: true}
        ]
      }
    },
    sources: ['tab:exp:additive']
  },
  environment: {
    labelColumns: ['Data recipe'],
    metrics: ['BFCL-V4', 'InterCode-Bash', 'τ²-bench', 'LongMemEval', 'AMA-Bench', 'CL-bench', 'MBPP+', 'BigCodeBench'],
    settings: {
      instruct: {
        tab: 'Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · fixed 60B-token budget',
        rows: [
          {labels: ['TOUCAN + Open-SWE-Traces'], values: [29.7, 77.1, 11.9, 29.4, 27.5, 23.1, 47.1, 27.4]},
          {labels: ['Web2LongTraj'], values: [29.5, 80.6, 12.6, 30.5, 27.8, 23.8, 52.1, 27.5], highlight: true}
        ]
      },
      think: {
        tab: 'Think',
        caption: 'Olmo-3-7B · Think SFT · fixed 60B-token budget',
        rows: [
          {labels: ['TOUCAN + Open-SWE-Traces'], values: [24.8, 76.9, 27.0, 31.4, 20.8, 16.5, 33.3, 21.8]},
          {labels: ['Web2LongTraj'], values: [25.3, 78.1, 27.2, 33.9, 21.3, 17.2, 36.0, 23.4], highlight: true}
        ]
      }
    },
    sources: ['tab:exp:environment']
  },
  placement: {
    labelColumns: ['Data recipe'],
    metrics: ['BFCL-V4', 'InterCode-Bash', 'τ²-bench', 'LongMemEval', 'AMA-Bench', 'CL-bench', 'MBPP+', 'BigCodeBench', 'Avg.'],
    settings: {
      instruct: {
        tab: 'Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Web2LongTraj (SFT)'], values: [29.1, 80.3, 12.9, 30.4, 27.0, 23.9, 51.6, 27.0, 35.3]},
          {labels: ['Web2LongTraj (Mid-Training)'], values: [29.5, 80.6, 12.6, 30.5, 27.8, 23.8, 52.1, 27.5, 35.6], highlight: true}
        ]
      },
      think: {
        tab: 'Think',
        caption: 'Olmo-3-7B · Think SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Web2LongTraj (SFT)'], values: [24.4, 76.7, 27.3, 34.0, 21.0, 16.9, 35.7, 23.0, 32.4]},
          {labels: ['Web2LongTraj (Mid-Training)'], values: [25.3, 78.1, 27.2, 33.9, 21.3, 17.2, 36.0, 23.4, 32.8], highlight: true}
        ]
      }
    },
    sources: ['tab:exp:sft_vs_mid']
  },
  ablation: {
    labelColumns: ['Data recipe / variant'],
    metrics: ['BFCL-V4', 'InterCode-Bash', 'τ²-bench', 'LongMemEval', 'AMA-Bench', 'CL-bench', 'MBPP+', 'BigCodeBench'],
    settings: {
      instruct: {
        tab: 'Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · fixed 60B-token budget',
        rows: [
          {labels: ['SeedTraj'], values: [25.4, 77.6, 10.8, 28.2, 25.2, 22.0, 47.1, 25.4], group: 'Agent form and observation audit'},
          {labels: ['raw web data instead of trajectories'], values: [24.4, 77.4, 9.7, 22.6, 21.8, 21.6, 46.0, 25.2], group: 'Agent form and observation audit'},
          {labels: ['w/o observation audit'], values: [24.0, 76.2, 9.4, 20.8, 24.9, 20.1, 46.3, 24.5], group: 'Agent form and observation audit'},
          {labels: ['SeedTraj + AnchorStretch'], values: [29.1, 80.2, 11.0, 29.9, 27.0, 23.7, 50.8, 26.8], group: 'Dependency stretching and retrieval'},
          {labels: ['w/o dependency split'], values: [27.6, 78.9, 10.4, 20.1, 25.6, 21.7, 49.5, 25.2], group: 'Dependency stretching and retrieval'},
          {labels: ['random instead of hybrid retrieval'], values: [27.1, 77.0, 10.8, 24.9, 25.2, 21.7, 49.7, 25.2], group: 'Dependency stretching and retrieval'},
          {labels: ['lexical instead of hybrid retrieval'], values: [27.2, 78.0, 10.3, 20.8, 24.9, 21.6, 47.1, 27.5], group: 'Dependency stretching and retrieval'},
          {labels: ['SeedTraj + ArtifactStitch'], values: [25.9, 79.5, 12.9, 30.1, 26.8, 22.1, 49.7, 26.3], group: 'Multi-task session composition'},
          {labels: ['random grouping instead of graph walks'], values: [24.8, 77.3, 12.6, 24.4, 26.2, 22.6, 48.9, 25.1], group: 'Multi-task session composition'}
        ]
      },
      think: {
        tab: 'Think',
        caption: 'Olmo-3-7B · Think SFT · fixed 60B-token budget',
        rows: [
          {labels: ['SeedTraj'], values: [23.0, 68.9, 19.7, 26.5, 16.6, 15.8, 33.3, 21.2], group: 'Agent form and observation audit'},
          {labels: ['raw web data instead of trajectories'], values: [21.2, 67.6, 17.4, 24.3, 14.7, 15.3, 30.7, 20.3], group: 'Agent form and observation audit'},
          {labels: ['w/o observation audit'], values: [20.6, 63.5, 16.9, 24.0, 15.2, 14.6, 31.7, 20.0], group: 'Agent form and observation audit'},
          {labels: ['SeedTraj + AnchorStretch'], values: [24.3, 70.0, 19.8, 32.6, 20.9, 16.3, 36.0, 21.3], group: 'Dependency stretching and retrieval'},
          {labels: ['w/o dependency split'], values: [23.2, 67.3, 21.0, 24.5, 19.0, 14.3, 31.5, 20.9], group: 'Dependency stretching and retrieval'},
          {labels: ['random instead of hybrid retrieval'], values: [21.6, 68.5, 19.4, 26.8, 16.6, 15.6, 30.2, 20.0], group: 'Dependency stretching and retrieval'},
          {labels: ['lexical instead of hybrid retrieval'], values: [23.6, 69.0, 18.7, 28.6, 24.0, 14.6, 31.7, 20.4], group: 'Dependency stretching and retrieval'},
          {labels: ['SeedTraj + ArtifactStitch'], values: [23.4, 69.0, 24.0, 26.1, 19.0, 15.6, 35.4, 21.3], group: 'Multi-task session composition'},
          {labels: ['random grouping instead of graph walks'], values: [24.1, 60.2, 21.2, 27.1, 17.2, 15.1, 31.7, 20.2], group: 'Multi-task session composition'}
        ]
      }
    },
    sources: ['tab:exp:ablations'],
    showGroups: true
  },
  general: {
    labelColumns: ['Data recipe'],
    metrics: ['MMLU', 'MMLU-Pro', 'GPQA-Diamond', 'BBH', 'IFEval'],
    settings: {
      instruct: {
        tab: 'Instruct',
        caption: 'Olmo-3-7B · Instruct SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [59.7, 31.7, 30.3, 41.6, 80.4]},
          {labels: ['SeedTraj'], values: [59.4, 31.4, 29.3, 42.1, 80.4]},
          {labels: ['SeedTraj + AnchorStretch'], values: [59.1, 31.5, 33.3, 43.6, 81.0]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [59.0, 32.5, 28.3, 42.2, 79.1]},
          {labels: ['Web2LongTraj'], values: [58.8, 32.1, 30.8, 43.8, 80.0], highlight: true}
        ]
      },
      think: {
        tab: 'Think',
        caption: 'Olmo-3-7B · Think SFT · fixed 60B-token budget',
        rows: [
          {labels: ['Olmo 3 long data'], values: [68.5, 46.3, 26.8, 54.2, 64.7]},
          {labels: ['SeedTraj'], values: [68.7, 46.9, 25.3, 61.3, 61.9]},
          {labels: ['SeedTraj + AnchorStretch'], values: [68.8, 45.5, 30.8, 59.0, 67.5]},
          {labels: ['SeedTraj + ArtifactStitch'], values: [68.4, 47.2, 24.7, 57.2, 64.3]},
          {labels: ['Web2LongTraj'], values: [69.0, 47.0, 30.3, 63.5, 67.3], highlight: true}
        ]
      }
    },
    sources: ['tab:exp:general']
  }
};

function renderExperiment(panel, settingKey) {
  const spec = experimentData[panel.dataset.experiment];
  const setting = spec.settings[settingKey];
  const table = panel.querySelector('table');
  table.querySelector('caption').textContent = setting.caption;
  const maxima = new Map();
  setting.rows.forEach(row => {
    const group = row.group || '';
    const current = maxima.get(group) || row.values.map(() => -Infinity);
    maxima.set(group, current.map((value, i) => Math.max(value, row.values[i])));
  });
  const body = table.querySelector('tbody');
  const fragment = document.createDocumentFragment();
  let previousGroup = null;
  setting.rows.forEach(row => {
    const group = row.group || '';
    if (spec.showGroups && group !== previousGroup) {
      const groupRow = document.createElement('tr');
      groupRow.className = 'table-group-row';
      const heading = document.createElement('th');
      heading.colSpan = spec.labelColumns.length + spec.metrics.length;
      heading.textContent = group;
      groupRow.append(heading);
      fragment.append(groupRow);
    }
    const tr = document.createElement('tr');
    tr.classList.toggle('highlight-recipe', Boolean(row.highlight));
    tr.classList.toggle('group-start', previousGroup !== null && group !== previousGroup);
    row.labels.forEach(label => {
      const cell = document.createElement('th');
      cell.scope = 'row';
      cell.className = 'recipe-name';
      cell.textContent = label;
      tr.append(cell);
    });
    row.values.forEach((value, i) => {
      const td = document.createElement('td');
      if (value === maxima.get(group)[i]) {
        const strong = document.createElement('strong');
        strong.textContent = value.toFixed(1);
        td.append(strong);
      } else td.textContent = value.toFixed(1);
      tr.append(td);
    });
    fragment.append(tr);
    previousGroup = group;
  });
  body.replaceChildren(fragment);
}

qsa('[data-experiment]').forEach(panel => {
  const buttons = [...panel.querySelectorAll('[data-experiment-setting]')];
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach(item => {
        item.classList.toggle('selected', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      if (panel.dataset.activeSetting !== button.dataset.experimentSetting) {
        renderExperiment(panel, button.dataset.experimentSetting);
        panel.dataset.activeSetting = button.dataset.experimentSetting;
      }
      window.Web2Motion?.selection(button.closest('.result-controls'));
      requestReadingUpdate();
    });
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[next].click();
      buttons[next].focus();
    });
  });
});

const figureDialog = qs('#figure-dialog');
const dialogImage = qs('#figure-dialog-image');
const zoomButton = qs('#figure-zoom');
let figureTrigger = null;

function setFigureZoom(zoomed) {
  figureDialog.classList.toggle('is-zoomed', zoomed);
  zoomButton.setAttribute('aria-pressed', String(zoomed));
  zoomButton.textContent = zoomed ? 'Fit to window' : 'Zoom in';
  const viewport = figureDialog.querySelector('.figure-dialog-scroll');
  viewport.scrollLeft = 0;
  viewport.scrollTop = 0;
}

qsa('.figure-image').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  figureTrigger = link;
  const sourceImage = link.querySelector('img');
  dialogImage.src = sourceImage.getAttribute('src');
  dialogImage.alt = sourceImage.alt;
  qs('#figure-dialog-title').textContent = link.dataset.figureTitle;
  qs('#figure-dialog-caption').textContent = link.closest('figure').querySelector('figcaption').textContent;
  setFigureZoom(false);
  document.documentElement.classList.add('figure-viewer-open');
  figureDialog.showModal();
}));
zoomButton.addEventListener('click', () => setFigureZoom(!figureDialog.classList.contains('is-zoomed')));
function requestFigureClose() {
  if (window.Web2Motion) window.Web2Motion.closeFigure();
  else figureDialog.close();
}
qs('#figure-close').addEventListener('click', requestFigureClose);
figureDialog.addEventListener('cancel', event => {
  if (!window.Web2Motion) return;
  event.preventDefault();
  requestFigureClose();
});
figureDialog.addEventListener('click', event => {
  if (event.target !== figureDialog) return;
  const bounds = figureDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestFigureClose();
});
figureDialog.addEventListener('close', () => {
  document.documentElement.classList.remove('figure-viewer-open');
  setFigureZoom(false);
  if (figureTrigger) figureTrigger.focus({preventScroll: true});
});

let framePending = false;
function updateReadingState() {
  framePending = false;
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  qs('#progress').style.width = (maximum > 0 ? Math.min(100, Math.max(0, window.scrollY / maximum * 100)) : 0) + '%';
  const links = qsa('.contents nav a');
  let current = links[0];
  links.forEach(link => {
    const target = qs(link.getAttribute('href'));
    if (target.getBoundingClientRect().top < 180) current = link;
  });
  links.forEach(link => {
    const active = link === current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  window.Web2Motion?.contents(current);
}
function requestReadingUpdate() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(updateReadingState);
  }
}
window.addEventListener('scroll', requestReadingUpdate, {passive:true});
window.addEventListener('resize', requestReadingUpdate);
updateReadingState();
