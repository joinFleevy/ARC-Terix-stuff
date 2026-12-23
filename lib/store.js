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

export function getAlgiersHour() {
  const d = new Date();
  try {
    const raw = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Algiers',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(d);
    const num = Number(String(raw).replace(/\D/g, ''));
    if (Number.isFinite(num)) {
      return String(num % 24).padStart(2, '0');
    }
  } catch {
    // Fallback below
  }
  return String((d.getUTCHours() + 1) % 24).padStart(2, '0');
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

function parseJsonObject(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return { ...raw };
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function normalizeHourKey(raw) {
  if (raw === undefined || raw === null || raw === '') return getAlgiersHour();
  const num = Number(String(raw).replace(/\D/g, ''));
  if (!Number.isFinite(num)) return getAlgiersHour();
  return String(((Math.floor(num) % 24) + 24) % 24).padStart(2, '0');
}

function computePeakHour(hours) {
  let bestHour = null;
  let bestCount = 0;
  for (const [k, v] of Object.entries(hours || {})) {
    const count = Number(v || 0);
    if (count > bestCount || (count === bestCount && count > 0 && bestHour !== null && Number(k) < Number(bestHour))) {
      bestHour = normalizeHourKey(k);
      bestCount = count;
    }
  }
  if (bestHour === null || bestCount <= 0) return null;
  const start = Number(bestHour);
  const end = (start + 1) % 24;
  return {
    hour: bestHour,
    label: `${bestHour}:00–${String(end).padStart(2, '0')}:00`,
    count: bestCount,
  };
}

function aggregateRows(rows, ordersCount = 0) {
  let visits = 0;
  let totalSec = 0;
  let mobile = 0;
  let desktop = 0;
  let bounces = 0;
  let totalScrollPct = 0;
  let formStarts = 0;
  const sources = {};
  const hours = {};

  for (const r of rows) {
    visits += Number(r.visits || 0);
    totalSec += Number(r.total_sec || 0);
    mobile += Number(r.mobile_visits || 0);
    desktop += Number(r.desktop_visits || 0);
    bounces += Number(r.bounces || 0);
    totalScrollPct += Number(r.total_scroll_pct || 0);
    formStarts += Number(r.form_starts || 0);

    const parsedSources = parseJsonObject(r.sources_json);
    for (const [k, v] of Object.entries(parsedSources)) {
      sources[k] = (sources[k] || 0) + Number(v || 0);
    }

    const parsedHours = parseJsonObject(r.hours_json);
    for (const [k, v] of Object.entries(parsedHours)) {
      const hk = normalizeHourKey(k);
      hours[hk] = (hours[hk] || 0) + Number(v || 0);
    }
  }

  const orders = Math.max(0, Number(ordersCount || 0));
  return {
    visits,
    avgSec: visits > 0 ? Math.round(totalSec / visits) : 0,
    mobile,
    desktop,
    bounces,
    bouncePct: visits > 0 ? Math.round((bounces / visits) * 100) : 0,
    avgScrollPct: visits > 0 ? Math.round(totalScrollPct / visits) : 0,
    formStarts,
    formStartPct: visits > 0 ? Math.round((formStarts / visits) * 100) : 0,
    orders,
    crPct: visits > 0 ? Number(((orders / visits) * 100).toFixed(1)) : 0,
    peakHour: computePeakHour(hours),
    hours,
    sources,
  };
}

function buildPeriodDelta(curr, prev) {
  const visitsDelta = computeDelta(curr.visits, prev.visits);
  return {
    visitsDiff: visitsDelta.diff,
    visitsPct: visitsDelta.pct,
    avgSecDiff: curr.avgSec - prev.avgSec,
    formStartPctDiff: curr.formStartPct - prev.formStartPct,
    ordersDiff: curr.orders - prev.orders,
    crPctDiff: Number((curr.crPct - prev.crPct).toFixed(1)),
    bouncePctDiff: curr.bouncePct - prev.bouncePct,
    avgScrollPctDiff: curr.avgScrollPct - prev.avgScrollPct,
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
export async function recordVisit(env, {
  day,
  hour,
  timeOnPageSec,
  source,
  device,
  maxScrollPct = 0,
  formStarted = false,
  isBounce = false,
}) {
  const targetDay = day || getAlgiersDateString(0);
  const hourKey = normalizeHourKey(hour);
  const sec = Math.max(0, Math.min(86400, Math.round(Number(timeOnPageSec) || 0)));
  const scroll = Math.max(0, Math.min(100, Math.round(Number(maxScrollPct) || 0)));
  const cleanSource = String(source || 'Direct').trim().slice(0, 40) || 'Direct';
  const isMobile = device !== 'Desktop';
  const bounceInc = isBounce ? 1 : 0;
  const formStartInc = formStarted ? 1 : 0;

  if (env?.DB) {
    const existing = await env.DB.prepare(
      'SELECT sources_json, hours_json FROM daily_stats WHERE day = ?'
    )
      .bind(targetDay)
      .first();

    const sources = parseJsonObject(existing?.sources_json);
    sources[cleanSource] = (sources[cleanSource] || 0) + 1;

    const hours = parseJsonObject(existing?.hours_json);
    hours[hourKey] = (hours[hourKey] || 0) + 1;

    await env.DB.prepare(
      `INSERT INTO daily_stats (
         day, visits, total_sec, mobile_visits, desktop_visits,
         sources_json, bounces, total_scroll_pct, form_starts, hours_json, alert_sent
       )
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 0)
       ON CONFLICT(day) DO UPDATE SET
         visits = visits + 1,
         total_sec = total_sec + excluded.total_sec,
         mobile_visits = mobile_visits + excluded.mobile_visits,
         desktop_visits = desktop_visits + excluded.desktop_visits,
         sources_json = excluded.sources_json,
         bounces = bounces + excluded.bounces,
         total_scroll_pct = total_scroll_pct + excluded.total_scroll_pct,
         form_starts = form_starts + excluded.form_starts,
         hours_json = excluded.hours_json`
    )
      .bind(
        targetDay,
        sec,
        isMobile ? 1 : 0,
        isMobile ? 0 : 1,
        JSON.stringify(sources),
        bounceInc,
        scroll,
        formStartInc,
        JSON.stringify(hours)
      )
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
    bounces: 0,
    total_scroll_pct: 0,
    form_starts: 0,
    hours_json: {},
    alert_sent: 0,
  };
  const sources = parseJsonObject(row.sources_json);
  sources[cleanSource] = (sources[cleanSource] || 0) + 1;
  const hours = parseJsonObject(row.hours_json);
  hours[hourKey] = (hours[hourKey] || 0) + 1;

  row.visits = Number(row.visits || 0) + 1;
  row.total_sec = Number(row.total_sec || 0) + sec;
  if (isMobile) row.mobile_visits = Number(row.mobile_visits || 0) + 1;
  else row.desktop_visits = Number(row.desktop_visits || 0) + 1;
  row.bounces = Number(row.bounces || 0) + bounceInc;
  row.total_scroll_pct = Number(row.total_scroll_pct || 0) + scroll;
  row.form_starts = Number(row.form_starts || 0) + formStartInc;
  row.sources_json = sources;
  row.hours_json = hours;
  store.daily_stats[targetDay] = row;
  await writeLocalStore(store);
}

/* ---------- Daily Health & Atomic Alert Lock ---------- */
export async function getDailyHealth(env, day = getAlgiersDateString(0)) {
  let row = null;
  let ordersCount = 0;

  if (env?.DB) {
    row = await env.DB.prepare(
      `SELECT day, visits, total_sec, bounces, total_scroll_pct, form_starts, alert_sent
       FROM daily_stats WHERE day = ?`
    )
      .bind(day)
      .first();
    const ordRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM orders WHERE created_day = ?'
    )
      .bind(day)
      .first();
    ordersCount = Number(ordRow?.cnt || 0);
  } else {
    const store = await readLocalStore();
    row = store.daily_stats?.[day] || null;
    ordersCount = (store.orders || []).filter((o) => o.created_day === day).length;
  }

  const visits = Number(row?.visits || 0);
  const totalSec = Number(row?.total_sec || 0);
  const bounces = Number(row?.bounces || 0);
  const totalScrollPct = Number(row?.total_scroll_pct || 0);
  const formStarts = Number(row?.form_starts || 0);

  return {
    day,
    visits,
    avgSec: visits > 0 ? Math.round(totalSec / visits) : 0,
    bounces,
    bouncePct: visits > 0 ? Math.round((bounces / visits) * 100) : 0,
    avgScrollPct: visits > 0 ? Math.round(totalScrollPct / visits) : 0,
    formStarts,
    formStartPct: visits > 0 ? Math.round((formStarts / visits) * 100) : 0,
    orders: ordersCount,
    alertSent: Number(row?.alert_sent || 0) === 1,
  };
}

export async function tryClaimDailyAlert(env, day = getAlgiersDateString(0)) {
  if (env?.DB) {
    const res = await env.DB.prepare(
      'UPDATE daily_stats SET alert_sent = 1 WHERE day = ? AND alert_sent = 0'
    )
      .bind(day)
      .run();
    return Number(res?.meta?.changes || 0) > 0;
  }

  const store = await readLocalStore();
  const row = store.daily_stats?.[day];
  if (!row || Number(row.alert_sent || 0) === 1) return false;
  row.alert_sent = 1;
  store.daily_stats[day] = row;
  await writeLocalStore(store);
  return true;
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
  const ordersByDay = new Map();
  let allTimeOrders = 0;

  if (env?.DB) {
    const res = await env.DB.prepare(
      `SELECT day, visits, total_sec, mobile_visits, desktop_visits,
              sources_json, bounces, total_scroll_pct, form_starts, hours_json, alert_sent
       FROM daily_stats`
    ).all();
    allRows = res?.results || [];

    const ordRes = await env.DB.prepare(
      'SELECT created_day, COUNT(*) AS cnt FROM orders GROUP BY created_day'
    ).all();
    for (const r of ordRes?.results || []) {
      const cnt = Number(r.cnt || 0);
      ordersByDay.set(r.created_day, cnt);
      allTimeOrders += cnt;
    }
  } else {
    const store = await readLocalStore();
    allRows = Object.values(store.daily_stats || {});
    for (const o of store.orders || []) {
      const d = o.created_day;
      if (!d) continue;
      ordersByDay.set(d, (ordersByDay.get(d) || 0) + 1);
      allTimeOrders += 1;
    }
  }

  const byDay = new Map(allRows.map((r) => [r.day, r]));
  const yesterdayDay = addDaysToDayString(baseDay, -1);
  const weekDays = getDateRange(baseDay, 7);
  const prevWeekDays = getDateRange(addDaysToDayString(baseDay, -7), 7);

  const countOrders = (days) => days.reduce((sum, d) => sum + (ordersByDay.get(d) || 0), 0);

  const todayAgg = aggregateRows(byDay.has(baseDay) ? [byDay.get(baseDay)] : [], ordersByDay.get(baseDay) || 0);
  const yestAgg = aggregateRows(byDay.has(yesterdayDay) ? [byDay.get(yesterdayDay)] : [], ordersByDay.get(yesterdayDay) || 0);
  const weekAgg = aggregateRows(weekDays.map((d) => byDay.get(d)).filter(Boolean), countOrders(weekDays));
  const prevWeekAgg = aggregateRows(prevWeekDays.map((d) => byDay.get(d)).filter(Boolean), countOrders(prevWeekDays));
  const allTimeAgg = aggregateRows(allRows, allTimeOrders);

  const todayDelta = buildPeriodDelta(todayAgg, yestAgg);
  const weekDelta = buildPeriodDelta(weekAgg, prevWeekAgg);
  const trackedDaysSet = new Set([...allRows.map((r) => r.day), ...ordersByDay.keys()]);

  return {
    today: { day: baseDay, ...todayAgg },
    yesterday: { day: yesterdayDay, ...yestAgg },
    todayDelta,
    week: {
      ...weekAgg,
      visitsDiff: weekDelta.visitsDiff,
      visitsPct: weekDelta.visitsPct,
      avgSecDiff: weekDelta.avgSecDiff,
    },
    prevWeek: prevWeekAgg,
    weekDelta,
    allTime: {
      ...allTimeAgg,
      daysTracked: trackedDaysSet.size,
    },
  };
}

/* ---------- Paginated Orders List (supports 'all' | 'today') ---------- */
export async function getOrdersPage(env, page = 0, pageSize = 10, scope = 'all', baseDay = getAlgiersDateString(0)) {
  const safePage = Math.max(0, Math.floor(Number(page) || 0));
  const safeSize = Math.max(1, Math.min(20, Math.floor(Number(pageSize) || 10)));
  const safeScope = scope === 'today' ? 'today' : 'all';

  if (env?.DB) {
    const countStmt = safeScope === 'today'
      ? env.DB.prepare('SELECT COUNT(*) AS cnt FROM orders WHERE created_day = ?').bind(baseDay)
      : env.DB.prepare('SELECT COUNT(*) AS cnt FROM orders');
    const countRow = await countStmt.first();
    const totalCount = Number(countRow?.cnt || 0);
    const totalPages = Math.max(1, Math.ceil(totalCount / safeSize));
    const clampedPage = Math.min(safePage, totalPages - 1);
    const clampedOffset = clampedPage * safeSize;

    const listStmt = safeScope === 'today'
      ? env.DB.prepare(
          `SELECT order_id, created_at, created_day, full_name, phone, wilaya_code, wilaya_fr,
                  delivery_type, qty, color1, color2, total, promo_used, next_order_code
           FROM orders
           WHERE created_day = ?
           ORDER BY id DESC
           LIMIT ? OFFSET ?`
        ).bind(baseDay, safeSize, clampedOffset)
      : env.DB.prepare(
          `SELECT order_id, created_at, created_day, full_name, phone, wilaya_code, wilaya_fr,
                  delivery_type, qty, color1, color2, total, promo_used, next_order_code
           FROM orders
           ORDER BY id DESC
           LIMIT ? OFFSET ?`
        ).bind(safeSize, clampedOffset);

    const res = await listStmt.all();

    return {
      orders: res?.results || [],
      totalCount,
      page: clampedPage,
      pageSize: safeSize,
      totalPages,
      scope: safeScope,
      day: baseDay,
    };
  }

  const store = await readLocalStore();
  const rawAll = store.orders || [];
  const filtered = safeScope === 'today' ? rawAll.filter((o) => o.created_day === baseDay) : rawAll;
  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeSize));
  const clampedPage = Math.min(safePage, totalPages - 1);
  const start = clampedPage * safeSize;

  return {
    orders: filtered.slice(start, start + safeSize),
    totalCount,
    page: clampedPage,
    pageSize: safeSize,
    totalPages,
    scope: safeScope,
    day: baseDay,
  };
}
