/* ==========================================================================
   Persistent Store: Cloudflare D1 (env.DB) in prod, local JSON file in Node
   No static node:fs import so Cloudflare Worker bundles stay 100% edge-safe
   ========================================================================== */

const LOCAL_STORE_FILENAME = '.z1-local-store.json';

export function getAlgiersDateString(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400_000);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Algiers',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function addDaysToDayString(dayStr, delta) {
  const [y, m, d] = dayStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function getDateRange(endDay, daysCount) {
  const out = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    out.push(addDaysToDayString(endDay, -i));
  }
  return out;
}

function computeDelta(curr, prev) {
  const diff = curr - prev;
  const pct = prev > 0 ? Math.round((diff / prev) * 100) : curr > 0 ? 100 : 0;
  return { diff, pct };
}

function aggregateRows(rows) {
  let visits = 0;
  let totalSec = 0;
  let mobile = 0;
  let desktop = 0;
  const sources = {};

  for (const r of rows) {
    visits += Number(r.visits || 0);
    totalSec += Number(r.total_sec || 0);
    mobile += Number(r.mobile_visits || 0);
    desktop += Number(r.desktop_visits || 0);
    let parsed = {};
    try {
      parsed = typeof r.sources_json === 'string' ? JSON.parse(r.sources_json || '{}') : (r.sources_json || {});
    } catch {
      parsed = {};
    }
    for (const [k, v] of Object.entries(parsed)) {
      sources[k] = (sources[k] || 0) + Number(v || 0);
    }
  }

  return {
    visits,
    avgSec: visits > 0 ? Math.round(totalSec / visits) : 0,
    mobile,
    desktop,
    sources,
  };
}

/* ---------- Dynamic Node local JSON fallback (never runs on Workers) ---------- */
async function readLocalStore() {
  const fsMod = 'node:' + 'fs';
  const pathMod = 'node:' + 'path';
  const fs = await import(/* @vite-ignore */ fsMod);
  const path = await import(/* @vite-ignore */ pathMod);
  const filePath = path.join(process.cwd(), LOCAL_STORE_FILENAME);
  if (!fs.existsSync(filePath)) {
    return { daily_stats: {}, orders: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return { daily_stats: {}, orders: [] };
  }
}

async function writeLocalStore(data) {
  const fsMod = 'node:' + 'fs';
  const pathMod = 'node:' + 'path';
  const fs = await import(/* @vite-ignore */ fsMod);
  const path = await import(/* @vite-ignore */ pathMod);
  const filePath = path.join(process.cwd(), LOCAL_STORE_FILENAME);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

/* ---------- Record Visit ---------- */
export async function recordVisit(env, { day, timeOnPageSec, source, device }) {
  const targetDay = day || getAlgiersDateString(0);
  const sec = Math.max(0, Math.min(86400, Math.round(Number(timeOnPageSec) || 0)));
  const cleanSource = String(source || 'Direct').trim().slice(0, 40) || 'Direct';
  const isMobile = device !== 'Desktop';

  if (env?.DB) {
    const existing = await env.DB.prepare(
      'SELECT visits, total_sec, mobile_visits, desktop_visits, sources_json FROM daily_stats WHERE day = ?'
    )
      .bind(targetDay)
      .first();

    let sources = {};
    if (existing?.sources_json) {
      try {
        sources = JSON.parse(existing.sources_json);
      } catch {
        sources = {};
      }
    }
    sources[cleanSource] = (sources[cleanSource] || 0) + 1;

    await env.DB.prepare(
      `INSERT INTO daily_stats (day, visits, total_sec, mobile_visits, desktop_visits, sources_json)
       VALUES (?, 1, ?, ?, ?, ?)
       ON CONFLICT(day) DO UPDATE SET
         visits = visits + 1,
         total_sec = total_sec + excluded.total_sec,
         mobile_visits = mobile_visits + excluded.mobile_visits,
         desktop_visits = desktop_visits + excluded.desktop_visits,
         sources_json = excluded.sources_json`
    )
      .bind(targetDay, sec, isMobile ? 1 : 0, isMobile ? 0 : 1, JSON.stringify(sources))
      .run();
    return;
  }

  const store = await readLocalStore();
  const row = store.daily_stats[targetDay] || {
    day: targetDay,
    visits: 0,
    total_sec: 0,
    mobile_visits: 0,
    desktop_visits: 0,
    sources_json: {},
  };
  row.visits += 1;
  row.total_sec += sec;
  if (isMobile) row.mobile_visits += 1;
  else row.desktop_visits += 1;
  row.sources_json[cleanSource] = (row.sources_json[cleanSource] || 0) + 1;
  store.daily_stats[targetDay] = row;
  await writeLocalStore(store);
}

/* ---------- Record Order ---------- */
export async function recordOrder(env, order) {
  const createdDay = order.createdDay || getAlgiersDateString(0);
  const record = {
    order_id: order.orderId,
    created_at: order.timestamp,
    created_day: createdDay,
    full_name: order.fullName,
    phone: order.phoneDisplay || order.phone,
    wilaya_code: order.wilaya.code,
    wilaya_fr: order.wilaya.fr,
    delivery_type: order.deliveryType,
    qty: order.qty,
    color1: order.color1.shortFr || order.color1.fr,
    color2: order.color2 ? (order.color2.shortFr || order.color2.fr) : null,
    total: order.total,
    promo_used: order.promoCode || null,
    next_order_code: order.nextOrderCode,
  };

  if (env?.DB) {
    await env.DB.prepare(
      `INSERT INTO orders (
        order_id, created_at, created_day, full_name, phone,
        wilaya_code, wilaya_fr, delivery_type, qty, color1, color2,
        total, promo_used, next_order_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        record.order_id,
        record.created_at,
        record.created_day,
        record.full_name,
        record.phone,
        record.wilaya_code,
        record.wilaya_fr,
        record.delivery_type,
        record.qty,
        record.color1,
        record.color2,
        record.total,
        record.promo_used,
        record.next_order_code
      )
      .run();
    return;
  }

  const store = await readLocalStore();
  store.orders.unshift({ id: store.orders.length + 1, ...record });
  await writeLocalStore(store);
}

/* ---------- Stats Snapshot (Today vs Yesterday, Week vs Prev Week, All-Time) ---------- */
export async function getStatsSnapshot(env, baseDay = getAlgiersDateString(0)) {
  let allRows = [];
  if (env?.DB) {
    const res = await env.DB.prepare(
      'SELECT day, visits, total_sec, mobile_visits, desktop_visits, sources_json FROM daily_stats'
    ).all();
    allRows = res?.results || [];
  } else {
    const store = await readLocalStore();
    allRows = Object.values(store.daily_stats || {});
  }

  const byDay = new Map(allRows.map((r) => [r.day, r]));
  const yesterdayDay = addDaysToDayString(baseDay, -1);
  const weekDays = getDateRange(baseDay, 7);
  const prevWeekDays = getDateRange(addDaysToDayString(baseDay, -7), 7);

  const todayAgg = aggregateRows(byDay.has(baseDay) ? [byDay.get(baseDay)] : []);
  const yestAgg = aggregateRows(byDay.has(yesterdayDay) ? [byDay.get(yesterdayDay)] : []);
  const weekAgg = aggregateRows(weekDays.map((d) => byDay.get(d)).filter(Boolean));
  const prevWeekAgg = aggregateRows(prevWeekDays.map((d) => byDay.get(d)).filter(Boolean));
  const allTimeAgg = aggregateRows(allRows);

  const todayVisitsDelta = computeDelta(todayAgg.visits, yestAgg.visits);
  const weekVisitsDelta = computeDelta(weekAgg.visits, prevWeekAgg.visits);

  return {
    today: { day: baseDay, ...todayAgg },
    yesterday: { day: yesterdayDay, ...yestAgg },
    todayDelta: {
      visitsDiff: todayVisitsDelta.diff,
      visitsPct: todayVisitsDelta.pct,
      avgSecDiff: todayAgg.avgSec - yestAgg.avgSec,
    },
    week: {
      ...weekAgg,
      visitsDiff: weekVisitsDelta.diff,
      visitsPct: weekVisitsDelta.pct,
      avgSecDiff: weekAgg.avgSec - prevWeekAgg.avgSec,
    },
    prevWeek: prevWeekAgg,
    allTime: {
      ...allTimeAgg,
      daysTracked: allRows.length,
    },
  };
}

/* ---------- Paginated Orders List ---------- */
export async function getOrdersPage(env, page = 0, pageSize = 10) {
  const safePage = Math.max(0, Math.floor(Number(page) || 0));
  const safeSize = Math.max(1, Math.min(20, Math.floor(Number(pageSize) || 10)));
  const offset = safePage * safeSize;

  if (env?.DB) {
    const countRow = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM orders').first();
    const totalCount = Number(countRow?.cnt || 0);
    const totalPages = Math.max(1, Math.ceil(totalCount / safeSize));
    const clampedPage = Math.min(safePage, totalPages - 1);
    const clampedOffset = clampedPage * safeSize;

    const res = await env.DB.prepare(
      `SELECT order_id, created_at, full_name, phone, wilaya_code, wilaya_fr,
              delivery_type, qty, color1, color2, total, promo_used, next_order_code
       FROM orders
       ORDER BY id DESC
       LIMIT ? OFFSET ?`
    )
      .bind(safeSize, clampedOffset)
      .all();

    return {
      orders: res?.results || [],
      totalCount,
      page: clampedPage,
      pageSize: safeSize,
      totalPages,
    };
  }

  const store = await readLocalStore();
  const all = store.orders || [];
  const totalCount = all.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeSize));
  const clampedPage = Math.min(safePage, totalPages - 1);
  const start = clampedPage * safeSize;

  return {
    orders: all.slice(start, start + safeSize),
    totalCount,
    page: clampedPage,
    pageSize: safeSize,
    totalPages,
  };
}
