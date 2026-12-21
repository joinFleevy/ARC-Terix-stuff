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

export function formatStatsMessage(snapshot, isNightly = false) {
  const title = isNightly
    ? `🌙 <b>RÉSUMÉ NOCTURNE Z1 — ${escapeHtml(snapshot.today.day)}</b>`
    : `📊 <b>STATISTIQUES Z1 — ${escapeHtml(snapshot.today.day)}</b>`;

  const topSources = Object.entries(snapshot.today.sources || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([src, cnt]) => `${escapeHtml(src)}: <b>${cnt}</b>`)
    .join(' · ');

  const lines = [
    title,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📅 <b>Aujourd'hui vs Hier</b>`,
    `• Visiteurs: <b>${snapshot.today.visits}</b> ${formatVisitsDelta(snapshot.todayDelta.visitsDiff, snapshot.todayDelta.visitsPct)} <i>(hier: ${snapshot.yesterday.visits})</i>`,
    `• Temps moyen: <b>${formatDuration(snapshot.today.avgSec)}</b> ${formatSecDelta(snapshot.todayDelta.avgSecDiff)} <i>(hier: ${formatDuration(snapshot.yesterday.avgSec)})</i>`,
  ];

  if (topSources) {
    lines.push(`• Sources: ${topSources}`);
  }

  lines.push(
    `━━━━━━━━━━━━━━━━━━━━`,
    `🗓 <b>7 derniers jours vs 7 préc.</b>`,
    `• Visiteurs: <b>${snapshot.week.visits}</b> ${formatVisitsDelta(snapshot.week.visitsDiff, snapshot.week.visitsPct)}`,
    `• Temps moyen: <b>${formatDuration(snapshot.week.avgSec)}</b> ${formatSecDelta(snapshot.week.avgSecDiff)}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🌍 <b>Depuis le début (${snapshot.allTime.daysTracked}j)</b>`,
    `• Total visiteurs: <b>${snapshot.allTime.visits}</b>`,
    `• Temps moyen: <b>${formatDuration(snapshot.allTime.avgSec)}</b>`
  );

  return lines.join('\n');
}

export function formatOrdersPageMessage(pageData) {
  const { orders, totalCount, page, pageSize, totalPages } = pageData;
  if (!orders || orders.length === 0) {
    return {
      text: `📦 <b>COMMANDES Z1</b>\n\nAucune commande enregistrée pour le moment.`,
      reply_markup: {
        inline_keyboard: [[{ text: '📊 Stats', callback_data: 'stats:refresh' }]],
      },
    };
  }

  const startIdx = page * pageSize + 1;
  const endIdx = startIdx + orders.length - 1;
  const lines = [
    `📦 <b>COMMANDES Z1</b> (${startIdx}–${endIdx} / ${totalCount})`,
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
    navRow.push({ text: '◀️ Préc.', callback_data: `orders:${page - 1}` });
  }
  if (page + 1 < totalPages) {
    navRow.push({ text: 'Suiv. ▶️', callback_data: `orders:${page + 1}` });
  }

  const keyboard = [];
  if (navRow.length > 0) keyboard.push(navRow);
  keyboard.push([{ text: '📊 Stats', callback_data: 'stats:refresh' }]);

  return {
    text: lines.join('\n'),
    reply_markup: { inline_keyboard: keyboard },
  };
}

async function tgCall(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json().catch(() => ({ ok: false }));
}

export async function sendNightlyReport(env = {}) {
  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const admins = getAdminChatIds(env);
  if (!token || admins.length === 0) return { ok: false, sent: 0 };

  const snapshot = await getStatsSnapshot(env);
  const text = formatStatsMessage(snapshot, true);

  const results = await Promise.allSettled(
    admins.map((chatId) =>
      tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: {
          inline_keyboard: [[{ text: '📦 Show Orders', callback_data: 'orders:0' }]],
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

    if (data === 'stats:refresh') {
      const snapshot = await getStatsSnapshot(env);
      await tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text: formatStatsMessage(snapshot, false),
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [[{ text: '🔄 Refresh', callback_data: 'stats:refresh' }, { text: '📦 Show Orders', callback_data: 'orders:0' }]],
        },
      });
    } else if (data.startsWith('orders:')) {
      const page = Number(data.slice(7)) || 0;
      const pageData = await getOrdersPage(env, page, 10);
      const formatted = formatOrdersPageMessage(pageData);
      if (msgId) {
        const edited = await tgCall(token, 'editMessageText', {
          chat_id: chatId,
          message_id: msgId,
          text: formatted.text,
          parse_mode: 'HTML',
          reply_markup: formatted.reply_markup,
        });
        if (!edited?.ok && !String(edited?.description || '').includes('not modified')) {
          await tgCall(token, 'sendMessage', {
            chat_id: chatId,
            text: formatted.text,
            parse_mode: 'HTML',
            reply_markup: formatted.reply_markup,
          });
        }
      }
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
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      text: formatStatsMessage(snapshot, false),
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{ text: '🔄 Refresh', callback_data: 'stats:refresh' }, { text: '📦 Show Orders', callback_data: 'orders:0' }]],
      },
    });
  } else if (text === '/orders' || text === '📦 Show Orders') {
    const pageData = await getOrdersPage(env, 0, 10);
    const formatted = formatOrdersPageMessage(pageData);
    await tgCall(token, 'sendMessage', {
      chat_id: chatId,
      text: formatted.text,
      parse_mode: 'HTML',
      reply_markup: formatted.reply_markup,
    });
  }

  return { status: 200, body: { ok: true } };
}
