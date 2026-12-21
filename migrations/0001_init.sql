CREATE TABLE IF NOT EXISTS daily_stats (
  day TEXT PRIMARY KEY,
  visits INTEGER NOT NULL DEFAULT 0,
  total_sec INTEGER NOT NULL DEFAULT 0,
  mobile_visits INTEGER NOT NULL DEFAULT 0,
  desktop_visits INTEGER NOT NULL DEFAULT 0,
  sources_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_day TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  wilaya_code INTEGER NOT NULL,
  wilaya_fr TEXT NOT NULL,
  delivery_type TEXT NOT NULL,
  qty INTEGER NOT NULL,
  color1 TEXT NOT NULL,
  color2 TEXT,
  total INTEGER NOT NULL,
  promo_used TEXT,
  next_order_code TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_created_day ON orders (created_day);
