// Real Deal Check: a board of hand-checked Black Friday deals, on hash
// routes. The deals live in data.js, so the site runs entirely from its
// own files; only the store links point outward.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with the checker's note
//
// Filter state survives a trip into a deal and back. window.__shotReady
// is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals } from './data.js';
import { dealPage, list, missing, pctOff } from './views.js';

const app = document.getElementById('app');
const state = { query: '', cat: 'All', store: 'All', minOff: '0', sort: 'off' };

function shownDeals() {
  const q = state.query.trim().toLowerCase();
  const out = deals.filter(
    (d) =>
      (state.cat === 'All' || d.category === state.cat) &&
      (state.store === 'All' || d.store === state.store) &&
      pctOff(d) >= Number(state.minOff) &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.note}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => pctOff(b) - pctOff(a),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort];
  return out.sort(by);
}

function renderList() {
  document.title = 'Real Deal Check — Black Friday 2026';
  app.innerHTML = list(deals, { ...state, shown: shownDeals() });
  const q = app.querySelector('#q');
  q.addEventListener('input', () => {
    state.query = q.value;
    renderList();
    const again = app.querySelector('#q');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  app.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => { state.cat = b.dataset.cat; renderList(); }),
  );
  app.querySelectorAll('[data-store]').forEach((b) =>
    b.addEventListener('click', () => { state.store = b.dataset.store; renderList(); }),
  );
  app.querySelectorAll('[data-off]').forEach((b) =>
    b.addEventListener('click', () => { state.minOff = b.dataset.off; renderList(); }),
  );
  app.querySelector('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderList();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Real Deal Check`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
