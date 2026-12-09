'use strict';

const $ = id => document.getElementById(id);
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
const collator = new Intl.Collator('en-US');
const multiple = value => value.toLocaleString('en-US', { maximumSignificantDigits: 3 }) + '×';
const changeText = value => value === null ? '—' : percent.format(value) + '%';
const day = value => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function metric(label, value, className = 'metric') {
  const box = node('div', undefined, className);
  box.append(node('span', label), node('strong', value));
  return box;
}

function init(data) {
  const categories = new Map(data.cohorts.map(cohort => [cohort.category, cohort]));
  const cohortPanels = new Map();
  const matchingRows = data.rows.map(row => ({
    row,
    terms: [row.name, row.slug, row.category, ...row.chains].join(' ').toLowerCase(),
  }));
  const chains = [...new Set(data.rows.flatMap(row => row.chains))].sort(collator.compare);
  const filters = $('filters');
  const dialog = $('detail');
  const headers = [...document.querySelectorAll('#ranking th[data-key]')];
  const pageSize = 12;
  let page = 0;
  let sortKey = 'rank';
  let direction = 1;

  $('snapshot').textContent = 'SNAPSHOT · ' + day(data.as_of);
  $('source').textContent = data.source + ' · Watchlist TVL floor ' + compact.format(data.floorUsd);
  $('summary').append(
    metric('Ranked', data.rows.length, 'stat'),
    metric('Watchlist', data.watchlistSize, 'stat'),
    metric('Additional', data.rows.length - data.watchlistSize, 'stat'),
  );
  $('peer-summary').textContent =
    `From ${data.universeSize} snapshot records, ${data.peerRows.length} peers have a symbol or CoinGecko ID, positive TVL and market cap, and a category represented on the board. Their pooled median is ${multiple(data.prior[1])}.`;

  for (const category of [...categories.keys()].sort(collator.compare)) {
    $('category').append(new Option(category, category));
  }
  for (const chain of chains) $('chain').append(new Option(chain, chain));

  function showView(view) {
    for (const name of ['board', 'method']) $(name).hidden = name !== view;
    for (const button of document.querySelectorAll('nav [data-view]')) {
      if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    $(view + '-title').focus();
  }

  function showDetail(row) {
    const cohort = categories.get(row.category);
    const { growth, maturity, breadth, low, high } = row.valuation;
    $('detail-rank').textContent = `RANK ${row.rank} / ${data.rows.length}${row.watchlist ? ' · WATCHLIST' : ''}`;
    const title = node('h2', row.name, 'detail-title');
    title.id = 'detail-title';
    const metadata = node('p', [row.category, ...row.chains].join(' · '), 'detail-meta');
    const metrics = node('div', undefined, 'metrics');
    metrics.append(
      metric('Implied market cap', usd.format(row.implied_value_usd)),
      metric('Total value locked', compact.format(row.tvl_usd)),
      metric('TVL change · 7 days', changeText(row.change_7d)),
    );

    const thesis = node('section', undefined, 'detail-section');
    const peerLink = node('button', 'Inspect peers', 'text-button');
    peerLink.type = 'button';
    peerLink.addEventListener('click', () => {
      dialog.close();
      showView('method');
      const panel = cohortPanels.get(row.category);
      panel.open = true;
      panel.querySelector('summary').focus();
    });
    const peerLabel = cohort.n
      ? `${row.category} contributes ${cohort.n} ${cohort.n === 1 ? 'peer' : 'peers'} at ${Math.round(cohort.weight * 100)}% weight. Median ${multiple(cohort.median)}. `
      : `No priced ${row.category} peers. The model uses the pooled median. `;
    const explanation = node('p', `The model applies a ${multiple(cohort.multiple)} peer multiple to ${usd.format(row.tvl_usd)} TVL before protocol adjustments. ${peerLabel}`);
    explanation.append(peerLink);
    const factors = node('div', undefined, 'factors');
    factors.append(
      metric(row.change_7d === null ? 'Growth · unreported' : `Growth · ${changeText(row.change_7d)}`, growth.toFixed(3) + '×', 'factor'),
      metric(row.age_days === null ? 'Tenure · date unreported' : `Tenure · ${row.age_days} tracked days`, maturity.toFixed(3) + '×', 'factor'),
      metric(`Breadth · ${row.chains.length} ${row.chains.length === 1 ? 'chain' : 'chains'}`, breadth.toFixed(3) + '×', 'factor'),
    );
    const band = node('p', 'Middle 50% peer range ', 'peer-band');
    band.append(node('strong', compact.format(low) + ' – ' + compact.format(high)));
    thesis.append(node('h2', 'Valuation breakdown'), explanation, factors, band);

    const plan = node('section', undefined, 'detail-section');
    const steps = node('ol', undefined, 'farm-steps');
    for (const step of row.farm_steps) steps.append(node('li', step));
    plan.append(
      node('h2', 'Farm plan'),
      node('p', [row.farm_profile.activity, row.farm_profile.time, row.farm_profile.cost].join(' · ')),
      steps,
    );

    $('detail-content').replaceChildren(title, metadata, metrics, thesis, plan);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function boardRow(row) {
    const tr = node('tr');
    const protocol = node('td');
    const link = node('button', row.name, 'protocol');
    link.type = 'button';
    link.addEventListener('click', () => showDetail(row));
    protocol.append(link);
    if (row.watchlist) {
      const flag = node('span', undefined, 'flag');
      flag.title = 'Watchlist';
      flag.setAttribute('role', 'img');
      flag.setAttribute('aria-label', 'Watchlist');
      protocol.append(flag);
    }
    const [first, second, ...rest] = row.chains;
    const chainList = node('td', first ? [first, second].filter(Boolean).join(', ') + (rest.length ? ` +${rest.length}` : '') : '—', 'chains');
    chainList.title = row.chains.join(', ');
    const growth = node('td', changeText(row.change_7d), 'numeric');
    if (row.change_7d === null) growth.classList.add('blank');
    else if (row.change_7d !== 0) growth.classList.add(row.change_7d > 0 ? 'up' : 'down');
    const tvl = node('td', compact.format(row.tvl_usd), 'numeric');
    const implied = node('td', compact.format(row.implied_value_usd), 'numeric estimate');
    tvl.title = usd.format(row.tvl_usd);
    implied.title = usd.format(row.implied_value_usd);
    tr.append(node('td', String(row.rank), 'numeric'), protocol, node('td', row.category), chainList, tvl, growth, implied);
    return tr;
  }

  function compare(a, b) {
    const left = a[sortKey];
    const right = b[sortKey];
    if (left === null || right === null) return Number(left === null) - Number(right === null) || a.rank - b.rank;
    const difference = typeof left === 'string' ? collator.compare(left, right) : left - right;
    return direction * difference || a.rank - b.rank;
  }

  function render() {
    const words = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const category = $('category').value;
    const chain = $('chain').value;
    const coverage = $('coverage').value;
    const filtered = matchingRows.filter(({ row, terms }) =>
      (!category || row.category === category) &&
      (!chain || row.chains.includes(chain)) &&
      (!coverage || row.watchlist === (coverage === 'watch')) &&
      words.every(word => terms.includes(word))
    ).map(({ row }) => row).sort(compare);
    const pages = Math.ceil(filtered.length / pageSize);
    page = Math.max(0, Math.min(page, pages - 1));
    const start = page * pageSize;
    $('rows').replaceChildren(...filtered.slice(start, start + pageSize).map(boardRow));
    $('result-count').textContent = `${filtered.length} of ${data.rows.length} protocols`;
    $('page-label').textContent = pages ? `Page ${page + 1} of ${pages}` : '0 results';
    $('empty').hidden = Boolean(filtered.length);
    $('prev').disabled = page === 0;
    $('next').disabled = page >= pages - 1;
    for (const header of headers) {
      const selected = header.dataset.key === sortKey;
      header.querySelector('span').textContent = selected ? (direction === 1 ? '↑' : '↓') : '';
      if (selected) header.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
      else header.removeAttribute('aria-sort');
    }
  }

  function renderPeers() {
    for (const cohort of data.cohorts) {
      const panel = node('details', undefined, 'cohort');
      const caption = node('summary', cohort.category);
      caption.append(node('span', `${cohort.n} ${cohort.n === 1 ? 'peer' : 'peers'} · applied ${multiple(cohort.multiple)}`));
      panel.append(caption);
      if (cohort.n) {
        const wrap = node('div', undefined, 'table-scroll');
        const table = node('table');
        const header = node('tr');
        for (const column of ['Comparable', 'Market cap', 'TVL', 'Market cap / TVL']) {
          const th = node('th', column);
          th.scope = 'col';
          header.append(th);
        }
        const head = node('thead');
        const body = node('tbody');
        head.append(header);
        for (const peer of data.peerRows.filter(peer => peer.category === cohort.category).sort((a, b) => b.ratio - a.ratio)) {
          const row = node('tr');
          for (const value of [peer.name, usd.format(peer.mcap_usd), usd.format(peer.tvl_usd), multiple(peer.ratio)]) {
            row.append(node('td', value));
          }
          body.append(row);
        }
        table.append(head, body);
        wrap.append(table);
        panel.append(wrap);
      } else {
        panel.append(node('p', 'The pooled peer distribution supplies this category’s multiple and range.'));
      }
      cohortPanels.set(cohort.category, panel);
      $('cohorts').append(panel);
    }
  }

  const filterChanged = () => { page = 0; render(); };
  filters.addEventListener('submit', event => event.preventDefault());
  $('search').addEventListener('input', filterChanged);
  for (const select of ['category', 'chain', 'coverage']) $(select).addEventListener('change', filterChanged);
  filters.addEventListener('reset', () => queueMicrotask(filterChanged));
  $('prev').addEventListener('click', () => { page--; render(); });
  $('next').addEventListener('click', () => { page++; render(); });
  for (const header of headers) {
    header.querySelector('button').addEventListener('click', () => {
      const key = header.dataset.key;
      direction = key === sortKey ? -direction : ['rank', 'name', 'category'].includes(key) ? 1 : -1;
      sortKey = key;
      filterChanged();
    });
  }
  for (const button of document.querySelectorAll('nav [data-view]')) {
    button.addEventListener('click', () => showView(button.dataset.view));
  }
  renderPeers();
  render();
  $('board').hidden = false;
}

if (window.RADAR) init(window.RADAR);
else $('load-error').hidden = false;
