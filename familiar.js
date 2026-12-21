// Фамільяр гравця: піксельний малюнок 48×48 з опису форм.
// Один код для кабінету, визирання на сторінках і PNG для бота (pixels → RGBA без canvas).
// Усе в AuFamiliar на window (браузер) або globalThis (Deno); жодних залежностей.
(function (root) {
  // Версія: стара копія з кешу браузера не має блокувати нову (раніше тут стояв голий return).
  const V = 7;
  if (root.AuFamiliar && root.AuFamiliar.v >= V) return;

  const SP = [['cat', 'Кіт'], ['owl', 'Сова'], ['crow', 'Крук'], ['fox', 'Лис'], ['dragon', 'Дракончик'], ['slime', 'Слиз']];
  const EYE = [['round', 'Круглі'], ['slit', 'Котячі'], ['button', 'Ґудзики']];
  const PAT = [['none', 'Без'], ['stripe', 'Смужки'], ['spots', 'Плямки']];
  const ACC = [['none', 'Нічого'], ['hat', 'Капелюх'], ['crown', 'Корона'], ['bow', 'Бантик'], ['flower', 'Квітка']];
  const PL = [['none', 'Ніде'], ['pillow', 'Подушка'], ['cloud', 'Хмаринка'], ['branch', 'Гілка']];
  const COLS = ['#d0caff', '#ffd700', '#6495ed', '#7fd1c4', '#e59aa3', '#d6dbe3', '#ffffff', '#3a3a48'];
  const IRIS = ['#ffd700', '#ffb347', '#ff4d4d', '#e59aa3', '#d0caff', '#6495ed', '#7fd1c4', '#8fd18a', '#d6dbe3', '#ffffff'];
  const SHELL = ['#f3ecdb', '#d6dbe3', '#3a3a48', '#ffd700', '#e59aa3', '#d0caff', '#7fd1c4', '#6495ed'];
  const SPOT = ['#d0caff', '#ffd700', '#6495ed', '#7fd1c4', '#e59aa3', '#ff4d4d', '#8fd18a', '#3a3a48', '#ffffff'];
  // Крамниця: те, що в редакторі не видається, а купується за зернятка.
  const SHOP_ACC = [['glasses', 'Окуляри'], ['scarf', 'Шарф'], ['horns', 'Ріжки'], ['halo', 'Ореол'], ['monocle', 'Монокль'],
    // ── Зимові тижні 2026 (supabase_familiar_winter_migration.sql) ──
    ['santa', 'Зимовий ковпак'], ['antlers', 'Оленячі ріжки'], ['earmuffs', 'Навушники'], ['icecrown', 'Крижана корона']];
  const SHOP_PL = [['books', 'Стос книжок'], ['basket', 'Кошик'], ['throne', 'Трон'], ['candle', 'Свічка'], ['chest', 'Скриня'],
    // ── Декор, листопад 2026: крамниця й знахідки з розвідки ──
    ['rug', 'Килимок'], ['lantern', 'Ліхтар'], ['teacup', 'Чашка'], ['nest', 'Гніздо'], ['scrolls', 'Сувої'], ['inkwell', 'Чорнильниця'],
    ['plant', 'Вазон'], ['pumpkin', 'Гарбуз'], ['stamp', 'Штамп Марти'], ['mushrooms', 'Грибна галявинка'], ['crystals', 'Друза кристалів'],
    ['potion', 'Зілля'], ['skull', 'Череп'], ['hourglass', 'Пісочний годинник'], ['bell', 'Дзвоник рецепції'],
    ['globe', 'Глобус'], ['teapot', 'Чайник'], ['gift', 'Подарунок'], ['birdcage', 'Клітка'], ['snowman', 'Сніговик'], ['lute', 'Лютня'],
    ['cauldron', 'Казанок'], ['runestone', 'Рунний камінь'], ['oldkey', 'Старий ключ'], ['goldegg', 'Золоте яйце'], ['phoenix', 'Перо фенікса'], ['mask', 'Маска'],
    ['xtree', 'Ялинка'], ['cocoa', 'Какао']];
  const SHOP_COLS = ['#2b2540', '#9c4f63', '#c8794a', '#a8e6c1', '#ff7a45', '#e6f1fb'];
  const SHOP_IRIS = ['#c8794a', '#5e9a8f', '#9b5de5'];
  const TOYS = [['none', 'Без'], ['star', 'Зірочки'], ['note', 'Дзвіночок'], ['yarn', 'Клубок'], ['moth', 'Метелики'], ['seeds', 'Зернятка'], ['leaves', 'Листя'], ['flakes', 'Сніжинки']];
  // Фони картки (лише сайт; у PNG бота фону немає) і благословення пантеону — спільні для Familiar і FamiliarShop.
  const BG = {
    none: 'radial-gradient(ellipse 55% 55% at 50% 55%,rgba(255,255,255,0.07),rgba(26,26,26,0) 72%),#1a1a1a',
    lamp: 'radial-gradient(ellipse 60% 55% at 30% 18%,rgba(255,215,0,0.18),rgba(26,26,26,0) 70%),#1d1a14',
    night: 'radial-gradient(ellipse 70% 60% at 50% 0%,rgba(107,111,174,0.3),rgba(17,17,24,0) 70%),#121219',
    garden: 'radial-gradient(ellipse 65% 60% at 50% 85%,rgba(94,154,143,0.28),rgba(26,26,26,0) 72%),#131917',
    archive: 'radial-gradient(ellipse 60% 60% at 50% 60%,rgba(156,79,99,0.24),rgba(26,26,26,0) 72%),#1a1416',
    moon: 'radial-gradient(circle at 72% 22%,rgba(243,236,219,0.32) 0,rgba(243,236,219,0.08) 9%,rgba(18,18,26,0) 34%),#14141c',
    snow: 'radial-gradient(ellipse 70% 55% at 50% 0%,rgba(214,219,227,0.26),rgba(20,22,26,0) 70%),#15171b',
  };
  const GODS = {
    // Благословення — на заряди (supabase_familiar_bless_charges_migration.sql); Нокта — на 30 днів.
    lesta: ['Леста', '#ffd76b', '5 розвідок: повертається за дві години, а не за три.'],
    nokta: ['Нокта', '#6b6fae', '30 днів: засинає лише після трьох тижнів тиші, а не двох.'],
    konk: ['Конкорфату', '#9c4f63', '5 розвідок: частіше приносить цитати.'],
    flor: ['Флоріана', '#5e9a8f', '20 дописів: кожен дає два зернятка, а не одне.'],
    ark: ['Арканія', '#b8bcc8', '5 розвідок: після кожної знову можна йти через 14 годин, а не 20.'],
  };
  // «ще 3 розвідки» / «ще 12 дописів» / «ще 28 днів» — з bless {n, unit} або, для старих даних, з until.
  const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
  function blessLeft(b) {
    if (!b) return '';
    if (b.unit === 'scout') return `ще ${b.n} ${plural(b.n, 'розвідка', 'розвідки', 'розвідок')}`;
    if (b.unit === 'post') return `ще ${b.n} ${plural(b.n, 'допис', 'дописи', 'дописів')}`;
    const d = b.n || Math.max(1, Math.ceil((new Date(b.until) - Date.now()) / 86400000));
    return `ще ${d} ${plural(d, 'день', 'дні', 'днів')}`;
  }
  // Ті самі фони для PNG бота: радіальне світло поверх тла, у клітинках спрайта (пікселізовано, як сам фамільяр).
  // cx, cy, rx, ry — частки кадру, як у CSS вище; a — непрозорість світла в центрі; згасає до 72% радіуса.
  const BG_PX = {
    none: { base: '#1a1a1a', glow: '#ffffff', a: 0.07, cx: 0.5, cy: 0.55, rx: 0.55, ry: 0.55 },
    lamp: { base: '#1d1a14', glow: '#ffd700', a: 0.18, cx: 0.3, cy: 0.18, rx: 0.6, ry: 0.55 },
    night: { base: '#121219', glow: '#6b6fae', a: 0.3, cx: 0.5, cy: 0, rx: 0.7, ry: 0.6 },
    garden: { base: '#131917', glow: '#5e9a8f', a: 0.28, cx: 0.5, cy: 0.85, rx: 0.65, ry: 0.6 },
    archive: { base: '#1a1416', glow: '#9c4f63', a: 0.24, cx: 0.5, cy: 0.6, rx: 0.6, ry: 0.6 },
    moon: { base: '#14141c', glow: '#f3ecdb', a: 0.08, cx: 0.72, cy: 0.22, rx: 0.34, ry: 0.34, disc: 0.09, discA: 0.32 },
    snow: { base: '#15171b', glow: '#d6dbe3', a: 0.26, cx: 0.5, cy: 0, rx: 0.7, ry: 0.55 },
    // ── Фони з листопада 2026 (supabase_familiar_meadow_migration.sql) ──
    // more — ще джерела світла; dots — іскри/зорі/бульбашки (u, v від 0 до 1, у клітинках 48×48);
    // rain — косі струмені. CSS для сайту складається з цього ж опису нижче (cssOf).
    hearth: { base: '#1c1410', glow: '#ff7a45', a: 0.32, cx: 0.5, cy: 1.02, rx: 0.85, ry: 0.62,
      more: [{ glow: '#ffd700', a: 0.14, cx: 0.5, cy: 0.98, rx: 0.38, ry: 0.3 }],
      dots: { col: '#ffb347', d: 0.03, v0: 0.55, v1: 0.95, a: 0.7 } },
    rain: { base: '#12151a', glow: '#6495ed', a: 0.14, cx: 0.5, cy: 0.25, rx: 0.75, ry: 0.6,
      rain: { col: '#d6dbe3', a: 0.16, step: 6 } },
    sea: { base: '#0b1520', glow: '#6495ed', a: 0.3, cx: 0.5, cy: -0.05, rx: 0.55, ry: 1.0,
      more: [{ glow: '#7fd1c4', a: 0.12, cx: 0.5, cy: 1.05, rx: 0.9, ry: 0.35 }],
      dots: { col: '#a8d8ff', d: 0.025, v0: 0.2, v1: 0.9, a: 0.45 } },
    sunset: { base: '#1a1217', glow: '#ff7a45', a: 0.3, cx: 0.5, cy: 1.05, rx: 1.1, ry: 0.55,
      more: [{ glow: '#e59aa3', a: 0.22, cx: 0.5, cy: 0.6, rx: 1.1, ry: 0.45 }, { glow: '#9c4f63', a: 0.2, cx: 0.5, cy: 0.12, rx: 1.1, ry: 0.42 }] },
    candles: { base: '#18140e', glow: '#ff7a45', a: 0.1, cx: 0.5, cy: 0.62, rx: 0.95, ry: 0.65,
      more: [{ glow: '#ffd700', a: 0.26, cx: 0.16, cy: 0.86, rx: 0.2, ry: 0.3 }, { glow: '#ffb347', a: 0.28, cx: 0.5, cy: 0.92, rx: 0.2, ry: 0.28 }, { glow: '#ffd700', a: 0.24, cx: 0.84, cy: 0.84, rx: 0.2, ry: 0.3 }] },
    fireflies: { base: '#111814', glow: '#5e9a8f', a: 0.24, cx: 0.5, cy: 0.92, rx: 0.75, ry: 0.55,
      dots: { col: '#e8f58a', d: 0.03, v0: 0.08, v1: 0.85, a: 0.85 } },
    aurora: { base: '#0d1316', glow: '#7fd1c4', a: 0.32, cx: 0.28, cy: 0.08, rx: 0.75, ry: 0.28,
      more: [{ glow: '#9b5de5', a: 0.28, cx: 0.74, cy: 0.16, rx: 0.6, ry: 0.3 }, { glow: '#8fd18a', a: 0.14, cx: 0.5, cy: 0.02, rx: 0.9, ry: 0.18 }],
      dots: { col: '#ffffff', d: 0.02, v0: 0, v1: 0.6, a: 0.55 } },
    stars: { base: '#0c0d15', glow: '#6b6fae', a: 0.2, cx: 0.5, cy: 0, rx: 0.95, ry: 0.6,
      dots: { col: '#f3ecdb', d: 0.045, v0: 0, v1: 1, a: 0.8 } },
    temple: { base: '#141318', glow: '#ffd76b', a: 0.22, cx: 0.5, cy: 0.1, rx: 0.32, ry: 0.26,
      more: [{ glow: '#6b6fae', a: 0.24, cx: 0.15, cy: 0.38, rx: 0.32, ry: 0.36 }, { glow: '#9c4f63', a: 0.22, cx: 0.85, cy: 0.38, rx: 0.32, ry: 0.36 },
        { glow: '#5e9a8f', a: 0.2, cx: 0.22, cy: 0.8, rx: 0.32, ry: 0.32 }, { glow: '#b8bcc8', a: 0.18, cx: 0.78, cy: 0.8, rx: 0.32, ry: 0.32 }] },
    // ── Зимові тижні 2026 ── гірлянда вздовж верху кадру й новорічний салют
    garland: { base: '#15121a', glow: '#ffd76b', a: 0.1, cx: 0.5, cy: 0.55, rx: 0.95, ry: 0.7,
      more: [{ glow: '#ff4d4d', a: 0.55, cx: 0.1, cy: 0.1, rx: 0.12, ry: 0.11 }, { glow: '#ffd700', a: 0.55, cx: 0.3, cy: 0.17, rx: 0.12, ry: 0.11 },
        { glow: '#8fd18a', a: 0.5, cx: 0.5, cy: 0.2, rx: 0.12, ry: 0.11 }, { glow: '#6495ed', a: 0.55, cx: 0.7, cy: 0.17, rx: 0.12, ry: 0.11 }, { glow: '#e59aa3', a: 0.55, cx: 0.9, cy: 0.1, rx: 0.12, ry: 0.11 }],
      dots: { col: '#ffe9a8', d: 0.02, v0: 0.3, v1: 1, a: 0.35 } },
    fireworks: { base: '#0c0d16', glow: '#6b6fae', a: 0.16, cx: 0.5, cy: 1.0, rx: 1.0, ry: 0.5,
      more: [{ glow: '#ff7a45', a: 0.45, cx: 0.24, cy: 0.22, rx: 0.24, ry: 0.24 }, { glow: '#7fd1c4', a: 0.42, cx: 0.74, cy: 0.14, rx: 0.22, ry: 0.22 }, { glow: '#e59aa3', a: 0.38, cx: 0.58, cy: 0.42, rx: 0.17, ry: 0.17 }],
      dots: { col: '#fff3c0', d: 0.05, v0: 0, v1: 0.55, a: 0.8 } },
  };
  const hx2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // Детермінований «шум» по клітинці: ті самі іскри на сайті й у PNG.
  const hash = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const lightA = (L, u, v) => {
    const t = Math.hypot((u - L.cx) / L.rx, (v - L.cy) / L.ry);
    let a = L.a * Math.max(0, 1 - t / 0.72);
    if (L.disc) { const d = Math.hypot(u - L.cx, v - L.cy); if (d < L.disc) a = L.discA; else if (d < L.disc * 1.6) a = Math.max(a, L.discA * 0.5); }
    return Math.round(a * 20) / 20;
  };
  const mixC = (c, g, a) => c.map((x, i) => Math.round(x + (g[i] - x) * a));
  // u, v — 0..1 по кадру. Світло квантоване на 5 кроків, щоб не було гладкого градієнта під піксельним котом.
  function bgPixel(key, u, v) {
    const b = BG_PX[key] || BG_PX.none;
    let c = mixC(hx2(b.base), hx2(b.glow), lightA(b, u, v));
    (b.more || []).forEach(L => { c = mixC(c, hx2(L.glow), lightA(L, u, v)); });
    const i = Math.floor(u * 48), j = Math.floor(v * 48);
    if (b.dots && v >= b.dots.v0 && v <= b.dots.v1) {
      const h = hash(i, j, 7);
      if (h < b.dots.d) c = mixC(c, hx2(b.dots.col), b.dots.a * (0.55 + 0.45 * (h / b.dots.d)));
    }
    if (b.rain && (i + Math.floor(j / 2)) % b.rain.step === 0 && hash(Math.floor((i + Math.floor(j / 2)) / b.rain.step), Math.floor(j / 7), 3) < 0.5) c = mixC(c, hx2(b.rain.col), b.rain.a);
    return c;
  }
  // CSS-фон із того самого опису: світло — radial-gradient, іскри — маленькі кола, дощ — косі смужки.
  function cssOf(b) {
    const rgba = (h, a) => { const [r, g, bb] = hx2(h); return `rgba(${r},${g},${bb},${a})`; };
    const pc = x => `${Math.round(x * 100)}%`;
    const L = [b, ...(b.more || [])].map(x => `radial-gradient(ellipse ${pc(x.rx)} ${pc(x.ry)} at ${pc(x.cx)} ${pc(x.cy)},${rgba(x.glow, x.a)},${rgba(b.base, 0)} 72%)`);
    const dots = [];
    if (b.dots) for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) {
      const v = (j + 0.5) / 48; if (v < b.dots.v0 || v > b.dots.v1) continue;
      const h = hash(i, j, 7);
      if (h < b.dots.d && dots.length < 48) dots.push(`radial-gradient(circle at ${(((i + 0.5) / 48) * 100).toFixed(1)}% ${(v * 100).toFixed(1)}%,${rgba(b.dots.col, (b.dots.a * (0.55 + 0.45 * (h / b.dots.d))).toFixed(2))} 0 1.4px,${rgba(b.dots.col, 0)} 2.6px)`);
    }
    const rain = b.rain ? [`repeating-linear-gradient(63deg,${rgba(b.rain.col, b.rain.a)} 0 1.5px,${rgba(b.rain.col, 0)} 1.5px 11px)`] : [];
    return [...dots, ...rain, ...L, b.base].join(',');
  }
  ['hearth', 'rain', 'sea', 'sunset', 'candles', 'fireflies', 'aurora', 'stars', 'temple', 'garland', 'fireworks'].forEach(k => { BG[k] = cssOf(BG_PX[k]); });
  const glow = g => GODS[g] ? `0 0 0 1px ${GODS[g][1]}, 0 0 34px ${GODS[g][1]}55` : '0 12px 34px rgba(0,0,0,0.42)';
  const DEFAULT_LOOK = { sp: 'cat', eyeSt: 'round', iris: '#ffd700', pat: 'stripe', acc: 'none', place: 'pillow', col: '#d0caff', egg: '#f3ecdb', eggSpot: '#d0caff' };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const key0 = x => Array.isArray(x) ? x[0] : x;
  // Випадковий фамільяр (для «яйця-сюрпризу»): хто вилупиться, видно лише по вилупленні.
  function random(keep) {
    const k = keep || {};
    return { sp: key0(pick(SP)), eyeSt: key0(pick(EYE)), iris: pick(IRIS), pat: key0(pick(PAT)), acc: key0(pick(ACC)), place: key0(pick(PL)), col: pick(COLS),
      egg: k.egg || '#f3ecdb', eggSpot: k.eggSpot || '#d0caff', surprise: !!k.surprise };
  }

  const has = (list, v) => list.some(x => (Array.isArray(x) ? x[0] : x) === v);
  // Те, що прийшло з бази, — тільки відомі значення; решта береться типова.
  function clean(look) {
    const l = look || {}, d = DEFAULT_LOOK;
    return {
      sp: has(SP, l.sp) ? l.sp : d.sp, eyeSt: has(EYE, l.eyeSt) ? l.eyeSt : d.eyeSt,
      iris: has(IRIS, l.iris) || has(SHOP_IRIS, l.iris) ? l.iris : d.iris, pat: has(PAT, l.pat) ? l.pat : d.pat,
      acc: has(ACC, l.acc) || has(SHOP_ACC, l.acc) ? l.acc : d.acc, place: has(PL, l.place) || has(SHOP_PL, l.place) ? l.place : d.place,
      col: has(COLS, l.col) || has(SHOP_COLS, l.col) ? l.col : d.col, toy: has(TOYS, l.toy) ? l.toy : 'none',
      egg: has(SHELL, l.egg) ? l.egg : d.egg,
      eggSpot: has(SPOT, l.eggSpot) ? l.eggSpot : (has(COLS, l.col) ? l.col : d.eggSpot),
      surprise: !!l.surprise,
    };
  }

  function scene(o) {
    const E = (cx, cy, rx, ry, mat, fx) => ({ t: 'e', cx, cy, rx, ry, mat, fx });
    const T = (a, b, c, mat, n) => ({ t: 'tri', a, b, c, mat, n: n || [0, -0.4] });
    const R = (x0, y0, x1, y1, mat) => ({ t: 'r', x0, y0, x1, y1, mat });
    const G = (a, b, w, mat) => ({ t: 'seg', a, b, w, mat });
    const A = (cx, cy, r, w, mat, up) => ({ t: 'arc', cx, cy, r, w, mat, up });
    const mir = e => e.t === 'e' || e.t === 'arc' ? { ...e, cx: -e.cx } : e.t === 'tri' ? { ...e, a: [-e.a[0], e.a[1]], b: [-e.b[0], e.b[1]], c: [-e.c[0], e.c[1]], n: [-e.n[0], e.n[1]] } : e.t === 'seg' ? { ...e, a: [-e.a[0], e.a[1]], b: [-e.b[0], e.b[1]] } : { ...e, x0: -e.x1, x1: -e.x0 };
    const both = (...l) => l.flatMap(e => [e, mir(e)]);
    const pat = o.pat === 'none' ? null : o.pat;
    const eyes = (cx, cy, r, lid) => {
      const L = [];
      if (o.eyes === 'closed') L.push(A(cx, cy - r * 0.5, r * 0.85, 0.05, 'dark', false));
      else if (o.eyes === 'happy') L.push(A(cx, cy + r * 0.5, r * 0.85, 0.05, 'dark', true));
      else {
        if (o.eyeSt === 'button') L.push(E(cx, cy, r * 0.62, r * 0.75, 'pupil'));
        else { L.push(E(cx, cy, r, r * 1.1, 'eye')); L.push(o.eyeSt === 'slit' ? E(cx, cy, r * 0.26, r * 0.95, 'pupil') : E(cx, cy + r * 0.08, r * 0.55, r * 0.62, 'pupil')); }
        L.push(E(cx - r * 0.38, cy - r * 0.42, r * 0.3, r * 0.3, 'shine'));
        if (o.eyes === 'half') L.push(E(cx, cy - r * 0.78, r * 1.3, r * 0.85, lid || 'fur'));
      }
      return both(...L);
    };
    let body = [], head = [], anchor = [0, -0.56], cheek = [0.32, -0.02], eyeP = [0.2, -0.2, 0.14], neck = [0.24, 0.36];
    const ring = (cx, cy, rx, ry, w, mat) => { const L = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = (i + 1) * Math.PI / 6; L.push(G([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], [cx + Math.cos(b) * rx, cy + Math.sin(b) * ry], w, mat)); } return L; };
    if (o.mode === 'egg') return [E(0, 0.4, 0.55, 0.7, 'egg'), E(-0.2, 0.2, 0.1, 0.1, 'spot'), E(0.25, 0.45, 0.12, 0.1, 'spot'), E(-0.12, 0.72, 0.09, 0.08, 'spot'), E(0.15, 0.02, 0.07, 0.07, 'spot'), E(-0.3, 0.5, 0.06, 0.06, 'spot')];
    if (o.sp === 'cat') {
      for (let i = 0; i <= 13; i++) { const t = i / 13; body.push(E(0.45 + 0.38 * Math.sin(t * 1.7), 0.92 - 1.05 * t, 0.1 - 0.03 * t, 0.1 - 0.03 * t, 'fur', pat)); }
      body.push(E(0, 0.42, 0.5, 0.55, 'fur', pat), ...both(E(-0.36, 0.72, 0.22, 0.26, 'fur', pat)), E(0, 0.5, 0.25, 0.42, 'belly'), ...both(E(-0.14, 0.72, 0.1, 0.26, 'fur')), ...both(E(-0.15, 0.94, 0.13, 0.08, 'belly')));
      head.push(...both(T([-0.46, -0.36], [-0.12, -0.52], [-0.38, -0.95], 'fur', [-0.35, -0.5])), ...both(T([-0.39, -0.42], [-0.2, -0.5], [-0.36, -0.8], 'inner', [-0.3, -0.4])), E(0, -0.18, 0.5, 0.4, 'fur', pat), ...both(E(-0.3, 0.0, 0.24, 0.17, 'fur')), E(0, -0.01, 0.21, 0.13, 'belly'), ...eyes(-0.2, -0.2, 0.14), T([-0.055, -0.085], [0.055, -0.085], [0, -0.03], 'nose'), ...both(A(-0.045, -0.03, 0.045, 0.03, 'dark', false)), ...both(G([-0.22, -0.03], [-0.78, -0.1], 0.02, 'whisk'), G([-0.22, 0.03], [-0.74, 0.13], 0.02, 'whisk')));
    } else if (o.sp === 'owl') {
      anchor = [0, -0.8]; cheek = [0.44, -0.2]; eyeP = [0.24, -0.37, 0.15]; neck = [0.06, 0.44];
      body.push(E(0, 0.33, 0.56, 0.62, 'fur', pat), ...both(E(-0.5, 0.38, 0.2, 0.48, 'wing', 'feather')), E(0, 0.45, 0.36, 0.44, 'belly', 'chev'), ...both(E(-0.16, 0.96, 0.1, 0.06, 'beak')));
      head.push(...both(T([-0.52, -0.58], [-0.22, -0.74], [-0.66, -1.0], 'fur', [-0.4, -0.5])), E(0, -0.38, 0.6, 0.45, 'fur', pat), ...both(E(-0.24, -0.37, 0.23, 0.23, 'belly')), ...eyes(-0.24, -0.37, 0.15, 'belly'), T([-0.065, -0.25], [0.065, -0.25], [0, -0.07], 'beak', [0, 0.2]));
    } else if (o.sp === 'fox') {
      anchor = [0, -0.5]; cheek = [0.3, 0.0]; eyeP = [0.2, -0.2, 0.13]; neck = [0.22, 0.34];
      for (let i = 0; i <= 12; i++) { const t = i / 12; body.push(E(0.4 + 0.5 * Math.sin(t * 1.5), 0.95 - 0.95 * t, 0.12 + 0.12 * Math.sin(t * 3.0), 0.12 + 0.12 * Math.sin(t * 3.0), t > 0.78 ? 'belly' : 'fur', t > 0.78 ? null : pat)); }
      body.push(E(0, 0.45, 0.45, 0.52, 'fur', pat), E(0, 0.28, 0.25, 0.3, 'belly'), ...both(E(-0.15, 0.8, 0.09, 0.2, 'fur')), ...both(E(-0.15, 0.97, 0.1, 0.06, 'sock')));
      head.push(...both(T([-0.45, -0.3], [-0.12, -0.5], [-0.42, -1.05], 'fur', [-0.35, -0.5])), ...both(T([-0.38, -0.38], [-0.2, -0.48], [-0.39, -0.85], 'inner', [-0.3, -0.4])), E(0, -0.15, 0.48, 0.36, 'fur', pat), ...both(E(-0.32, 0.02, 0.22, 0.15, 'belly')), T([-0.22, -0.04], [0.22, -0.04], [0, 0.22], 'belly', [0, 0.3]), ...eyes(-0.2, -0.2, 0.13), E(0, 0.16, 0.06, 0.045, 'dark'));
    } else if (o.sp === 'dragon') {
      cheek = [0.3, -0.05]; eyeP = [0.2, -0.25, 0.14]; neck = [0.2, 0.36];
      body.push(...both(T([-0.25, 0.05], [-0.98, -0.5], [-0.78, 0.45], 'wing', [-0.5, -0.3])));
      for (let i = 0; i <= 12; i++) { const t = i / 12; body.push(E(0.35 + 0.55 * t, 0.9 - 0.25 * t - 0.35 * t * t, 0.13 - 0.08 * t, 0.13 - 0.08 * t, 'fur', pat)); }
      body.push(T([0.82, 0.38], [1.02, 0.22], [1.05, 0.48], 'horn', [0.4, -0.3]), E(0, 0.45, 0.48, 0.52, 'fur', pat), E(0, 0.5, 0.27, 0.4, 'belly', 'chev'), ...both(E(-0.28, 0.85, 0.16, 0.14, 'fur')));
      head.push(...both(T([-0.32, -0.5], [-0.16, -0.55], [-0.42, -0.92], 'horn', [-0.3, -0.5])), E(0, -0.2, 0.48, 0.38, 'fur', pat), T([-0.07, -0.56], [0.07, -0.56], [0, -0.72], 'horn'), E(0, 0.03, 0.3, 0.17, 'belly'), ...both(E(-0.08, 0.0, 0.03, 0.025, 'dark')), ...eyes(-0.2, -0.25, 0.14));
    } else if (o.sp === 'crow') {
      anchor = [0, -0.72]; cheek = [0.36, -0.12]; eyeP = [0.24, -0.26, 0.16]; neck = [0.28, 0.4];
      body.push(T([-0.2, 0.7], [0.2, 0.7], [0, 1.05], 'wing'), ...both(E(-0.18, 0.97, 0.1, 0.05, 'bill')),
        E(0, 0.45, 0.6, 0.55, 'fur', pat), ...both(E(-0.52, 0.42, 0.18, 0.36, 'wing', 'feather')), E(0, 0.55, 0.32, 0.34, 'belly'));
      head.push(E(0, -0.2, 0.55, 0.5, 'fur', pat), ...both(T([-0.04, -0.66], [0.06, -0.68], [-0.1, -0.88], 'fur', [-0.2, -0.5])),
        ...eyes(-0.24, -0.26, 0.16), T([-0.1, -0.06], [0.1, -0.06], [0, 0.14], 'gold', [0, 0.3]), E(0, -0.07, 0.1, 0.04, 'gold'));
    } else {
      anchor = [0, -0.18]; cheek = [0.42, 0.42]; eyeP = [0.22, 0.25, 0.15]; neck = [0.62, 0.5];
      body.push(E(0, 1.02, 0.85, 0.08, 'wing'), E(0, 0.6, 0.8, 0.45, 'fur', pat), ...both(E(-0.55, 0.92, 0.12, 0.1, 'fur')), E(-0.45, 0.48, 0.09, 0.07, 'shine'));
      head.push(E(0, 0.22, 0.5, 0.42, 'fur', pat), ...eyes(-0.22, 0.25, 0.15), A(0, 0.42, 0.1, 0.035, 'dark', false), E(-0.25, 0.0, 0.08, 0.06, 'shine'));
    }
    if (o.pet && o.mode !== 'small') head.push(...both(E(-cheek[0], cheek[1], 0.09, 0.055, 'blush')));
    const [ax, ay] = anchor, acc = [];
    if (o.mode !== 'small') {
      if (o.acc === 'hat') acc.push(E(ax, ay + 0.02, 0.42, 0.07, 'hat'), T([ax - 0.26, ay], [ax + 0.26, ay], [ax + 0.1, ay - 0.62], 'hat', [0.2, -0.4]), E(ax + 0.03, ay - 0.18, 0.05, 0.05, 'gold'));
      if (o.acc === 'crown') acc.push(R(ax - 0.24, ay - 0.14, ax + 0.24, ay + 0.03, 'gold'), T([ax - 0.24, ay - 0.13], [ax - 0.1, ay - 0.13], [ax - 0.2, ay - 0.34], 'gold'), T([ax - 0.08, ay - 0.13], [ax + 0.08, ay - 0.13], [ax, ay - 0.38], 'gold'), T([ax + 0.1, ay - 0.13], [ax + 0.24, ay - 0.13], [ax + 0.2, ay - 0.34], 'gold'), E(ax, ay - 0.06, 0.05, 0.05, 'gem'));
      if (o.acc === 'bow') { const bx = ax + 0.3, by = ay + 0.06; acc.push(T([bx, by], [bx - 0.26, by - 0.16], [bx - 0.26, by + 0.14], 'bow', [-0.3, -0.3]), T([bx, by], [bx + 0.26, by - 0.16], [bx + 0.26, by + 0.14], 'bow', [0.3, -0.3]), E(bx, by, 0.07, 0.07, 'bow')); }
      if (o.acc === 'flower') { const fx = ax - 0.28, fy = ay + 0.04; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; acc.push(E(fx + Math.cos(a) * 0.1, fy + Math.sin(a) * 0.1, 0.075, 0.075, 'petal')); } acc.push(E(fx, fy, 0.055, 0.055, 'gold')); }
      if (o.acc === 'glasses') { const [ex, ey, er] = eyeP, r = er * 1.45; acc.push(...both(...ring(-ex, ey, r, r, 0.03, 'frame'), G([-ex - r, ey], [-ex - r - 0.14, ey - 0.05], 0.03, 'frame')), G([-ex + r, ey], [ex - r, ey], 0.03, 'frame')); }
      if (o.acc === 'scarf') { const [ny, nr] = neck; acc.push(E(0, ny, nr, 0.1, 'scarf', 'stripe'), R(0.1, ny, 0.24, ny + 0.3, 'scarf')); }
      if (o.acc === 'monocle') { const [ex, ey, er] = eyeP, r = er * 1.45; acc.push(...ring(ex, ey, r, r, 0.03, 'mono'), G([ex + r * 0.7, ey + r * 0.7], [ex + 0.2, ey + 0.5], 0.022, 'mono')); }
      if (o.acc === 'halo') acc.push(...ring(ax, ay - 0.26, 0.32, 0.08, 0.035, 'halo'));
      // ── зимові ── ковпак з помпоном, що звисає праворуч; ріжки з дзвіночками; навушники; крижана корона
      if (o.acc === 'santa') acc.push(T([ax - 0.3, ay - 0.01], [ax + 0.3, ay - 0.01], [ax + 0.44, ay - 0.52], 'santa', [0.2, -0.4]), E(ax, ay + 0.02, 0.43, 0.09, 'fluff'), E(ax + 0.45, ay - 0.53, 0.13, 0.13, 'fluff'));
      if (o.acc === 'antlers') acc.push(...both(G([-0.16, ay + 0.06], [-0.34, ay - 0.44], 0.07, 'antler'), G([-0.26, ay - 0.18], [-0.5, ay - 0.28], 0.06, 'antler'), G([-0.32, ay - 0.38], [-0.54, ay - 0.54], 0.06, 'antler'), G([-0.34, ay - 0.44], [-0.26, ay - 0.66], 0.06, 'antler'),
        E(-0.52, ay - 0.29, 0.065, 0.065, 'gold'), E(-0.26, ay - 0.68, 0.06, 0.06, 'gold')), E(-0.56, ay - 0.56, 0.07, 0.07, 'bulbR'), E(0.56, ay - 0.56, 0.07, 0.07, 'bulbB'));
      if (o.acc === 'earmuffs') { const w = eyeP[0] * 2.4, cy = eyeP[1] + 0.02; acc.push(A(0, cy, w, 0.06, 'fluff', true), ...both(E(-w, cy, 0.15, 0.19, 'muff', 'weave'))); }
      if (o.acc === 'icecrown') acc.push(R(ax - 0.26, ay - 0.12, ax + 0.26, ay + 0.03, 'ice'), T([ax - 0.27, ay - 0.11], [ax - 0.13, ay - 0.11], [ax - 0.22, ay - 0.36], 'ice', [-0.3, -0.3]),
        T([ax - 0.11, ay - 0.11], [ax + 0.11, ay - 0.11], [ax, ay - 0.5], 'ice', [0.1, -0.5]), T([ax + 0.13, ay - 0.11], [ax + 0.27, ay - 0.11], [ax + 0.22, ay - 0.36], 'ice', [0.3, -0.3]), E(ax, ay - 0.05, 0.05, 0.05, 'gem2'), E(ax - 0.06, ay - 0.3, 0.025, 0.04, 'shine'));
      if (o.acc === 'horns') acc.push(...both(T([-0.24, ay + 0.12], [-0.06, ay + 0.06], [-0.18, ay - 0.34], 'branch', [-0.3, -0.5])));
    }
    const place = [], front = [];
    if (o.mode !== 'small' && !o.noPlace) {
      if (o.place === 'pillow') place.push(E(0, 1.04, 0.98, 0.14, 'pillow'), ...both(E(-0.98, 1.0, 0.06, 0.06, 'gold')));
      if (o.place === 'cloud') place.push(E(-0.55, 1.02, 0.36, 0.16, 'cloud'), E(0.55, 1.02, 0.36, 0.16, 'cloud'), E(-0.22, 0.97, 0.36, 0.2, 'cloud'), E(0.25, 0.98, 0.34, 0.19, 'cloud'), E(0, 1.08, 0.8, 0.12, 'cloud'));
      if (o.place === 'branch') place.push(E(0, 1.0, 1.1, 0.06, 'branch'), E(0.7, 0.9, 0.09, 0.05, 'leaf'), E(-0.8, 1.06, 0.08, 0.045, 'leaf'));
      if (o.place === 'books') place.push(R(-0.96, 1.04, 0.92, 1.19, 'bookB'), R(-0.86, 0.93, 0.82, 1.04, 'bookA'), R(-0.8, 0.96, 0.76, 0.99, 'page'));
      if (o.place === 'candle') { const fl = 0.045 + 0.012 * ((o.tick || 0) % 3); place.push(E(-0.93, 1.1, 0.24, 0.06, 'gold'), R(-1.08, 0.5, -0.78, 1.08, 'wax'), E(-0.93, 0.36, fl + 0.02, 0.12, 'flame'), E(-0.93, 0.4, 0.03, 0.05, 'shine')); }
      if (o.place === 'basket') { place.push(E(0, 0.84, 0.9, 0.1, 'wickerIn')); front.push(E(0, 1.0, 0.92, 0.2, 'wicker', 'weave'), E(0, 0.83, 0.92, 0.05, 'wicker')); }
      if (o.place === 'chest') place.push(R(-0.95, 0.84, 0.95, 1.18, 'chestW'), R(-0.95, 0.84, 0.95, 0.91, 'gold'), ...both(R(-0.8, 0.84, -0.7, 1.18, 'gold')), R(-0.07, 0.93, 0.07, 1.06, 'gold'));
      // ── декор (листопад 2026) ── предмети збоку — ліворуч (праворуч у кота й лиса хвіст)
      if (o.place === 'rug') place.push(E(0, 1.06, 1.24, 0.17, 'rug', 'rugS'), ...both(G([-1.18, 1.06], [-1.32, 1.1], 0.03, 'gold'), G([-1.17, 1.12], [-1.31, 1.18], 0.03, 'gold')));
      if (o.place === 'lantern') { const fl = 0.07 + 0.015 * ((o.tick || 0) % 3); place.push(E(0, 1.1, 0.9, 0.06, 'stone'), R(-1.22, 0.42, -0.8, 1.06, 'lglass'), R(-1.27, 0.34, -0.75, 0.44, 'iron'), R(-1.27, 1.04, -0.75, 1.12, 'iron'), R(-1.04, 0.44, -0.98, 1.04, 'iron'), T([-1.27, 0.35], [-0.75, 0.35], [-1.01, 0.12], 'iron', [0, -0.5]), E(-1.01, 0.76, fl, 0.15, 'flame'), E(-1.01, 0.8, 0.03, 0.05, 'shine')); }
      if (o.place === 'teacup') { place.push(E(0, 1.13, 1.18, 0.09, 'saucer'), E(0, 0.62, 0.78, 0.09, 'cupIn')); front.push(E(0, 0.88, 0.82, 0.32, 'cup', 'band'), ...ring(0.98, 0.86, 0.2, 0.17, 0.055, 'cup')); }
      if (o.place === 'nest') { place.push(E(0, 0.82, 0.9, 0.1, 'twigIn')); front.push(E(0, 1.0, 0.98, 0.23, 'twig', 'weave'), E(0.66, 0.82, 0.13, 0.17, 'shell'), E(-0.72, 0.85, 0.11, 0.15, 'shell')); }
      if (o.place === 'scrolls') place.push(E(-0.46, 1.05, 0.55, 0.13, 'paper'), E(-1.02, 1.05, 0.07, 0.13, 'paperE'), E(0.46, 1.08, 0.58, 0.12, 'paper'), E(1.05, 1.08, 0.07, 0.12, 'paperE'), R(-0.54, 0.92, -0.44, 1.18, 'scarf'));
      if (o.place === 'inkwell') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-1.0, 0.9, 0.28, 0.21, 'inkG'), R(-1.09, 0.6, -0.91, 0.74, 'inkG'), R(-1.13, 0.56, -0.87, 0.62, 'gold'), T([-1.0, 0.64], [-0.9, 0.66], [-0.6, -0.3], 'quill', [0.4, -0.3]), G([-0.98, 0.66], [-0.66, -0.2], 0.02, 'whisk'), E(-1.08, 0.86, 0.05, 0.06, 'shine'));
      if (o.place === 'plant') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-1.0, 0.36, 0.1, 0.34, 'leaf'), E(-1.16, 0.5, 0.1, 0.27, 'leaf'), E(-0.84, 0.5, 0.1, 0.27, 'leaf'), R(-1.22, 0.74, -0.78, 1.1, 'pot'), R(-1.27, 0.68, -0.73, 0.78, 'pot'));
      if (o.place === 'pumpkin') place.push(E(0, 1.1, 0.9, 0.06, 'leaf'), E(-0.98, 0.88, 0.34, 0.25, 'pumpkin', 'ribs'), R(-1.02, 0.58, -0.94, 0.67, 'branch'), E(-0.86, 0.6, 0.11, 0.05, 'leaf'), E(1.06, 1.0, 0.2, 0.15, 'pumpkin', 'ribs'), R(1.04, 0.82, 1.08, 0.87, 'branch'));
      if (o.place === 'stamp') place.push(E(-1.0, 0.42, 0.14, 0.12, 'wood'), R(-1.05, 0.5, -0.95, 0.76, 'wood'), R(-1.26, 0.76, -0.74, 1.02, 'wood'), R(-1.26, 0.76, -0.74, 0.83, 'gold'), R(-1.28, 1.02, -0.72, 1.1, 'inkpad'), E(0.98, 1.1, 0.28, 0.07, 'inkpad'), E(0, 1.1, 0.7, 0.06, 'stone'));
      if (o.place === 'mushrooms') place.push(E(0, 1.08, 1.1, 0.11, 'moss'), R(-1.1, 0.66, -0.94, 1.08, 'stem'), E(-1.02, 0.62, 0.32, 0.2, 'cap', 'dotsW'), R(-0.78, 0.88, -0.68, 1.08, 'stem'), E(-0.73, 0.86, 0.18, 0.12, 'cap', 'dotsW'), R(1.02, 0.92, 1.1, 1.08, 'stem'), E(1.06, 0.9, 0.14, 0.09, 'cap'));
      if (o.place === 'crystals') place.push(E(0, 1.1, 1.0, 0.07, 'stone'), T([-1.3, 1.1], [-0.94, 1.1], [-1.12, 0.22], 'crys', [-0.4, -0.3]), T([-1.06, 1.1], [-0.7, 1.1], [-0.84, 0.46], 'crys', [0.5, -0.3]), T([-1.34, 1.1], [-1.12, 1.1], [-1.32, 0.6], 'crys', [-0.6, -0.2]), T([0.92, 1.1], [1.18, 1.1], [1.06, 0.72], 'crys', [0.4, -0.3]));
      if (o.place === 'potion') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-1.0, 0.86, 0.29, 0.26, 'potion'), R(-1.07, 0.44, -0.93, 0.64, 'lglass'), R(-1.11, 0.36, -0.89, 0.46, 'cork'), E(-1.1, 0.78, 0.06, 0.08, 'shine'), E(1.06, 0.98, 0.16, 0.14, 'potion2'), R(1.02, 0.76, 1.1, 0.86, 'lglass'), R(1.0, 0.71, 1.12, 0.77, 'cork'));
      if (o.place === 'skull') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-1.0, 0.78, 0.3, 0.27, 'bone'), R(-1.16, 0.88, -0.84, 1.08, 'bone'), E(-1.1, 0.78, 0.08, 0.09, 'dark'), E(-0.9, 0.78, 0.08, 0.09, 'dark'), T([-1.04, 0.95], [-0.96, 0.95], [-1.0, 0.87], 'dark'), R(-1.07, 1.0, -1.05, 1.08, 'dark'), R(-0.95, 1.0, -0.93, 1.08, 'dark'), R(-1.07, 0.3, -0.93, 0.52, 'wax'), E(-1.0, 0.22, 0.05, 0.1, 'flame'));
      if (o.place === 'hourglass') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), R(-1.27, 0.3, -0.73, 0.38, 'wood'), R(-1.27, 1.02, -0.73, 1.1, 'wood'), ...[-1.25, -0.75].map(x => R(x - 0.04, 0.38, x + 0.04, 1.02, 'wood')), T([-1.19, 0.38], [-0.81, 0.38], [-1.0, 0.7], 'hglass', [0, 0.3]), T([-1.19, 1.02], [-0.81, 1.02], [-1.0, 0.7], 'hglass', [0, -0.3]), T([-1.13, 1.02], [-0.87, 1.02], [-1.0, 0.82], 'sand', [0, -0.3]), T([-1.08, 0.48], [-0.92, 0.48], [-1.0, 0.62], 'sand', [0, 0.3]), R(-1.01, 0.7, -0.99, 0.9, 'sand'));
      if (o.place === 'bell') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-1.0, 1.06, 0.32, 0.07, 'wood'), E(-1.0, 0.9, 0.27, 0.24, 'gold'), R(-1.27, 0.9, -0.73, 1.01, 'gold'), R(-1.03, 0.6, -0.97, 0.68, 'gold'), E(-1.0, 0.58, 0.06, 0.05, 'gold'), E(-1.1, 0.8, 0.05, 0.07, 'shine'));
      if (o.place === 'globe') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), R(-1.04, 0.86, -0.96, 1.04, 'wood'), E(-1.0, 1.06, 0.2, 0.05, 'wood'), E(-1.0, 0.6, 0.27, 0.27, 'globe', 'land'), A(-1.0, 0.6, 0.31, 0.03, 'gold', true), A(-1.0, 0.6, 0.31, 0.03, 'gold', false), E(-1.08, 0.52, 0.05, 0.05, 'shine'));
      if (o.place === 'teapot') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), ...ring(-1.25, 0.84, 0.09, 0.12, 0.04, 'cup'), E(-1.0, 0.87, 0.3, 0.22, 'cup', 'band'), T([-0.76, 0.82], [-0.74, 0.94], [-0.58, 0.66], 'cup', [0.4, -0.3]), E(-1.0, 0.64, 0.15, 0.06, 'cup'), E(-1.0, 0.57, 0.04, 0.04, 'gold'), E(-0.58, 0.58, 0.03, 0.06, 'whisk'));
      if (o.place === 'gift') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), R(-1.25, 0.68, -0.75, 1.1, 'giftB'), R(-1.03, 0.68, -0.97, 1.1, 'gold'), R(-1.25, 0.85, -0.75, 0.91, 'gold'), T([-1.0, 0.68], [-1.2, 0.52], [-1.18, 0.7], 'gold', [-0.3, -0.3]), T([-1.0, 0.68], [-0.8, 0.52], [-0.82, 0.7], 'gold', [0.3, -0.3]));
      if (o.place === 'birdcage') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), R(-1.27, 1.02, -0.73, 1.1, 'gold'), ...[-1.24, -1.12, -1.0, -0.88, -0.76].map(x => G([x, 0.56], [x, 1.02], 0.032, 'gold')), A(-1.0, 0.58, 0.25, 0.04, 'gold', true), G([-1.0, 0.33], [-1.0, 0.2], 0.035, 'gold'), E(-1.0, 0.84, 0.13, 0.11, 'leaf'), T([-0.93, 0.82], [-0.93, 0.86], [-0.86, 0.84], 'gold'), R(-1.2, 0.93, -0.8, 0.95, 'gold'));
      if (o.place === 'snowman') place.push(E(0, 1.1, 1.0, 0.07, 'snow'), E(-1.0, 0.9, 0.25, 0.21, 'snow'), E(-1.0, 0.6, 0.17, 0.15, 'snow'), R(-1.17, 0.44, -0.83, 0.48, 'inkG'), R(-1.1, 0.26, -0.9, 0.46, 'inkG'), E(-1.06, 0.58, 0.025, 0.025, 'dark'), E(-0.94, 0.58, 0.025, 0.025, 'dark'), T([-1.0, 0.62], [-1.0, 0.67], [-0.84, 0.66], 'pumpkin', [0.3, -0.3]), E(-1.0, 0.75, 0.16, 0.04, 'scarf'));
      if (o.place === 'lute') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), G([-0.98, 0.7], [-0.76, -0.05], 0.07, 'wood2'), R(-0.86, -0.16, -0.68, 0.0, 'wood2'), E(-1.02, 0.84, 0.31, 0.3, 'wood'), E(-1.0, 0.8, 0.08, 0.08, 'dark'), R(-1.1, 1.0, -0.94, 1.03, 'dark'), G([-1.03, 1.0], [-0.8, 0.05], 0.008, 'whisk'));
      if (o.place === 'cauldron') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), ...[-1.2, -0.8].map(x => R(x - 0.03, 0.98, x + 0.03, 1.1, 'iron')), E(-1.0, 0.85, 0.33, 0.25, 'iron'), E(-1.0, 0.63, 0.33, 0.07, 'iron'), E(-1.0, 0.62, 0.27, 0.045, 'brew'), E(-0.93, 0.5, 0.045, 0.045, 'brew'), E(-1.07, 0.4, 0.035, 0.035, 'brew'), E(-0.98, 0.3, 0.025, 0.025, 'brew'));
      if (o.place === 'runestone') place.push(E(0, 1.1, 0.95, 0.07, 'moss'), E(-1.0, 0.74, 0.26, 0.4, 'stone2'), G([-1.06, 0.5], [-1.06, 0.78], 0.025, 'rune'), G([-1.06, 0.6], [-0.94, 0.52], 0.025, 'rune'), G([-1.06, 0.68], [-0.94, 0.76], 0.025, 'rune'), G([-1.0, 0.86], [-0.92, 0.98], 0.025, 'rune'), G([-1.08, 0.98], [-1.0, 0.86], 0.025, 'rune'));
      if (o.place === 'oldkey') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), ...ring(-1.14, 0.92, 0.12, 0.12, 0.04, 'gold'), G([-1.02, 0.94], [-0.6, 0.94], 0.04, 'gold'), R(-0.68, 0.94, -0.63, 1.05, 'gold'), R(-0.78, 0.94, -0.73, 1.02, 'gold'));
      if (o.place === 'goldegg') place.push(E(-1.0, 1.04, 0.32, 0.09, 'twig', 'weave'), E(-1.0, 0.8, 0.2, 0.27, 'gold'), E(-1.07, 0.7, 0.05, 0.07, 'shine'), E(0, 1.1, 0.7, 0.05, 'stone'));
      if (o.place === 'phoenix') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), E(-0.96, 0.56, 0.17, 0.5, 'flame2'), E(-0.96, 0.62, 0.09, 0.36, 'flameC'), E(-0.95, 0.12, 0.08, 0.1, 'flame2'), G([-1.02, 1.1], [-0.86, 0.2], 0.02, 'gold'));
      if (o.place === 'mask') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), G([-1.26, 0.72], [-1.34, 0.98], 0.025, 'scarf'), G([-0.74, 0.72], [-0.66, 0.98], 0.025, 'scarf'), E(-1.0, 0.76, 0.28, 0.2, 'mask'), E(-1.1, 0.72, 0.075, 0.05, 'dark'), E(-0.9, 0.72, 0.075, 0.05, 'dark'), E(-1.0, 0.9, 0.08, 0.04, 'gold'));
      if (o.place === 'xtree') place.push(E(0, 1.1, 1.0, 0.07, 'snow'), R(-1.04, 0.96, -0.9, 1.1, 'wood'), T([-1.36, 1.0], [-0.58, 1.0], [-0.97, 0.46], 'pine', [-0.2, -0.4]), T([-1.3, 0.7], [-0.64, 0.7], [-0.97, 0.18], 'pine', [-0.2, -0.4]),
        T([-1.22, 0.42], [-0.72, 0.42], [-0.97, -0.08], 'pine', [-0.2, -0.4]), T([-1.06, -0.08], [-0.88, -0.08], [-0.97, -0.24], 'gold'), T([-1.06, -0.18], [-0.88, -0.18], [-0.97, -0.02], 'gold'),
        E(-1.16, 0.88, 0.06, 0.06, 'bulbR'), E(-0.78, 0.86, 0.06, 0.06, 'gold'), E(-0.96, 0.6, 0.055, 0.055, 'bulbB'), E(-1.12, 0.52, 0.05, 0.05, 'gold'), E(-0.86, 0.36, 0.05, 0.05, 'bulbR'), E(-1.02, 0.2, 0.05, 0.05, 'bulbB'), E(1.05, 1.02, 0.14, 0.08, 'snow'));
      if (o.place === 'cocoa') place.push(E(0, 1.1, 0.9, 0.06, 'stone'), ...ring(-0.74, 0.88, 0.09, 0.11, 0.04, 'mug'), R(-1.22, 0.7, -0.8, 1.08, 'mug'), R(-1.22, 0.84, -0.8, 0.9, 'fluff'), E(-1.01, 0.7, 0.21, 0.05, 'cocoa'),
        E(-1.09, 0.66, 0.06, 0.045, 'fluff'), E(-0.95, 0.65, 0.055, 0.045, 'fluff'), G([-1.04, 0.56], [-0.98, 0.42], 0.022, 'steam'), G([-0.98, 0.42], [-1.04, 0.28], 0.022, 'steam'), G([-0.92, 0.52], [-0.88, 0.4], 0.02, 'steam'));
      if (o.place === 'throne') place.push(R(-0.7, -0.95, 0.7, 1.0, 'velvet'), ...both(R(-0.84, -1.0, -0.7, 1.12, 'gold')), T([-0.84, -1.0], [0.84, -1.0], [0, -1.32], 'gold', [0, -0.6]), E(0, -1.1, 0.07, 0.07, 'gem'), E(0, 1.05, 1.0, 0.13, 'velvet'));
    }
    if (o.away) return [...place, ...front];
    head.forEach(e => { e.up = true; }); acc.forEach(e => { e.up = true; });
    return [...place, ...body, ...head, ...acc, ...front];
  }

  const MAT = { fur: v => v, belly: v => v * 0.9 + 0.2, inner: v => v * 0.55, eye: v => 0.65 + 0.35 * v, pupil: () => 0.04, shine: () => 1, nose: () => 0.6, dark: () => 0.05, whisk: () => 0.8, wing: v => v * 0.75, beak: v => 0.55 + 0.4 * v, horn: v => 0.3 + 0.6 * v, hat: v => v, gold: v => 0.3 + 0.7 * v, gem: v => 0.5 + 0.5 * v, bow: v => v, petal: v => 0.4 + 0.6 * v, pillow: v => v, branch: v => 0.2 + 0.6 * v, leaf: v => v, blush: () => 0.7, cloud: v => 0.45 + 0.55 * v, frame: () => 0.7, mono: () => 0.8, chestW: v => 0.3 + 0.6 * v, scarf: v => v, halo: () => 0.85, bookA: v => v, bookB: v => v, page: () => 0.9, wax: v => 0.4 + 0.6 * v, flame: () => 0.9, wicker: v => 0.3 + 0.6 * v, wickerIn: v => 0.15 + 0.3 * v, velvet: v => v * 0.8 + 0.1, rug: v => 0.5 + 0.5 * v, stone: v => 0.2 + 0.4 * v, lglass: () => 0.85, iron: v => 0.25 + 0.4 * v, hglass: () => 0.7, globe: v => 0.35 + 0.65 * v, giftB: v => 0.35 + 0.65 * v, snow: v => 0.55 + 0.45 * v, brew: () => 0.9, stone2: v => 0.3 + 0.55 * v, rune: () => 1, flame2: v => 0.45 + 0.55 * v, flameC: () => 0.95, mask: v => 0.5 + 0.5 * v, wood2: v => 0.4 + 0.5 * v, cup: v => 0.45 + 0.55 * v, saucer: v => 0.4 + 0.5 * v, cupIn: v => 0.2 + 0.3 * v, twig: v => 0.25 + 0.6 * v, twigIn: v => 0.12 + 0.25 * v, shell: v => 0.5 + 0.5 * v, paper: v => 0.5 + 0.5 * v, paperE: v => 0.3 + 0.4 * v, inkG: v => 0.2 + 0.5 * v, quill: v => 0.5 + 0.5 * v, pot: v => 0.3 + 0.6 * v, pumpkin: v => 0.3 + 0.7 * v, wood: v => 0.3 + 0.6 * v, inkpad: v => 0.3 + 0.5 * v, moss: v => 0.25 + 0.5 * v, stem: v => 0.6 + 0.4 * v, cap: v => 0.3 + 0.7 * v, crys: v => 0.35 + 0.65 * v, potion: v => 0.45 + 0.55 * v, potion2: v => 0.4 + 0.6 * v, cork: v => 0.4 + 0.5 * v, bone: v => 0.45 + 0.55 * v, sand: () => 0.75, bill: v => 0.3 + 0.5 * v, santa: v => 0.3 + 0.7 * v, fluff: v => 0.6 + 0.4 * v, antler: v => 0.3 + 0.6 * v, bulbR: () => 0.95, bulbB: () => 0.95, muff: v => 0.4 + 0.6 * v, ice: v => 0.45 + 0.55 * v, gem2: v => 0.5 + 0.5 * v, pine: v => 0.25 + 0.6 * v, mug: v => 0.35 + 0.6 * v, cocoa: v => 0.3 + 0.4 * v, steam: () => 0.8, egg: v => 0.3 + 0.7 * v, spot: v => v, sock: v => v * 0.6 };
  const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const cache = new Map();
  const NOEDGE = { whisk: 1, halo: 1, frame: 1, mono: 1, steam: 1 };

  function pixels(o) {
    const key = JSON.stringify(o);
    const hitC = cache.get(key);
    if (hitC) return hitC;
    const N = 48, X0 = -1.35, X1 = 1.35, Y0 = -1.5, Y1 = 1.2;
    const buf = new Uint8ClampedArray(N * N * 4);
    const els = scene(o);
    const sh = (nx, ny, nz) => 0.15 + 0.85 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
    const inTri = (x, y, a, b, c) => { const s = (p, q) => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]); const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
    const bob = o.bob ? 0.055 : 0;
    const hit = (x0, y0) => {
      let x = x0, y = y0;
      if (o.mode === 'small') { x = x0 / 0.72; y = (y0 - 0.32) / 0.72; }
      if (o.mode === 'egg' && o.bob) x += 0.06;
      for (let i = els.length - 1; i >= 0; i--) {
        const e = els[i], yy = e.up ? y + bob : y; let v = null;
        if (e.t === 'e') {
          const nx = (x - e.cx) / e.rx, ny = (yy - e.cy) / e.ry, d = nx * nx + ny * ny;
          if (d < 1) {
            v = sh(nx, ny, Math.sqrt(1 - d));
            if (e.fx === 'stripe' && Math.sin(yy * 22 + Math.abs(x) * 6) > 0.55) v *= 0.6;
            if (e.fx === 'spots' && Math.sin(x * 17 + 1) * Math.sin(yy * 17) > 0.55) v *= 0.55;
            if (e.fx === 'chev' && Math.sin(yy * 26 - Math.abs(x) * 14) > 0.6) v *= 0.62;
            if (e.fx === 'weave' && Math.sin(x * 26) * Math.sin(yy * 34) > 0.15) v *= 0.62;
            if (e.fx === 'feather' && Math.sin(yy * 30 + Math.abs(x) * 4) > 0.45) v *= 0.68;
            if (e.fx === 'rugS' && Math.sin(x * 15) > 0.35) v *= 0.55;
            if (e.fx === 'ribs' && Math.sin((x - e.cx) * 34) > 0.6) v *= 0.62;
            if (e.fx === 'band' && Math.abs(ny + 0.1) < 0.16) v *= 0.55;
            if (e.fx === 'land' && Math.sin(x * 13 + yy * 7) * Math.sin(yy * 15 - x * 3) > 0.2) v *= 0.55;
            if (e.fx === 'dotsW' && ny < 0.2 && Math.sin(x * 40) * Math.sin(yy * 40) > 0.55) v = 1.2;
          }
        } else if (e.t === 'tri') { if (inTri(x, yy, e.a, e.b, e.c)) v = sh(e.n[0], e.n[1], Math.sqrt(Math.max(0, 1 - e.n[0] ** 2 - e.n[1] ** 2))); }
        else if (e.t === 'r') { if (x >= e.x0 && x <= e.x1 && yy >= e.y0 && yy <= e.y1) v = 0.5 + 0.4 * (1 - (yy - e.y0) / (e.y1 - e.y0)); }
        else if (e.t === 'seg') { if (segD(x, yy, e.a, e.b) < e.w) v = 1; }
        else if (e.t === 'arc') { const d = Math.hypot(x - e.cx, yy - e.cy); if ((e.up ? yy < e.cy : yy > e.cy) && Math.abs(d - e.r) < e.w) v = 1; }
        if (v !== null) return { m: e.mat, v: Math.max(0, Math.min(1, MAT[e.mat](v))) };
      }
      return null;
    };
    const P = [];
    for (let r = 0; r < N; r++) { const row = []; for (let c = 0; c < N; c++) row.push(hit(X0 + (c + 0.5) * (X1 - X0) / N, Y0 + (r + 0.5) * (Y1 - Y0) / N)); P.push(row); }
    const C = hx(o.col), DK = [20, 16, 28], OL = [8, 6, 12], WH = [255, 255, 255];
    const ramp = (base, v) => { const q = Math.round(v * 4) / 4; return q <= 0.5 ? mix(DK, base, 0.35 + q * 1.3) : mix(base, WH, (q - 0.5) * 0.8); };
    const pink = hx('#e59aa3'), gold = hx('#ffd700');
    const COL = { fur: v => ramp(C, v), belly: v => ramp(mix(C, WH, 0.45), v), wing: v => ramp(mix(C, DK, 0.3), v), sock: v => ramp(mix(C, DK, 0.45), v), inner: v => mix(DK, pink, 0.5 + 0.4 * v), eye: v => ramp(hx(o.iris), v), pupil: () => OL, shine: () => WH, nose: () => pink, dark: () => OL, whisk: () => mix(C, WH, 0.7), beak: v => ramp(gold, v), horn: v => ramp(hx('#f3ecdb'), v), hat: v => ramp(hx('#483d8b'), v), gold: v => ramp(gold, v), gem: v => ramp(pink, v), bow: v => ramp(pink, v), petal: v => ramp(hx('#f3ecdb'), v), pillow: v => ramp(hx('#7d2f38'), v), branch: v => ramp([90, 74, 60], v), leaf: v => ramp(hx('#7fd1c4'), v), blush: () => pink, cloud: v => ramp(hx('#d6dbe3'), v), frame: v => ramp([92, 70, 48], v), mono: v => ramp(gold, v), chestW: v => ramp([110, 74, 48], v), scarf: v => ramp(hx('#9c4f63'), v), halo: v => ramp(hx('#ffd76b'), v), bookA: v => ramp(hx('#7d2f38'), v), bookB: v => ramp(hx('#483d8b'), v), page: v => ramp(hx('#f3ecdb'), v), wax: v => ramp(hx('#f3ecdb'), v), flame: v => ramp(hx('#ffb347'), v), wicker: v => ramp([168, 124, 74], v), wickerIn: v => ramp([168, 124, 74], v), velvet: v => ramp(hx('#483d8b'), v), rug: v => ramp(hx('#c8394a'), v), stone: v => ramp([84, 80, 92], v), lglass: v => ramp(hx('#ffd76b'), v), iron: v => ramp([70, 70, 82], v), hglass: v => ramp(hx('#a8d8ff'), v), globe: v => ramp(hx('#6495ed'), v), giftB: v => ramp(hx('#c8394a'), v), snow: v => ramp(hx('#eef3f8'), v), brew: v => ramp(hx('#8fd18a'), v), stone2: v => ramp([110, 106, 124], v), rune: v => ramp(hx('#7fd1c4'), v), flame2: v => ramp(hx('#ff7a45'), v), flameC: v => ramp(hx('#ffd76b'), v), mask: v => ramp(hx('#f3ecdb'), v), wood2: v => ramp([150, 110, 70], v), cup: v => ramp(hx('#f3ecdb'), v), saucer: v => ramp(hx('#d6dbe3'), v), cupIn: v => ramp(hx('#8a5a3c'), v), twig: v => ramp([128, 96, 62], v), twigIn: v => ramp([128, 96, 62], v), shell: v => ramp(hx('#a8d8ff'), v), paper: v => ramp(hx('#e8dcc0'), v), paperE: v => ramp(hx('#c8b48a'), v), inkG: v => ramp(hx('#2b2540'), v), quill: v => ramp(hx('#f3ecdb'), v), pot: v => ramp(hx('#c8794a'), v), pumpkin: v => ramp(hx('#ff7a45'), v), wood: v => ramp([120, 82, 52], v), inkpad: v => ramp(hx('#b0303c'), v), moss: v => ramp(hx('#5e9a8f'), v), stem: v => ramp(hx('#f3ecdb'), v), cap: v => ramp(hx('#c8394a'), v), crys: v => ramp(hx('#9b5de5'), v), potion: v => ramp(hx('#7fd1c4'), v), potion2: v => ramp(hx('#e59aa3'), v), cork: v => ramp([150, 110, 70], v), bone: v => ramp(hx('#e8e2d0'), v), sand: v => ramp(hx('#ffd76b'), v), bill: v => ramp([72, 72, 84], v), santa: v => ramp(hx('#c8394a'), v), fluff: v => ramp(hx('#f6f8fb'), v), antler: v => ramp([150, 110, 70], v), bulbR: v => ramp(hx('#ff4d4d'), v), bulbB: v => ramp(hx('#6495ed'), v), muff: v => ramp(hx('#e0586a'), v), ice: v => ramp(hx('#bfe6ff'), v), gem2: v => ramp(hx('#6495ed'), v), pine: v => ramp(hx('#2f7d5b'), v), mug: v => ramp(hx('#c8394a'), v), cocoa: v => ramp(hx('#7a4a2e'), v), steam: v => ramp(hx('#d6dbe3'), v), egg: v => ramp(hx(o.egg || '#f3ecdb'), v), spot: v => ramp(hx(o.eggSpot || o.col), v) };
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= N || y >= N) return; const i = (y * N + x) * 4; buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const h = P[y][x]; if (!h) continue;
      const edge = !NOEDGE[h.m] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !(P[y + b] && P[y + b][x + a]));
      let c = edge ? OL : COL[h.m](h.v);
      if (o.dim) { const g = (c[0] + c[1] + c[2]) / 3; c = mix(c, [g, g, g], 0.75).map(v => Math.round(v * 0.75)); }
      put(x, y, c);
    }
    const sprite = (rows, x0, y0, c) => { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'x') put(x0 + i, y0 + j, c); })); };
    const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
    const Z = ['xxxx', '..x.', '.x..', 'xxxx'], z = ['xxx', '.x.', 'xxx'];
    const k = (o.tick || 0) % 3;
    const STAR = ['...x...', '...x...', '..xxx..', 'xxxxxxx', '..xxx..', '...x...', '...x...'];
    const NOTE = ['.xxxxx', '.x...x', '.x...x', 'xx..xx', 'xx..xx'], NOTE2 = ['.xx', '.x.', '.x.', 'xx.', 'xx.'];
    const YARN = ['.xxxx.', 'xx..xx', 'x.xx.x', 'xxx..x', '.xxxx.'];
    if (o.hearts) {
      if (o.toy === 'star') { sprite(STAR, 36, 8 - k * 2, gold); if (k > 0) sprite(['.x.', 'xxx', '.x.'], 30, 6 - k, [255, 240, 170]); }
      else if (o.toy === 'note') { sprite(NOTE, 36, 9 - k * 2, hx('#d0caff')); if (k > 0) sprite(NOTE2, 30, 6 - k, hx('#6495ed')); }
      else if (o.toy === 'moth') { const M = ['x...x', 'xx.xx', '.xxx.', 'xx.xx', 'x...x']; sprite(M, 36 + (k === 1 ? 1 : 0), 9 - k * 2, hx('#f3ecdb')); if (k > 0) sprite(M, 29, 5 - k, hx('#d0caff')); }
      else if (o.toy === 'seeds') { const S = ['.x.', 'xxx', 'xxx', '.x.']; sprite(S, 37, 9 - k * 2, hx('#ffd76b')); sprite(S, 41, 13 - k, hx('#c8794a')); if (k > 0) sprite(S, 31, 6 - k, hx('#ffd76b')); }
      else if (o.toy === 'leaves') { const L = ['..xx', '.xxx', 'xxx.', 'x...']; sprite(L, 37, 9 - k * 2, hx('#ff7a45')); if (k > 0) sprite(L, 30, 6 - k, hx('#c8794a')); sprite(['xx', 'x.'], 43, 13 - k, hx('#ffd76b')); }
      else if (o.toy === 'flakes') { const FL = ['x.x.x', '.xxx.', 'xxxxx', '.xxx.', 'x.x.x'], fl = ['x.x', '.x.', 'x.x']; sprite(FL, 36, 8 - k * 2, hx('#f6f8fb')); sprite(fl, 42, 14 - k, hx('#bfe6ff')); if (k > 0) sprite(fl, 30, 5 - k, hx('#a8d8ff')); }
      else if (o.toy === 'yarn') { sprite(YARN, 38, k === 1 ? 34 : 37, hx('#6495ed')); sprite(['x.x', 'xxx', '.x.'], 36, 9 - k, pink); }
      else { sprite(HEART, 36, 9 - k * 2, pink); if (k > 0) sprite(['x.x', 'xxx', '.x.'], 31, 5 - k, pink); }
    }
    if (o.z === 'small') sprite(z, 37 + k, 12 - k * 2, [200, 200, 220]);
    if (o.z === 'big') { sprite(Z, 36, 12 - k * 2, [170, 170, 190]); sprite(z, 42, 6 - k, [140, 140, 160]); }
    cache.set(key, buf);
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    return buf;
  }

  function draw(cv, o) {
    if (!cv || !cv.getContext) return;
    const key = JSON.stringify(o);
    if (cv._k === key) return;
    if (cv.width !== 48) { cv.width = 48; cv.height = 48; }
    cv.getContext('2d').putImageData(new ImageData(pixels(o), 48, 48), 0, 0);
    cv._k = key;
  }

  // Кадр за станом із бази: stage 1/2/3, state awake/drowsy/asleep.
  function frame(look, info, t, extra) {
    const l = clean(look), x = extra || {};
    const stage = (info && info.stage) || 3, state = (info && info.state) || 'awake';
    const base = { ...l, tick: t % 6, mode: stage === 1 ? 'egg' : stage === 2 ? 'small' : 'adult', eyes: 'open', noPlace: !!x.noPlace };
    if (x.away) return { ...base, mode: 'adult', away: true, tick: 0 };
    const blink = t % 9 === 0;
    if (x.pet) return { ...base, eyes: 'happy', bob: t % 2, pet: true, hearts: true };
    if (state === 'drowsy') return { ...base, eyes: 'half', bob: t % 4 < 2, z: 'small' };
    if (state === 'asleep') return { ...base, eyes: 'closed', bob: t % 6 < 3, z: 'big', dim: true };
    return { ...base, eyes: blink ? 'closed' : 'open', bob: t % 2 };
  }

  root.AuFamiliar = { v: V, draw, pixels, frame, clean, random, SP, EYE, PAT, ACC, PL, COLS, IRIS, SHELL, SPOT, DEFAULT_LOOK, SHOP_ACC, SHOP_PL, SHOP_COLS, SHOP_IRIS, TOYS, BG, GODS, glow, BG_PX, bgPixel, blessLeft };
})(typeof window !== 'undefined' ? window : globalThis);
