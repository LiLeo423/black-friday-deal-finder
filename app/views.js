// Pages for Real Deal Check, built from the deal data in data.js.
// Every value from the data is escaped before it reaches the page.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => (Number.isInteger(n) ? `$${n.toLocaleString('en-US')}` : `$${n.toFixed(2)}`);
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

// The "is it really a deal" signal. The tier comes from the size of the
// cut; a deal can carry its own verdict text where the headline number
// misleads (an inflated list price, a launch-year console, and so on).
export function verdict(d) {
  if (d.verdict) return { label: d.verdict, tier: 'check' };
  const p = pctOff(d);
  if (p >= 50) return { label: 'Real deal', tier: 'real' };
  if (p >= 35) return { label: 'Strong deal', tier: 'strong' };
  if (p >= 20) return { label: 'Fair deal', tier: 'fair' };
  return { label: 'Small cut', tier: 'small' };
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top">
    <span class="badge badge-${v.tier}">${esc(v.label)}</span>
    <span class="off">−${pctOff(d)}%</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <p class="meta">${esc(d.store)} · ${esc(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saved(d))}</span></p>
  <p class="note">${esc(d.note)}</p>
  <p class="checked">Checked ${when(d.checked)}</p>
</article>`;
}

export function list(deals, state) {
  const shown = state.shown;
  const chip = (kind, value, current) =>
    `<button type="button" class="chip${value === current ? ' on' : ''}" data-${kind}="${esc(value)}">${esc(value)}</button>`;
  return `<section class="hero">
  <h1>Black Friday deals, checked one by one.</h1>
  <p class="lede">${deals.length} deals at ${stores(deals).length} stores, every price read today —
  no scraped lists, no made-up “was” prices. Each card carries our verdict on whether the deal is real.</p>
</section>
<section class="controls">
  <label class="search"><span>Search</span>
    <input type="search" id="q" placeholder="headphones, TV, LEGO…" value="${esc(state.query)}">
  </label>
  <div class="row"><span class="row-label">Category</span>
    ${chip('cat', 'All', state.cat)}${categories(deals).map((c) => chip('cat', c, state.cat)).join('')}
  </div>
  <div class="row"><span class="row-label">Store</span>
    ${chip('store', 'All', state.store)}${stores(deals).map((s) => chip('store', s, state.store)).join('')}
  </div>
  <div class="row"><span class="row-label">Discount</span>
    ${[['0', 'Any'], ['25', '25% +'], ['40', '40% +'], ['50', '50% +']]
      .map(([v, t]) => `<button type="button" class="chip${state.minOff === v ? ' on' : ''}" data-off="${v}">${t}</button>`)
      .join('')}
    <label class="sort">Sort
      <select id="sort">
        <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest % off</option>
        <option value="save"${state.sort === 'save' ? ' selected' : ''}>Biggest $ saved</option>
        <option value="low"${state.sort === 'low' ? ' selected' : ''}>Price, low to high</option>
        <option value="high"${state.sort === 'high' ? ' selected' : ''}>Price, high to low</option>
      </select>
    </label>
  </div>
</section>
<p class="count">${shown.length} of ${deals.length} deals</p>
<section class="grid">
${shown.length ? shown.map(card).join('\n') : '<p class="empty">No deal matches that mix. Loosen a filter or clear the search.</p>'}
</section>`;
}

export function dealPage(d, deals) {
  const v = verdict(d);
  const kin = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="badge badge-${v.tier}">${esc(v.label)}</span>
    <span class="off">−${pctOff(d)}% off the usual price</span>
  </div>
  <h1>${esc(d.title)}</h1>
  <p class="meta">${esc(d.store)} · ${esc(d.category)}</p>
  <div class="price-panel">
    <div><span class="pp-label">Now</span><strong class="pp-now">${usd(d.price)}</strong></div>
    <div><span class="pp-label">Usually</span><s class="pp-was">${usd(d.was)}</s></div>
    <div><span class="pp-label">You save</span><strong class="pp-save">${usd(saved(d))}</strong></div>
  </div>
  <h2>Checker's note</h2>
  <p class="big-note">${esc(d.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Price checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${esc(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} →</a></p>
  <p class="fineprint">Prices were read when checked and can change or sell out during the sale.
  If the store shows a different price, the store is right.</p>
</article>
${kin.length ? `<section class="kin"><h2>More ${esc(d.category)} deals</h2><div class="grid">${kin.map(card).join('\n')}</div></section>` : ''}`;
}

export function missing() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>That deal is gone</h1>
<p>There is no deal at this address — it may have sold out and been pulled. <a href="#/">See the whole board</a>.</p>`;
}
