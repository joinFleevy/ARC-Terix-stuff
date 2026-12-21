import { getOrdersPage, getStatsSnapshot } from './store.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

function formatSigned(num) {
  if (num > 0) return `+${num}`;
  return String(num);
}

function formatVisitsDelta(diff, pct) {
  if (diff === 0) return '(=)';
  const arrow = diff > 0 ? '▲' : '▼';
  return `${arrow} ${formatSigned(diff)} (${formatSigned(pct)}%)`;
}

function formatSecDelta(diff) {
  if (diff === 0) return '(=)';
  const arrow = diff > 0 ? '▲' : '▼';
  const sign = diff > 0 ? '+' : '-';
  return `${arrow} ${sign}${formatDuration(Math.abs(diff))}`;
}

function formatPtsDelta(diff, { decimals = 0 } = {}) {
  const rounded = decimals > 0 ? Number(Number(diff || 0).toFixed(decimals)) : Math.round(Number(diff || 0));
  if (rounded === 0) return '(=)';
  const arrow = rounded > 0 ? '▲' : '▼';
  return `${arrow} ${rounded > 0 ? `+${rounded}` : rounded} pts`;
}

function formatCr(val) {
  const num = Number(val || 0);
  return `${num.toFixed(1)}%`;
}

function formatPeakHour(peakHour) {
  if (!peakHour || !peakHour.label || !peakHour.count) return '—';
  return `${escapeHtml(peakHour.label)} (${peakHour.count})`;
}

function formatTopSources(sources, limit = 4) {
  return Object.entries(sources || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([src, cnt]) => `${escapeHtml(src)}: <b>${cnt}</b>`)
    .join(' · ');
}

function normalizePeriod(raw) {
  if (raw === 'week' || raw === 'all') return raw;
  return 'today';
}

export function getAdminChatIds(env = {}) {
  const raw = String(env.TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_IDS || '').trim();
  if (!raw) return [];
  return [...new Set(raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
}

export function isAuthorizedAdmin(chatId, env = {}) {
  const admins = getAdminChatIds(env);
  if (admins.length === 0) return false;
  return admins.includes(String(chatId));
}

export const ADMIN_REPLY_KEYBOARD = {
  keyboard: [[{ text: '📊 Stats' }, { text: '📦 Show Orders' }]],
  resize_keyboard: true,
  is_persistent: true,
};

export function formatStatsView(snapshot, rawPeriod = 'today') {
  const period = normalizePeriod(rawPeriod);
  const stats =
    period === 'week' ? snapshot.week : period === 'all' ? snapshot.allTime : snapshot.today;
  const delta =
    period === 'week' ? snapshot.weekDelta : period === 'today' ? snapshot.todayDelta : null;
  const compareLabel =
    period === 'week' ? 'vs 7 préc.' : period === 'today' ? 'vs hier' : '';

  let header;
  if (period === 'today') {
    header = `📊 <b>STATS Z1 — Aujourd'hui (${escapeHtml(snapshot.today.day)})</b>`;
  } else if (period === 'week') {
    header = `📊 <b>STATS Z1 — 7 derniers jours</b> <i>(vs 7 préc.)</i>`;
  } else {
    header = `📊 <b>STATS Z1 — Depuis le début (${snapshot.allTime.daysTracked}j)</b>`;
  }

  const lines = [
    header,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🎯 <b>Entonnoir</b>${compareLabel ? ` <i>(${compareLabel})</i>` : ''}`,
    `• Visiteurs : <b>${stats.visits}</b>${delta ? ` ${formatVisitsDelta(delta.visitsDiff, delta.visitsPct)}` : ''}`,
    `• Formulaire : <b>${stats.formStarts}</b> (${stats.formStartPct}%)${delta ? ` ${formatPtsDelta(delta.formStartPctDiff)}` : ''}`,
    `• Commandes : <b>${stats.orders}</b> (CR <b>${formatCr(stats.crPct)}</b>)${delta ? ` ${formatPtsDelta(delta.crPctDiff, { decimals: 1 })}` : ''}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `⏱ <b>Comportement</b>`,
    `• Temps moyen : <b>${formatDuration(stats.avgSec)}</b>${delta ? ` ${formatSecDelta(delta.avgSecDiff)}` : ''}`,
    `• Rebond : <b>${stats.bouncePct}%</b>${delta ? ` ${formatPtsDelta(delta.bouncePctDiff)}` : ''}`,
    `• Scroll moyen : <b>${stats.avgScrollPct}%</b>${delta ? ` ${formatPtsDelta(delta.avgScrollPctDiff)}` : ''}`,
    `• Pic horaire : <b>${formatPeakHour(stats.peakHour)}</b>`,
  ];

  const topSources = formatTopSources(stats.sources, 4);
  if (topSources) {
    lines.push(`• Sources : ${topSources}`);
  }

  const tab = (id, label) => ({
    text: period === id ? `• ${label}` : label,
    callback_data: `stats:${id}`,
  });

  return {
    text: lines.join('\n'),
    reply_markup: {
      inline_keyboard: [
        [tab('today', "Aujourd'hui"), tab('week', '7 jours'), tab('all', 'Tout')],
        [
          { text: '🔄 Actualiser', callback_data: `stats:refresh:${period}` },
          { text: '📦 Commandes', callback_data: 'orders:all:0' },
        ],
      ],
    },
  };
}

export function formatNightlySummaryMessage(snapshot) {
  const t = snapshot.today;
  const td = snapshot.todayDelta;
  const w = snapshot.week;
  const wd = snapshot.weekDelta;

  const lines = [
    `🌙 <b>RÉSUMÉ NOCTURNE Z1 — ${escapeHtml(t.day)}</b>`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🎯 <b>Aujourd'hui vs Hier</b>`,
    `• Visiteurs : <b>${t.visits}</b> ${formatVisitsDelta(td.visitsDiff, td.visitsPct)} <i>(hier: ${snapshot.yesterday.visits})</i>`,
    `• Formulaire : <b>${t.formStarts}</b> (${t.formStartPct}%) ${formatPtsDelta(td.formStartPctDiff)}`,
    `• Commandes : <b>${t.orders}</b> (CR <b>${formatCr(t.crPct)}</b>) ${formatPtsDelta(td.crPctDiff, { decimals: 1 })}`,
    `• Temps moyen : <b>${formatDuration(t.avgSec)}</b> ${formatSecDelta(td.avgSecDiff)}`,
    `• Rebond : <b>${t.bouncePct}%</b> ${formatPtsDelta(td.bouncePctDiff)} · Scroll : <b>${t.avgScrollPct}%</b>`,
    `• Pic horaire : <b>${formatPeakHour(t.peakHour)}</b>`,
  ];

  const topSources = formatTopSources(t.sources, 4);
  if (topSources) {
    lines.push(`• Sources : ${topSources}`);
  }

  lines.push(
    `━━━━━━━━━━━━━━━━━━━━`,
    `🗓 <b>7 derniers jours</b> <i>(vs 7 préc.)</i>`,
    `• Visiteurs : <b>${w.visits}</b> ${formatVisitsDelta(wd.visitsDiff, wd.visitsPct)} · Commandes : <b>${w.orders}</b> (CR <b>${formatCr(w.crPct)}</b>)`,
    `• Temps : <b>${formatDuration(w.avgSec)}</b> · Rebond : <b>${w.bouncePct}%</b> · Scroll : <b>${w.avgScrollPct}%</b>`
  );

  return lines.join('\n');
}

export function formatStatsMessage(snapshot, isNightly = false) {
  if (isNightly) {
    return formatNightlySummaryMessage(snapshot);
  }
  return formatStatsView(snapshot, 'today').text;
}

export function formatOrdersPageMessage(pageData) {
  const { orders, totalCount, page, pageSize, totalPages } = pageData;
  const scope = pageData.scope === 'today' ? 'today' : 'all';

  const scopeRow = [
    { text: scope === 'today' ? "• Aujourd'hui" : "Aujourd'hui", callback_data: 'orders:today:0' },
    { text: scope === 'all' ? '• Tous' : 'Tous', callback_data: 'orders:all:0' },
  ];

  const title =
    scope === 'today' ? `📦 <b>COMMANDES Z1 — Aujourd'hui</b>` : `📦 <b>COMMANDES Z1</b>`;

  if (!orders || orders.length === 0) {
    const emptyMsg =
      scope === 'today'
        ? `Aucune commande enregistrée aujourd'hui.`
        : `Aucune commande enregistrée pour le moment.`;
    return {
      text: `${title}\n\n${emptyMsg}`,
      reply_markup: {
        inline_keyboard: [
          scopeRow,
          [{ text: '📊 Stats', callback_data: 'stats:today' }],
        ],
      },
    };
  }

  const startIdx = page * pageSize + 1;
  const endIdx = startIdx + orders.length - 1;
  const lines = [
    `${title} (${startIdx}–${endIdx} / ${totalCount})`,
    `━━━━━━━━━━━━━━━━━━━━`,
  ];

  orders.forEach((o, i) => {
    const num = startIdx + i;
    lines.push(
      `<b>${num}.</b> ${escapeHtml(o.full_name)} — <code>${escapeHtml(o.phone)}</code>`,
      `   📅 ${escapeHtml(o.created_at)} · 🎁 <code>${escapeHtml(o.next_order_code)}</code>`
    );
  });

  const navRow = [];
  if (page > 0) {
    navRow.push({ text: '◀️ Préc.', callback_data: `orders:${scope}:${page - 1}` });
  }
  if (page + 1 < totalPages) {
    navRow.push({ text: 'Suiv. ▶️', callback_data: `orders:${scope}:${page + 1}` });
  }

  const keyboard = [scopeRow];
  if (navRow.length > 0) keyboard.push(navRow);
  keyboard.push([{ text: '📊 Stats', callback_data: 'stats:today' }]);

  return {
    text: lines.join('\n'),
    reply_markup: { inline_keyboard: keyboard },
  };
}

function parseOrdersCallback(data) {
  const parts = String(data || '').split(':');
  // New format: orders:<scope>:<page>
  if (parts.length >= 3) {
    const scope = parts[1] === 'today' ? 'today' : 'all';
    const page = Number(parts[2]) || 0;
    return { scope, page };
  }
  // Legacy format: orders:<page>
  return { scope: 'all', page: Number(parts[1]) || 0 };
}

async function tgCall(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({ ok: false }));
}

async function editOrSendMessage(token, chatId, msgId, formatted) {
  if (msgId) {
    const edited = await tgCall(token, 'editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      text: formatted.text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: formatted.reply_markup,
    });
    if (edited?.ok || String(edited?.description || '').includes('not modified')) {
      return;
    }
  }
  await tgCall(token, 'sendMessage', {
    chat_id: chatId,
    text: formatted.text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: formatted.reply_markup,
  });
}

export async function sendNightlyReport(env = {}) {
  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const admins = getAdminChatIds(env);
  if (!token || admins.length === 0) return { ok: false, sent: 0 };

  const snapshot = await getStatsSnapshot(env);
  const text = formatNightlySummaryMessage(snapshot);

  const results = await Promise.allSettled(
    admins.map((chatId) =>
      tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: {
          inline_keyboard: [[
            { text: '📊 Voir 7j / Tout', callback_data: 'stats:week' },
            { text: '📦 Commandes', callback_data: 'orders:today:0' },
          ]],
        },
      })
    )
  );
  const sent = results.filter((r) => r.status === 'fulfilled' && r.value?.ok).length;
  return { ok: sent > 0, sent };
}

export async function handleTelegramWebhook(update, env = {}) {
  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  if (!token || !update || typeof update !== 'object') {
    return { status: 200, body: { ok: true } };
  }

  // Inline button callback queries
  if (update.callback_query) {
    const cq = update.callback_query;
    const chatId = cq.message?.chat?.id;
    const msgId = cq.message?.message_id;
    if (!isAuthorizedAdmin(chatId, env)) {
      await tgCall(token, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Unauthorized' });
      return { status: 200, body: { ok: true } };
    }

    const data = String(cq.data || '');
    await tgCall(token, 'answerCallbackQuery', { callback_query_id: cq.id });

    if (data.startsWith('stats:')) {
      const parts = data.split(':');
      const period = parts[1] === 'refresh' ? normalizePeriod(parts[2]) : normalizePeriod(parts[1]);
      const snapshot = await getStatsSnapshot(env);
      const view = formatStatsView(snapshot, period);
      await editOrSendMessage(token, chatId, msgId, view);
    } else if (data.startsWith('orders:')) {
      const { scope, page } = parseOrdersCallback(data);
      const pageData = await getOrdersPage(env, page, 10, scope);
      const formatted = formatOrdersPageMessage(pageData);
      await editOrSendMessage(token, chatId, msgId, formatted);
    }
    return { status: 200, body: { ok: true } };
  }

  // Regular text commands / persistent keyboard taps
  const msg = update.message;
  const chatId = msg?.chat?.id;
  const text = String(msg?.text || '').trim();
  if (!chatId || !isAuthorizedAdmin(chatId, env)) {
    return { status: 200, body: { ok: true } };
  }

  if (text === '/start' || text === '/menu') {
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      text: '👋 <b>Z1 Store Bot</b>\nUtilise les boutons ci-dessous pour voir les stats visiteurs ou les dernières commandes.',
      parse_mode: 'HTML',
      reply_markup: ADMIN_REPLY_KEYBOARD,
    });
  } else if (text === '/stats' || text === '📊 Stats') {
    const snapshot = await getStatsSnapshot(env);
    const view = formatStatsView(snapshot, 'today');
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      text: view.text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: view.reply_markup,
    });
  } else if (text === '/orders' || text === '📦 Show Orders') {
    const pageData = await getOrdersPage(env, 0, 10, 'all');
    const formatted = formatOrdersPageMessage(pageData);
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      text: formatted.text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: formatted.reply_markup,
    });
  }

  return { status: 200, body: { ok: true } };
}
