// Fetches public market prices (Yahoo Finance) and headlines (Google News) for the funds in
// market-tickers.json and writes public/money/market.json for the private /money page.
// Only public market data goes in the file: no units, values or anything personal.
// Runs in the deploy workflow. If a source fails, that fund is left out and the build carries on.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; afterdarkdesigns-market/1.0)' };
const day = (t) => new Date(t * 1000).toISOString().slice(0, 10);

async function chart(symbol, range, interval, shift = 0) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}&events=div,split`;
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${symbol} ${interval}: HTTP ${r.status}`);
  const res = (await r.json()).chart?.result?.[0];
  if (!res?.timestamp) throw new Error(`${symbol} ${interval}: no data`);
  const q = res.indicators.adjclose?.[0]?.adjclose ?? res.indicators.quote[0].close;
  const out = [];
  res.timestamp.forEach((t, i) => { if (Number.isFinite(q[i])) out.push([day(t + shift), +q[i].toFixed(4)]); });
  return { currency: res.meta.currency, rows: out };
}

const decode = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return m ? decode(m[1]) : ''; };

export function parseNews(xml, max = 5) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const source = tag(it, 'source');
    let title = tag(it, 'title');
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    const url = tag(it, 'link');
    const d = new Date(tag(it, 'pubDate'));
    if (!title || !/^https:\/\//.test(url) || isNaN(+d) || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());
    out.push({ title, source, d: d.toISOString().slice(0, 10), url });
  }
  return out.sort((a, b) => b.d.localeCompare(a.d)).slice(0, max);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Google News turns away quick bursts (HTTP 429), so requests are spaced out and a refusal is retried once, later. */
async function news(q) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:30d`)}&hl=en-GB&gl=GB&ceid=GB:en`;
  for (let attempt = 0; attempt < 2; attempt++) {
    await wait(attempt ? 20000 : 3000);
    const r = await fetch(url, { headers: UA });
    if (r.ok) return parseNews(await r.text());
    if (r.status !== 429) throw new Error(`news ${q}: HTTP ${r.status}`);
  }
  throw new Error(`news ${q}: HTTP 429 twice`);
}

/**
 * US dollars per pound for two years, to turn dollar prices into pounds. Yahoo stamps each day at midnight in London,
 * which is 11pm the day before in UTC during summer time, so two hours are added to land on the right date.
 */
async function dollars() {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await wait(5000);
    try { return (await chart('GBPUSD=X', '2y', '1d', 7200)).rows; } catch (e) { console.warn(String(e)); }
  }
  return undefined;
}

async function main() {
  const list = JSON.parse(await readFile(new URL('./market-tickers.json', import.meta.url), 'utf8'));
  const items = [];
  for (const f of list) {
    try {
      const [m, d] = [await chart(f.symbol, '10y', '1mo'), await chart(f.symbol, '2y', '1d')];
      let n = [];
      try { n = await news(f.news); } catch (e) { console.warn(String(e)); }
      items.push({ ticker: f.ticker, name: f.name, symbol: f.symbol, currency: d.currency, monthly: m.rows, daily: d.rows, news: n });
      console.log(`${f.ticker}: ${m.rows.length} months, ${d.rows.length} days, ${n.length} headlines`);
    } catch (e) { console.warn(`Skipped ${f.ticker}: ${e}`); }
  }
  if (!items.length) { console.warn('No market data fetched. Leaving it out of this build.'); return; }
  const fx = await dollars();
  await mkdir('public/money', { recursive: true });
  await writeFile('public/money/market.json', JSON.stringify({ updated: new Date().toISOString(), items, fx }));
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
