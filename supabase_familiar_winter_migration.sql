-- ══════════════════════════════════════════════════════════════
-- Фамільяри: зимові тижні й подарунок від Марти (2026-12-21)
-- Прогнати ПІСЛЯ supabase_familiar_inventory_migration.sql. Можна запускати повторно.
--
-- 1. Новий рівень каталогу tier = 'season': ці речі НЕ входять у звичайну
--    щотижневу вітрину (вона бере лише 'pool') і продаються тільки в ті тижні,
--    де їх поставлено в familiar_week_plan. Куплене лишається в інвентарі.
-- 2. Два особливі тижні:
--      2026-W52 (21–27 грудня)       «Свята»
--      2026-W53 (28 грудня – 3 січня) «Новий рік»
--    Наступної зими досить додати рядки на нові тижні з тими самими id.
-- 3. Подарунок у кутку сайту: раз на акаунт, з 21 грудня до 3 січня (за Києвом),
--    +45 зерняток — вистачає на будь-яку звичайну зимову річ (найдорожча — 45),
--    але не на рідкісну «з-під прилавка». Потрібен заведений фамільяр.
--    Функція familiar_gift(p_claim): false — лише подивитися, true — забрати.
--
-- Функції крамниці не змінюються: familiar_shelf бере вітрину з плану тижня,
-- familiar_on_sale пускає все, що на вітрині, а сайт ховає «сезонне» в інші тижні
-- (як ховає зняте з вітрини), якщо воно не куплене.
-- Нові малюнки — у familiar.js (V7). Копія має лежати і на сайті, і поряд із
-- telegram-webhook.ts, інакше на картинці від Марти не буде ковпака й ріжок.
-- ══════════════════════════════════════════════════════════════

-- ── 1. Каталог ───────────────────────────────────────────────
ALTER TABLE familiar_items DROP CONSTRAINT IF EXISTS familiar_items_tier_check;
ALTER TABLE familiar_items ADD CONSTRAINT familiar_items_tier_check CHECK (tier IN ('perm', 'pool', 'rare', 'scout', 'season'));

INSERT INTO familiar_items (id, tier, kind, val, name, price, sort) VALUES
  ('santa',     'season', 'acc',   'santa',     'Зимовий ковпак',          30, 700),
  ('xtree',     'season', 'place', 'xtree',     'Ялинка',                  35, 705),
  ('flakes',    'season', 'toy',   'flakes',    'Сніжинки',                25, 710),
  ('garland',   'season', 'bg',    'garland',   'Гірлянди',                40, 715),
  ('antlers',   'season', 'acc',   'antlers',   'Оленячі ріжки',           55, 720),
  ('earmuffs',  'season', 'acc',   'earmuffs',  'Навушники',               30, 725),
  ('cocoa',     'season', 'place', 'cocoa',     'Какао',                   30, 730),
  ('frost',     'season', 'col',   '#e6f1fb',   'Хутро «Іній»',            40, 735),
  ('fireworks', 'season', 'bg',    'fireworks', 'Новорічний салют',        45, 740),
  ('t8',        'season', 'title', 'Сторож зимового вогню', '«Сторож зимового вогню»', 15, 745),
  ('icecrown',  'season', 'acc',   'icecrown',  'Крижана корона',          60, 750)
ON CONFLICT (id) DO NOTHING;

-- ── 2. Особливі тижні ────────────────────────────────────────
-- Сніговик — стара річ із загальної вітрини, у «Святах» просто стоїть поруч.
INSERT INTO familiar_week_plan (week, vitrine, rare, say) VALUES
  ('2026-W52', ARRAY['santa', 'xtree', 'flakes', 'garland', 'snowman'], 'antlers',
   'Свята. Розклала все, що блищить, а ріжки сховала під прилавок — питайте.'),
  ('2026-W53', ARRAY['earmuffs', 'cocoa', 'frost', 'fireworks', 't8'], 'icecrown',
   'Новий рік. Какао гаряче, навушники теплі, а корону видам лише тому, хто попросить чемно.')
ON CONFLICT (week) DO UPDATE SET vitrine = EXCLUDED.vitrine, rare = EXCLUDED.rare, say = EXCLUDED.say;

-- ── 3. Подарунок ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS familiar_gifts (
  user_id uuid NOT NULL REFERENCES site_users(id) ON DELETE CASCADE,
  gift    text NOT NULL,
  amount  int  NOT NULL,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, gift)
);
ALTER TABLE familiar_gifts ENABLE ROW LEVEL SECURITY;
-- Політик немає: лише через функцію нижче.

CREATE OR REPLACE FUNCTION familiar_gift(p_claim boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me    uuid := auth.uid();
  st    text;
  g     text := 'winter-2026';
  amt   int  := 45;
  d     date := (now() AT TIME ZONE 'Europe/Kiev')::date;
  ends  date := date '2027-01-03';
  has_f boolean;
  got   timestamptz;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('active', false); END IF;
  SELECT status INTO st FROM site_users WHERE id = me;
  IF st IS DISTINCT FROM 'approved' THEN RETURN jsonb_build_object('active', false); END IF;
  IF d < date '2026-12-21' OR d > ends THEN RETURN jsonb_build_object('active', false); END IF;

  SELECT at INTO got FROM familiar_gifts WHERE user_id = me AND gift = g;
  has_f := EXISTS (SELECT 1 FROM familiars WHERE user_id = me);
  IF got IS NOT NULL THEN
    RETURN jsonb_build_object('active', true, 'claimed', true, 'at', got, 'amount', amt, 'ends', ends);
  END IF;
  IF NOT p_claim OR NOT has_f THEN
    RETURN jsonb_build_object('active', true, 'claimed', false, 'amount', amt, 'ends', ends, 'need_familiar', NOT has_f);
  END IF;

  INSERT INTO familiar_gifts (user_id, gift, amount) VALUES (me, g, amt) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('active', true, 'claimed', true, 'amount', amt, 'ends', ends);
  END IF;
  UPDATE familiars SET bonus = bonus + amt, updated_at = now() WHERE user_id = me;
  RETURN jsonb_build_object('active', true, 'claimed', true, 'new', true, 'amount', amt, 'ends', ends);
END $$;
REVOKE ALL ON FUNCTION familiar_gift(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION familiar_gift(boolean) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- ── Перевірка ────────────────────────────────────────────────
-- Вітрина цього тижня (має бути зимова):
--   SELECT familiar_shelf(floor(((now() AT TIME ZONE 'Europe/Kiev')::date - date '1970-01-01' + 3) / 7)::int);
-- Хто вже забрав подарунок:
--   SELECT u.nick, g.amount, g.at FROM familiar_gifts g JOIN site_users u ON u.id = g.user_id ORDER BY g.at DESC;
