// Render every profile card into profile/cards/ and write README.md.
// Env: GITHUB_TOKEN (live data), STATIC=1 (final frame, no animation).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import subsetFont from "subset-font";
import sharp from "sharp";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CARDS = path.join(ROOT, "cards");
const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const CFG = readJSON("config.json"), ICONS = readJSON("icons.json");
const STATIC = process.env.STATIC === "1", CI = !!process.env.GITHUB_ACTIONS;
const USER =
  CFG.username === "USERNAME"
    ? process.env.GITHUB_REPOSITORY_OWNER || CFG.username
    : CFG.username;
const BG = "#0F1012",
  LINE = "#26292E",
  TEXT = "#F3EEE6",
  MUTED = "#A29C94",
  DARK = "#17130F";
const TAN = "#FF8A3D",
  BUT = "#FFD45C",
  SAGE = "#8FD694",
  BLU = "#FF9EB1";
const ACC = [TAN, BUT, SAGE, BLU],
  HEAT = ["#1C1E22", "#2E4429", "#4C7A38", SAGE, BUT, TAN];
const { PI, sin, cos, min, max, sqrt, ceil, floor, log10, hypot } = Math;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const f1 = (n) => n.toFixed(1),
  f2 = (n) => n.toFixed(2);

// ---------------------------------------------------------------- dates
const DAY = 864e5;
const TODAY = new Date(new Date().toISOString().slice(0, 10));
const iso = (d) => d.toISOString().slice(0, 10);
const add = (d, n) => new Date(+d + n * DAY);
const mon = (d) => d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
const md = (d) => `${mon(d)} ${d.getUTCDate()}`;
const day = (d) => (d ? `${md(d)}, ${d.getUTCFullYear()}` : "none yet");
const num = (n) => n.toLocaleString("en-US");
const fmt = (n) => (n >= 10000 ? `${f1(n / 1000)}k` : num(n));

// ---------------------------------------------------------------- fonts
const FILES = {
  r: "bricolage-500",
  b: "bricolage-700",
  x: "bricolage-800",
  m: "fragment-mono",
};
const BUF = {}, FONTS = {};
for (const [k, f] of Object.entries(FILES)) {
  BUF[k] = fs.readFileSync(path.join(ROOT, "fonts", `${f}.woff`));
  FONTS[k] = fontkit.create(BUF[k]);
}
const width = (s, font, size) => {
  const f = FONTS[font];
  return (
    (sum(
      [...String(s)].map(
        (c) => f.glyphForCodePoint(c.codePointAt(0)).advanceWidth,
      ),
    ) *
      size) /
    f.unitsPerEm
  );
};
const fit = (s, font, size, maxw) =>
  min(size, (size * maxw) / max(width(s, font, size), 1));
function wrap(s, font, size, maxw, lines = 2) {
  let out = [""];
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1],
      trial = `${last} ${word}`.trim();
    if (width(trial, font, size) <= maxw || !last) out[out.length - 1] = trial;
    else out.push(word);
  }
  if (out.length > lines) {
    out = out.slice(0, lines);
    let l = out[lines - 1];
    while (width(`${l}…`, font, size) > maxw) l = l.slice(0, -1);
    out[lines - 1] = `${l}…`;
  }
  return out;
}
async function face(k, chars) {
  const data = (
    await subsetFont(BUF[k], [...chars].sort().join(""), {
      targetFormat: "woff",
    })
  ).toString("base64");
  return `@font-face{font-family:f${k};src:url(data:font/woff;base64,${data}) format('woff')}.f${k}{font-family:f${k},${k === "m" ? "monospace" : "sans-serif"}}`;
}

// ---------------------------------------------------------------- card
const E = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#x27;",
      })[c],
  );

const PENDING = [];
class Card {
  constructor(w, h, title, bg = BG, border = LINE) {
    Object.assign(this, {
      w,
      h,
      title,
      chars: {},
      css: [],
      defs: [],
      body: [],
    });
    if (bg)
      this.add(`<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="18" fill="${bg}" stroke="${border}"/>`,);
  }
  add(...s) {
    this.body.push(...s);
  }
  text(
    x,
    y,
    s,
    size = 18,
    font = "r",
    fill = TEXT,
    anchor = "start",
    extra = "",
  ) {
    s = String(s);
    const set = (this.chars[font] ??= new Set());
    for (const c of s) set.add(c);
    return `<text x="${f1(x)}" y="${f1(y)}" class="f${font}" font-size="${f1(size)}" fill="${fill}" text-anchor="${anchor}" ${extra}>${E(s)}</text>`;
  }
  t(...a) {
    this.add(this.text(...a));
  }
  anim(cls, frames, timing, extra = "") {
    if (STATIC) return;
    const body = frames.map(([p, v]) => `${f2(p)}%{${v}}`).join("");
    this.css.push(
      `@keyframes ${cls}{${body}}.${cls}{animation:${cls} ${timing};${extra}}`,
    );
  }
  // SMIL cannot be switched off by CSS, so ship a still twin for reduced motion.
  moving(live, still) {
    this.add(
      STATIC ? still : `<g class="mo">${live}</g><g class="st">${still}</g>`,
    );
  }
  save(name, sample = false) {
    if (sample) {
      const label = "sample data",
        w = width(label, "m", 12) + 16;
      this.add(
        `<rect x="${this.w - w - 14}" y="10" width="${w}" height="20" rx="10" fill="${DARK}" stroke="${TAN}"/>`,
      );
      this.t(this.w - 22, 24, label, 12, "m", TAN, "end");
    }
    PENDING.push(
      (async () => {
        let css = (
          await Promise.all(
            Object.keys(this.chars)
              .sort()
              .map((k) => face(k, this.chars[k])),
          )
        ).join("");
        css +=
          "text{font-kerning:none;font-variant-ligatures:none;white-space:pre}" +
          this.css.join("");
        css +=
          ".st{display:none}@media (prefers-reduced-motion:reduce){*{animation:none!important}.mo{display:none}.st{display:inline}}";
        fs.writeFileSync(
          path.join(CARDS, `${name}.svg`),
          `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${E(this.title)}">` +
            `<title>${E(this.title)}</title><style>${css}</style><defs>${this.defs.join("")}</defs>${this.body.join("")}</svg>`,
        );
      })(),
    );
  }
}
const grad = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
function icon(name, cx, cy, size, fill) {
  if (!ICONS[name])
    return `<circle cx="${cx}" cy="${cy}" r="${size / 3}" fill="${fill}"/>`;
  return `<path transform="translate(${f1(cx - size / 2)} ${f1(cy - size / 2)}) scale(${(size / 24).toFixed(3)})" fill="${fill}" d="${ICONS[name].path}"/>`;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) =>
  "#" +
  c
    .map((v) =>
      max(0, min(255, floor(v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();
const mix = (a, b, t) => {
  const y = rgb(b);
  return hex(rgb(a).map((x, i) => x + (y[i] - x) * t));
};
const lum = (h) => {
  const [r, g, b] = rgb(h);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};
function brand(n, onDark = false) {
  const c = "#" + (ICONS[n]?.hex ?? "555555");
  if (onDark) return lum(c) < 0.3 ? TEXT : c;
  return lum(c) > 0.6 ? mix(c, "#000000", 0.45) : c;
}
const jpeg = async (img, size) =>
  `data:image/jpeg;base64,${(await sharp(img).resize(size, size).jpeg({ quality: 85 }).toBuffer()).toString("base64")}`;
// small seeded random generator (mulberry32), so output is stable between runs
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- data
async function http(url, opts = {}) {
  const r = await fetch(url, {
    ...opts,
    headers: { "User-Agent": "profile-cards", ...opts.headers },
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
}
async function gql(query, variables) {
  const r = await (
    await http("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}` },
      body: JSON.stringify({ query, variables }),
    })
  ).json();
  if (r.errors) throw new Error(r.errors[0].message);
  return r.data;
}
async function liveData() {
  const base = `query($u:String!,$c:String){user(login:$u){createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
    repositoriesContributedTo(contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){totalCount}
    repositories(first:100,after:$c,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount pageInfo{hasNextPage endCursor}
    nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`;
  let cursor = null,
    stars = 0,
    u;
  const langs = {},
    colors = {};
  do {
    u = (await gql(base, { u: USER, c: cursor })).user;
    for (const n of u.repositories.nodes) {
      stars += n.stargazerCount;
      for (const e of n.languages.edges) {
        langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
        colors[e.node.name] = e.node.color || MUTED;
      }
    }
    cursor = u.repositories.pageInfo.hasNextPage
      ? u.repositories.pageInfo.endCursor
      : null;
  } while (cursor);
  const days = {},
    created = new Date(u.createdAt.slice(0, 10));
  let commits = 0;
  const q = `query($u:String!,$f:DateTime!,$t:DateTime!){user(login:$u){contributionsCollection(from:$f,to:$t){totalCommitContributions
    contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  for (let y = created.getUTCFullYear(); y <= TODAY.getUTCFullYear(); y++) {
    const end = y === TODAY.getUTCFullYear() ? iso(TODAY) : `${y}-12-31`;
    const c = (
      await gql(q, {
        u: USER,
        f: `${y}-01-01T00:00:00Z`,
        t: `${end}T23:59:59Z`,
      })
    ).user.contributionsCollection;
    commits += c.totalCommitContributions;
    for (const w of c.contributionCalendar.weeks)
      for (const d of w.contributionDays) days[d.date] = d.contributionCount;
  }
  return {
    days,
    commits,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    stars,
    followers: u.followers.totalCount,
    repos: u.repositories.totalCount,
    contributed: u.repositoriesContributedTo.totalCount,
    created,
    langs,
    colors,
    sample: false,
  };
}
function sampleData() {
  const r = rng(7),
    days = {};
  for (let i = 0; i < 800; i++)
    days[iso(add(TODAY, -i))] =
      r() < (i < 20 ? 0.12 : 0.34) ? 0 : floor(-Math.log(1 - r()) / 0.22) + 1;
  return {
    days,
    commits: 1240,
    prs: 86,
    issues: 41,
    stars: 64,
    followers: 38,
    repos: 27,
    contributed: 12,
    created: add(TODAY, -800),
    sample: true,
    langs: {
      Python: 420,
      TypeScript: 290,
      JavaScript: 170,
      "C++": 90,
      CSS: 45,
      HTML: 30,
    },
    colors: {
      Python: "#3572A5",
      TypeScript: "#3178C6",
      JavaScript: "#F1E05A",
      "C++": "#F34B7D",
      CSS: "#663399",
      HTML: "#E34C26",
    },
  };
}
async function getData() {
  if (process.env.GITHUB_TOKEN && USER !== "USERNAME") {
    try {
      return await liveData();
    } catch (e) {
      console.error("GraphQL failed:", e.message);
      // never overwrite good cards on the profile with invented numbers
      if (CI && fs.existsSync(path.join(CARDS, "header.svg"))) process.exit(1);
    }
  }
  return sampleData();
}
async function getAvatar() {
  if (USER !== "USERNAME") {
    try {
      const buf = Buffer.from(
        await (
          await http(`https://avatars.githubusercontent.com/${USER}?s=460`)
        ).arrayBuffer(),
      );
      return [
        await sharp(buf).flatten({ background: BG }).png().toBuffer(),
        false,
      ];
    } catch (e) {
      console.error("avatar failed:", e.message);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="460"><rect width="460" height="460" fill="#3A2A22"/>
    <ellipse cx="230" cy="525" rx="310" ry="275" fill="${TAN}"/><circle cx="230" cy="180" r="95" fill="${BUT}"/>
    <circle cx="190" cy="170" r="10" fill="${DARK}"/><circle cx="270" cy="170" r="10" fill="${DARK}"/>
    <path d="M194 210Q230 245 266 210" stroke="${DARK}" stroke-width="8" fill="none"/></svg>`;
  return [await sharp(Buffer.from(svg)).png().toBuffer(), true];
}
async function getAchievements() {
  if (USER !== "USERNAME") {
    try {
      const page = await (
        await http(`https://github.com/${USER}?tab=achievements`)
      ).text();
      const parts = page.split(/alt="Achievement: ([^"]+)"/),
        found = new Map();
      for (let i = 1; i < parts.length; i += 2) {
        const m = parts[i + 1]
          .slice(0, 900)
          .match(/achievement-tier-label[^>]*>\s*x(\d+)/);
        const name = parts[i].replace(/&#39;/g, "'").replace(/&amp;/g, "&");
        found.set(name, max(found.get(name) || 1, m ? +m[1] : 1));
      }
      return [[...found], false];
    } catch (e) {
      console.error("achievements failed:", e.message);
      if (CI && fs.existsSync(path.join(CARDS, "achievements.svg")))
        return [null, false];
    }
  }
  return [
    [
      ["Pull Shark", 3],
      ["Quickdraw", 1],
      ["YOLO", 1],
      ["Pair Extraordinaire", 2],
      ["Starstruck", 1],
    ],
    true,
  ];
}
function streaks(days) {
  let best = 0,
    run = 0,
    start = null,
    br = [null, null];
  for (const k of Object.keys(days).sort()) {
    const d = new Date(k);
    if (d > TODAY) break;
    if (days[k]) {
      run++;
      if (run === 1) start = d;
      if (run > best) {
        best = run;
        br = [start, d];
      }
    } else run = 0;
  }
  let d = days[iso(TODAY)] ? TODAY : add(TODAY, -1),
    cur = 0;
  const end = d;
  while (days[iso(d)]) {
    cur++;
    d = add(d, -1);
  }
  return [cur, cur ? [add(d, 1), end] : [null, null], best, br];
}
function weeks53(days) {
  const start = add(TODAY, -(TODAY.getUTCDay() + 52 * 7));
  return range(53).map((w) =>
    range(7)
      .map((i) => add(start, w * 7 + i))
      .filter((d) => d <= TODAY)
      .map((d) => [d, days[iso(d)] || 0]),
  );
}
const level = (n, mx) =>
  n ? min(5, 1 + floor(4.999 * sqrt(n / max(mx, 1)))) : 0;

// ---------------------------------------------------------------- 1 header
async function header(D, avatar, avSample) {
  const c = new Card(1280, 540, `${CFG.name} GitHub profile`),
    cx = 280,
    cy = 270,
    R = 120;
  const tot = weeks53(D.days)
      .slice(-52)
      .map((w) => sum(w.map((d) => d[1]))),
    mx = max(...tot, 1);
  tot.forEach((v, i) => {
    const ln = 6 + 36 * sqrt(v / mx);
    c.add(
      `<g transform="rotate(${f2((i * 360) / 52)} ${cx} ${cy})"><rect x="${cx - 3}" y="${f1(cy - 142 - ln)}" width="6" height="${f1(ln)}" rx="3" fill="${v ? HEAT[level(v, mx)] : LINE}"/></g>`,
    );
  });
  c.defs.push(
    grad(
      "ring",
      [
        [0, TAN, 1],
        [0.5, BUT, 1],
        [1, SAGE, 1],
      ],
      1,
      1,
    ),
  );
  c.defs.push(
    `<clipPath id="face"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`,
  );
  c.anim(
    "spin",
    [
      [0, "transform:rotate(0deg)"],
      [100, "transform:rotate(360deg)"],
    ],
    "9s linear infinite",
    `transform-origin:${cx}px ${cy}px`,
  );
  c.add(
    `<circle class="spin" cx="${cx}" cy="${cy}" r="129" fill="none" stroke="url(#ring)" stroke-width="7"/>`,
  );
  const rnd = rng(3),
    between = (a, b) => a + floor(rnd() * (b - a + 1)),
    side = (2 * R) / 24;
  const px = await sharp(avatar)
    .resize(24, 24)
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  const away =
      "transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0",
    home = "transform:none;opacity:1";
  c.anim(
    "tile",
    [
      [0, away],
      [18, home],
      [86, home],
      [100, away],
    ],
    "14s cubic-bezier(.3,.7,.2,1) infinite",
    "transform-box:fill-box;transform-origin:center",
  );
  const tiles = [];
  for (let j = 0; j < 24; j++)
    for (let i = 0; i < 24; i++) {
      const x = cx - R + i * side,
        y = cy - R + j * side;
      if (hypot(x + side / 2 - cx, y + side / 2 - cy) > R) continue;
      const o = (j * 24 + i) * 3;
      tiles.push(
        `<rect class="tile" style="--dx:${between(-90, 90)}px;--dy:${between(-90, 90)}px;--r:${between(-180, 180)}deg" x="${f1(x)}" y="${f1(y)}" width="${f1(side + 0.4)}" height="${f1(side + 0.4)}" fill="${hex([px[o], px[o + 1], px[o + 2]])}"/>`,
      );
    }
  c.anim(
    "photo",
    [
      [0, "opacity:0"],
      [20, "opacity:0"],
      [28, "opacity:1"],
      [78, "opacity:1"],
      [86, "opacity:0"],
      [100, "opacity:0"],
    ],
    "14s linear infinite",
  );
  c.add(
    tiles.join(""),
    `<image class="photo" x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" clip-path="url(#face)" href="${await jpeg(avatar, 320)}"/>`,
  );
  if (!STATIC) {
    c.defs.push(
      grad("scan", [
        [0, "#FFFFFF", 0],
        [0.5, "#FFFFFF", 0.6],
        [1, "#FFFFFF", 0],
      ]),
    );
    const a = "transform:translateY(0)",
      b = `transform:translateY(${2 * R + 50}px)`;
    c.anim(
      "sweep",
      [
        [0, a],
        [34, a],
        [50, b],
        [100, b],
      ],
      "14s linear infinite",
    );
    c.add(
      `<g clip-path="url(#face)"><rect class="sweep" x="${cx - R}" y="${cy - R - 50}" width="${2 * R}" height="46" fill="url(#scan)"/></g>`,
    );
  }
  c.add(
    `<circle cx="${cx}" cy="${cy}" r="220" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-dasharray="4 8"/>`,
  );
  c.anim(
    "orb",
    [
      [0, "transform:rotate(0deg)"],
      [100, "transform:rotate(360deg)"],
    ],
    "48s linear infinite",
    `transform-origin:${cx}px ${cy}px`,
  );
  c.anim(
    "cnt",
    [
      [0, "transform:rotate(0deg)"],
      [100, "transform:rotate(-360deg)"],
    ],
    "48s linear infinite",
    "transform-box:fill-box;transform-origin:center",
  );
  const orb = CFG.orbit
    .slice(0, 8)
    .map((n, i) => {
      const a = (i * PI) / 4 - PI / 2,
        x = +f1(cx + 220 * cos(a)),
        y = +f1(cy + 220 * sin(a));
      return `<g class="cnt"><circle cx="${x}" cy="${y}" r="22" fill="#17191C" stroke="${LINE}"/>${icon(n, x, y, 24, brand(n, true))}</g>`;
    })
    .join("");
  c.add(`<g class="orb">${orb}</g>`);
  c.add(
    `<rect x="345" y="367" width="${width(CFG.status, "m", 14) + 38}" height="30" rx="15" fill="${DARK}" stroke="${SAGE}"/><circle cx="361" cy="382" r="5" fill="${SAGE}"/>`,
  );
  c.t(373, 387, CFG.status, 14, "m");
  const X = 560;
  c.t(X, 108, "~/github $ whoami", 20, "m", SAGE);
  c.t(X, 188, CFG.name, fit(CFG.name, "x", 70, 660), "x");
  typewriter(c, CFG.roles.slice(0, 4), X, 238, 26, TEXT, 660, "role");
  const rows = [
    [
      "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z",
      CFG.location,
      BLU,
    ],
    [
      "M12 3 1 8l11 5 9-4v7h2V8zM5 12v5c2 3 12 3 14 0v-5l-7 3z",
      CFG.college,
      BUT,
    ],
    [
      "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
      CFG.learning,
      SAGE,
    ],
  ];
  rows.forEach(([p, s, col], i) => {
    const y = 296 + i * 38;
    c.add(
      `<path transform="translate(${X} ${y - 17})" d="${p}" fill="${col}" fill-rule="evenodd"/>`,
    );
    c.t(X + 36, y, s, fit(s, "r", 20, 620), "r", MUTED);
  });
  const year = sum(
    weeks53(D.days)
      .flat()
      .map((d) => d[1]),
  );
  [
    [D.followers, "followers", TAN],
    [D.stars, "stars", BUT],
    [D.repos, "repos", SAGE],
    [year, "contributions this year", BLU],
  ].forEach(([v, l, col], i) => {
    c.t(X + i * 132, 452, fmt(v), 38, "x", col);
    c.t(X + i * 132, 478, l, 15, "r", MUTED);
  });
  c.save("header", D.sample || avSample);
}
function typewriter(c, texts, x, y, size, color, maxw, key) {
  size = min(...texts.map((t) => fit(t, "m", size, maxw - 20)));
  const slot = 4,
    T = slot * texts.length,
    frames = [];
  texts.forEach((t, i) => {
    for (let k = 0; k <= t.length; k++)
      frames.push([i * slot + k * min(0.07, 2.2 / t.length), i, k]);
    for (let k = t.length - 1; k >= 0; k--)
      frames.push([i * slot + 3.2 + ((t.length - k) * 0.7) / t.length, i, k]);
  });
  const keyTimes = frames.map((f) => (f[0] / T).toFixed(5)).join(";");
  const anim = (attr, vals) =>
    `<animate attributeName="${attr}" dur="${T}s" repeatCount="indefinite" calcMode="discrete" values="${vals.join(";")}" keyTimes="${keyTimes}"/>`;
  const w = (i, k) => width(texts[i].slice(0, k), "m", size);
  let live = "";
  texts.forEach((t, i) => {
    c.defs.push(
      `<clipPath id="${key}${i}"><rect x="${x}" y="${y - size}" height="${size * 1.4}" width="0">${
        STATIC
          ? ""
          : anim(
              "width",
              frames.map(([, j, k]) => (j === i ? f1(w(i, k)) : "0")),
            )
      }</rect></clipPath>`,
    );
    live += c.text(
      x,
      y,
      t,
      size,
      "m",
      color,
      "start",
      `clip-path="url(#${key}${i})"`,
    );
  });
  const cursor = (cx) =>
    `<rect x="${f1(cx)}" y="${f1(y - size * 0.82)}" width="${f1(size * 0.55)}" height="${f1(size)}" fill="${TAN}">`;
  live +=
    cursor(x) +
    (STATIC
      ? ""
      : anim(
          "x",
          frames.map(([, i, k]) => f1(x + w(i, k) + 2)),
        )) +
    "</rect>";
  c.moving(
    live,
    c.text(x, y, texts[0], size, "m", color) +
      cursor(x + width(texts[0], "m", size) + 2) +
      "</rect>",
  );
}

// ---------------------------------------------------------------- 2 chat
async function chat(avatar) {
  const boxes = [];
  let y = 112;
  for (const [who, s] of CFG.chat.flatMap((pair) =>
    pair.map((s, j) => [j, s]),
  )) {
    const lines = wrap(s, "r", 20, 760, 3),
      h = 26 * lines.length + 24;
    boxes.push([
      who,
      lines,
      y,
      max(...lines.map((l) => width(l, "r", 20))) + 40,
      h,
    ]);
    y += h + 12;
  }
  const c = new Card(1280, y + 14, "About me, as a chat");
  c.defs.push(
    '<clipPath id="mini"><circle cx="66" cy="49" r="28"/></clipPath>',
  );
  c.add(
    `<image x="38" y="21" width="56" height="56" clip-path="url(#mini)" href="${await jpeg(avatar, 112)}"/><circle cx="87" cy="70" r="8" fill="${SAGE}" stroke="${BG}" stroke-width="3"/><path d="M1 93H1279" stroke="${LINE}"/>`,
  );
  c.t(110, 46, CFG.name, 24, "b");
  c.t(110, 72, "online · usually replies in a commit", 16, "r", MUTED);
  const T = 22,
    pct = (s) => (s / T) * 100;
  boxes.forEach(([who, lines, y, w, h], i) => {
    const s = 0.4 + i * 2.2,
      x = who ? 1242 - w : 38,
      fill = who ? TAN : "#22252A",
      ink = who ? DARK : TEXT;
    const hide = "opacity:0;transform:translateY(12px)",
      show = "opacity:1;transform:none";
    c.anim(
      `b${i}`,
      [
        [0, hide],
        [pct(s + 0.9), hide],
        [pct(s + 1.2), show],
        [pct(21.2), show],
        [pct(21.8), "opacity:0"],
        [100, "opacity:0"],
      ],
      `${T}s ease-out infinite`,
    );
    c.add(
      `<g class="b${i}"><rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="${h}" rx="22" fill="${fill}"/>` +
        lines
          .map((l, k) => c.text(x + 20, y + 32 + 26 * k, l, 20, "r", ink))
          .join("") +
        "</g>",
    );
    if (STATIC) return;
    const tx = who ? 1242 - 78 : 38;
    c.anim(
      `y${i}`,
      [
        [0, "opacity:0"],
        [pct(s), "opacity:0"],
        [pct(s + 0.05), "opacity:1"],
        [pct(s + 0.85), "opacity:1"],
        [pct(s + 0.9), "opacity:0"],
        [100, "opacity:0"],
      ],
      `${T}s linear infinite`,
    );
    const dots = range(3)
      .map(
        (k) =>
          `<circle class="dot" style="animation-delay:${k * 0.15}s" cx="${tx + 22 + k * 17}" cy="${y + 25}" r="5" fill="${ink}"/>`,
      )
      .join("");
    c.add(
      `<g class="y${i}" opacity="0"><rect x="${tx}" y="${y}" width="78" height="50" rx="22" fill="${fill}"/>${dots}</g>`,
    );
  });
  c.anim(
    "dot",
    [
      [0, "transform:none"],
      [30, "transform:translateY(-6px)"],
      [60, "transform:none"],
      [100, "transform:none"],
    ],
    ".9s ease-in-out infinite",
  );
  c.save("about");
}

// ---------------------------------------------------------------- 3 stack
function stack() {
  const c = new Card(1280, 750, "Tech stack on three rotating rings");
  c.defs.push(
    '<radialGradient id="ball" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#E9E1D3"/><stop offset="1" stop-color="#B7AD9E"/></radialGradient>' +
      '<radialGradient id="rim"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3A2A18" stop-opacity=".45"/></radialGradient>',
  );
  Object.entries(CFG.rings)
    .slice(0, 3)
    .forEach(([title, tools], r) => {
      const cy = 145 + r * 240,
        rx = 500,
        ry = 66,
        cx = 640,
        N = 60;
      c.t(cx, cy - ry - 46, title, 18, "m", ACC[r], "middle");
      const arc = (s) =>
        `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 ${s} ${cx + rx} ${cy}" fill="none" stroke="${ACC[r]}" stroke-opacity="${s ? 0.25 : 0.55}" stroke-width="2"/>`;
      const still = [[], []],
        live = ["", ""];
      tools.forEach((n, i) => {
        const id = `t${r}_${i}`;
        c.defs.push(
          `<g id="${id}"><ellipse cy="38" rx="24" ry="6" fill="#000" opacity=".5"/><circle r="32" fill="url(#ball)"/><circle r="32" fill="url(#rim)"/>${icon(n, 0, 0, 34, brand(n))}<ellipse cx="-11" cy="-19" rx="10" ry="5" fill="#fff" opacity=".75" transform="rotate(-28 -11 -19)"/></g>`,
        );
        const base = (2 * PI * i) / tools.length;
        const state = (a) => {
          const z = sin(a);
          return [
            cx + rx * cos(a),
            cy + ry * z,
            0.9 + 0.28 * z,
            0.72 + 0.28 * z,
          ];
        };
        const [x, y, s, o] = state(base);
        still[sin(base) >= 0 ? 1 : 0].push([
          y,
          `<use href="#${id}" opacity="${f2(o)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"/>`,
        ]);
        if (STATIC) return;
        const pts = range(N + 1).map(
          (k) => base + ((r % 2 ? -1 : 1) * 2 * PI * k) / N,
        );
        const common = `dur="${26 + r * 4}s" repeatCount="indefinite"`;
        const tr = pts
          .map((a) => state(a).slice(0, 2).map(f1).join(" "))
          .join(";");
        const sc = pts.map((a) => f2(state(a)[2])).join(";");
        for (const layer of [0, 1]) {
          const op = pts
            .map((a) => f2(sin(a) >= -1e-9 === !!layer ? state(a)[3] : 0))
            .join(";");
          live[layer] +=
            `<g><animateTransform attributeName="transform" type="translate" values="${tr}" ${common}/><g><animateTransform attributeName="transform" type="scale" values="${sc}" ${common}/>` +
            `<animate attributeName="opacity" values="${op}" ${common}/><use href="#${id}"/></g></g>`;
        }
      });
      const join = (l) =>
        l
          .sort((a, b) => a[0] - b[0])
          .map((p) => p[1])
          .join("");
      const label = c.text(
        cx,
        cy + 6,
        `${tools.length} tools`,
        18,
        "m",
        MUTED,
        "middle",
      );
      c.add(arc(1));
      c.moving(live[0], join(still[0]));
      c.add(label, arc(0));
      c.moving(live[1], join(still[1]));
    });
  c.save("stack");
}

// ---------------------------------------------------------------- 4 stats + languages
function stats(D) {
  const c = new Card(630, 420, "GitHub stats");
  c.t(30, 48, "GitHub stats", 26, "x");
  const items = [
    ["commits", D.commits],
    ["PRs", D.prs],
    ["issues", D.issues],
    ["stars", D.stars],
    ["contrib.", D.contributed],
  ];
  const mx = log10(max(...items.map((i) => i[1])) + 10);
  c.anim(
    "grow",
    [
      [0, "transform:scaleY(.02)"],
      [100, "transform:none"],
    ],
    "1.4s cubic-bezier(.2,.9,.3,1.2) both",
    "transform-box:fill-box;transform-origin:bottom",
  );
  c.anim(
    "pop",
    [
      [0, "opacity:0;transform:translateY(12px)"],
      [100, "opacity:1;transform:none"],
    ],
    ".5s 1.2s ease-out both",
  );
  items.forEach(([l, v], i) => {
    const x = 36 + i * 70,
      base = 340,
      h = 14 + (210 * log10(v + 1)) / mx,
      col = ACC[i % 4];
    c.add(
      `<ellipse cx="${x + 27}" cy="${base + 4}" rx="36" ry="8" fill="#000" opacity=".5"/><g class="grow" style="animation-delay:${i * 0.12}s">` +
        `<path d="M${x} ${f1(base - h)}h38v${f1(h)}h-38z" fill="${col}"/><path d="M${x + 38} ${f1(base - h)}l14 -10v${f1(h)}l-14 10z" fill="${mix(col, "#000000", 0.4)}"/>` +
        `<path d="M${x} ${f1(base - h)}l14 -10h38l-14 10z" fill="${mix(col, "#FFFFFF", 0.4)}"/></g>`,
    );
    c.add(
      `<g class="pop">${c.text(x + 26, base - h - 20, fmt(v), 20, "x", TEXT, "middle")}</g>`,
    );
    c.t(x + 22, 372, l, 15, "r", MUTED, "middle");
  });
  const pts =
    D.commits + 3 * D.prs + 2 * D.issues + 4 * D.stars + 2 * D.followers;
  const rank =
    [
      ["S", 4000],
      ["A+", 2000],
      ["A", 1000],
      ["A-", 500],
      ["B+", 200],
    ].find(([, m]) => pts >= m)?.[0] ?? "B";
  const cx = 515,
    cy = 205;
  c.anim(
    "flip",
    [
      [0, "transform:none"],
      [75, "transform:none"],
      [87.5, "transform:scaleX(.04)"],
      [100, "transform:none"],
    ],
    "6s ease-in-out infinite",
    `transform-origin:${cx}px ${cy}px`,
  );
  c.defs.push(
    grad(
      "gold",
      [
        [0, "#FFF1B8", 1],
        [0.45, BUT, 1],
        [1, "#A8741A", 1],
      ],
      1,
      1,
    ),
  );
  c.add(
    '<g class="flip">' +
      [8, 6, 4, 2]
        .map(
          (k) =>
            `<circle cx="${cx + k}" cy="${cy + k}" r="76" fill="#8A5F14"/>`,
        )
        .join("") +
      `<circle cx="${cx}" cy="${cy}" r="76" fill="url(#gold)"/><circle cx="${cx}" cy="${cy}" r="60" fill="none" stroke="#8A5F14" stroke-width="3" stroke-dasharray="3 5"/>` +
      c.text(cx, cy + 23, rank, 64, "x", "#5A3D08", "middle") +
      "</g>",
  );
  c.t(cx, 320, "rank", 16, "r", MUTED, "middle");
  c.save("stats", D.sample);
}
function languages(D) {
  const c = new Card(630, 420, "Most used languages");
  c.t(30, 48, "Most used languages", 26, "x");
  const top = Object.entries(D.langs).sort((a, b) => b[1] - a[1]);
  if (!top.length) {
    c.t(315, 220, "No code in public repos yet", 20, "r", MUTED, "middle");
    return c.save("languages", D.sample);
  }
  const items = top.slice(0, 5).map(([n, v]) => [n, v, D.colors[n]]);
  if (top.length > 5)
    items.push(["Other", sum(top.slice(5).map((i) => i[1])), "#6B665F"]);
  const total = sum(items.map((i) => i[1])),
    cx = 200,
    cy = 220,
    rx = 150,
    ry = 92,
    ix = 68,
    iy = 42,
    dp = 32;
  const P = (a, r1, r2, dy = 0) =>
    `${f1(cx + r1 * cos(a))} ${f1(cy + r2 * sin(a) + dy)}`;
  const groups = items.map(() => ["", "", ""]);
  let a = -PI / 2;
  items.forEach(([, v, col], k) => {
    const sw = (v / total) * 2 * PI,
      m = max(1, ceil(sw / 0.35));
    for (let part = 0; part < m; part++) {
      const a0 = a + (sw * part) / m,
        a1 = a + (sw * (part + 1)) / m + 0.004;
      const wall = (r1, r2, f) =>
        `<path d="M${P(a0, r1, r2)}A${r1} ${r2} 0 0 1 ${P(a1, r1, r2)}L${P(a1, r1, r2, dp)}A${r1} ${r2} 0 0 0 ${P(a0, r1, r2, dp)}Z" fill="${f}"/>`;
      if (sin((a0 + a1) / 2) < 0)
        groups[k][0] += wall(ix, iy, mix(col, "#000000", 0.55));
      else groups[k][1] += wall(rx, ry, mix(col, "#000000", 0.38));
      groups[k][2] +=
        `<path d="M${P(a0, rx, ry)}A${rx} ${ry} 0 0 1 ${P(a1, rx, ry)}L${P(a1, ix, iy)}A${ix} ${iy} 0 0 0 ${P(a0, ix, iy)}Z" fill="${col}"/>`;
    }
    a += sw;
  });
  c.anim(
    "drop",
    [
      [0, "opacity:0;transform:translateY(-90px)"],
      [100, "opacity:1;transform:none"],
    ],
    ".8s cubic-bezier(.2,.9,.3,1.25) both",
  );
  c.anim(
    "lift",
    [
      [0, "transform:none"],
      [40, "transform:translateY(-16px)"],
      [70, "transform:none"],
      [100, "transform:none"],
    ],
    "3.5s 2s ease-in-out infinite",
  );
  for (let layer = 0; layer < 3; layer++)
    groups.forEach((g, k) =>
      c.add(
        `<g class="${k === 0 ? "lift" : ""}"><g class="drop" style="animation-delay:${f2(k * 0.18)}s">${g[layer]}</g></g>`,
      ),
    );
  items.forEach(([n, v, col], k) => {
    const y = 130 + k * 40;
    c.add(
      `<rect x="390" y="${y - 13}" width="14" height="14" rx="4" fill="${col}"/>`,
    );
    c.t(414, y, n, fit(n, "r", 18, 120), "r");
    c.t(600, y, `${f1((v / total) * 100)}%`, 15, "m", MUTED, "end");
  });
  c.save("languages", D.sample);
}

// ---------------------------------------------------------------- 5 streak
function streak(D) {
  const c = new Card(1280, 250, "Contribution streak");
  const [cur, cr, best, br] = streaks(D.days),
    total = sum(Object.values(D.days));
  const span = (r) =>
    r[0] ? `${day(r[0])} to ${day(r[1])}` : "Make a commit to start one";
  for (const [x, v, l, sub, col] of [
    [213, total, "total contributions", `${day(D.created)} to today`, SAGE],
    [1067, best, "longest streak", span(br), BUT],
  ]) {
    c.t(x, 122, fmt(v), 60, "x", col, "middle");
    c.t(x, 162, l, 20, "b", TEXT, "middle");
    c.t(x, 196, sub, 15, "r", MUTED, "middle");
  }
  c.add(`<path d="M427 50V200M853 50V200" stroke="${LINE}"/>`);
  const C = 2 * PI * 62,
    off = (C * (1 - min(1, cur / max(best, 1)))).toFixed(0),
    full = C.toFixed(0);
  c.anim(
    "fill",
    [
      [0, `stroke-dashoffset:${full}`],
      [100, `stroke-dashoffset:${off}`],
    ],
    "1.8s ease-out both",
  );
  c.add(
    `<circle cx="640" cy="105" r="62" fill="none" stroke="${LINE}" stroke-width="9"/><circle class="fill" cx="640" cy="105" r="62" fill="none" stroke="${TAN}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${full}" stroke-dashoffset="${off}" transform="rotate(-90 640 105)"/>`,
  );
  c.anim(
    "flame",
    [
      [0, "transform:scale(1,1)"],
      [33, "transform:scale(.92,1.12)"],
      [66, "transform:scale(1.06,.94)"],
      [100, "transform:scale(1,1)"],
    ],
    ".9s ease-in-out infinite",
    "transform-box:fill-box;transform-origin:bottom",
  );
  c.add(
    `<circle cx="640" cy="43" r="17" fill="${BG}"/><g class="flame"><path d="M640 20c4 11 16 17 14 31a14 14 0 0 1-28 0c0-8 4-12 7-15 1 4 3 6 5 6-2-8-1-15 2-22z" fill="${TAN}"/><path d="M640 44c5 5 7 8 6 13a6 6 0 0 1-12 0c0-4 3-7 6-13z" fill="${BUT}"/></g>`,
  );
  c.t(640, 122, fmt(cur), 46, "x", TEXT, "middle");
  c.t(640, 200, "current streak", 20, "b", TAN, "middle");
  c.t(640, 228, span(cr), 15, "r", MUTED, "middle");
  c.save("streak", D.sample);
}

// ---------------------------------------------------------------- 6 tetris
function tetris(D) {
  const c = new Card(1280, 350, "Contribution Tetris: the last 53 weeks");
  c.t(30, 46, "Contribution Tetris", 26, "x");
  const wk = weeks53(D.days),
    flat = wk.flat(),
    mx = max(...flat.map((d) => d[1]));
  const X = 70,
    Y = 136,
    P = 22,
    S = 18,
    T = 16,
    pc = (s) => (s / T) * 100,
    start = (i) => 0.4 + i * 0.15;
  let cells = "",
    mask = "",
    last = null;
  wk.forEach((w, i) => {
    const t = start(i),
      up = "opacity:0;transform:translateY(-44px)",
      gone = "opacity:0;transform:scale(0)",
      on = "opacity:1;transform:none";
    c.anim(
      `c${i}`,
      [
        [0, up],
        [pc(t), up],
        [pc(t + 0.05), "opacity:1;transform:translateY(-38px)"],
        [pc(t + 0.4), on],
        [pc(t + 0.5), "transform:translateY(-6px)"],
        [pc(t + 0.6), "transform:none"],
        [pc(13), on],
        [pc(13.4), "opacity:1;transform:scale(1.4)"],
        [pc(14), gone],
        [100, gone],
      ],
      `${T}s ease-in infinite both`,
      "transform-box:fill-box;transform-origin:center",
    );
    const x = X + i * P;
    for (const [d, n] of w) {
      const row = d.getUTCDay(),
        y = Y + row * P;
      c.add(
        `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="4" fill="#15171A"/>`,
      );
      cells += `<rect class="c${i}" style="animation-delay:${((6 - row) * 0.035).toFixed(3)}s" x="${x}" y="${y}" width="${S}" height="${S}" rx="4" fill="${HEAT[level(n, mx)]}"/>`;
      mask += `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="4" fill="#fff"/>`;
    }
    const m = w[0][0].getUTCMonth();
    if (m !== last && i < 51 && !(i === 0 && wk[1][0][0].getUTCMonth() !== m))
      c.t(x, 124, mon(w[0][0]), 13, "m", MUTED);
    last = m;
  });
  c.add(cells);
  for (const [row, l] of [
    [1, "Mon"],
    [3, "Wed"],
    [5, "Fri"],
  ])
    c.t(30, Y + row * P + 14, l, 13, "m", MUTED);
  if (!STATIC) {
    c.defs.push(
      `<mask id="sq">${mask}</mask>` +
        grad(
          "shine",
          [
            [0, "#fff", 0],
            [0.5, "#fff", 0.45],
            [1, "#fff", 0],
          ],
          1,
          0,
        ),
    );
    const a = "transform:translateX(0)",
      b = "transform:translateX(1340px)";
    c.anim(
      "light",
      [
        [0, a],
        [pc(9.5), a],
        [pc(12.5), b],
        [100, b],
      ],
      `${T}s linear infinite`,
    );
    c.add(
      `<g mask="url(#sq)"><rect class="light" x="-120" y="${Y}" width="120" height="${7 * P}" fill="url(#shine)"/></g>`,
    );
  }
  // crane
  c.add(
    '<path d="M60 68H1224" stroke="#4A4E55" stroke-width="6" stroke-linecap="round"/>',
  );
  const end = start(52),
    home = "transform:translateX(0)",
    far = `transform:translateX(${52 * P}px)`;
  c.anim(
    "crane",
    [
      [0, home],
      [pc(0.4), home],
      [pc(end), far],
      [pc(end + 2), far],
      [pc(15.6), home],
      [100, home],
    ],
    `${T}s linear infinite`,
  );
  const h = X + S / 2;
  c.add(
    `<g${STATIC ? ` transform="translate(${52 * P} 0)"` : ""}><g class="crane"><rect x="${h - 18}" y="60" width="36" height="16" rx="4" fill="${BUT}"/><circle cx="${h - 10}" cy="60" r="4" fill="${TEXT}"/><circle cx="${h + 10}" cy="60" r="4" fill="${TEXT}"/>` +
      `<path d="M${h} 76V90M${h - 11} 103V94L${h} 89l11 5v9" stroke="${TEXT}" stroke-width="2.5" fill="none"/><rect x="${h - 8}" y="94" width="16" height="16" rx="4" fill="${TAN}"/></g></g>`,
  );
  // busiest day and today
  const busiest = flat.find((d) => d[1] === mx);
  wk.forEach((w, i) =>
    w.forEach(([d, n]) => {
      const x = X + i * P + S / 2,
        y = Y + d.getUTCDay() * P + S / 2;
      if (+d === +TODAY) {
        c.anim(
          "today",
          [
            [0, "opacity:1;transform:scale(1)"],
            [100, "opacity:0;transform:scale(1.9)"],
          ],
          "1.6s ease-out infinite",
          "transform-box:fill-box;transform-origin:center",
        );
        c.add(
          `<rect class="today" x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5" fill="none" stroke="${TEXT}" stroke-width="2"/>`,
        );
      }
      if (mx && +d === +busiest[0]) {
        const s = `${n} on ${md(d)}`,
          tw = width(s, "m", 13) + 20,
          bx = min(max(x - tw / 2, 20), 1260 - tw);
        c.anim(
          "tip",
          [
            [0, "opacity:0"],
            [pc(9), "opacity:0"],
            [pc(9.4), "opacity:1"],
            [pc(12.8), "opacity:1"],
            [pc(13.1), "opacity:0"],
            [100, "opacity:0"],
          ],
          `${T}s linear infinite`,
        );
        c.add(
          `<g class="tip"><rect x="${f1(bx)}" y="${y - 42}" width="${f1(tw)}" height="24" rx="7" fill="${TEXT}"/><path d="M${x - 5} ${y - 19}h10l-5 7z" fill="${TEXT}"/>${c.text(bx + 10, y - 25, s, 13, "m", DARK)}</g>`,
        );
      }
    }),
  );
  c.t(
    70,
    322,
    `${num(sum(flat.map((d) => d[1])))} contributions in the last 53 weeks`,
    16,
    "r",
    MUTED,
  );
  c.t(1036, 322, "Less", 13, "m", MUTED);
  HEAT.forEach((col, k) =>
    c.add(
      `<rect x="${1078 + k * 22}" y="309" width="17" height="17" rx="4" fill="${col}"/>`,
    ),
  );
  c.t(1216, 322, "More", 13, "m", MUTED);
  c.save("tetris", D.sample);
}

// ---------------------------------------------------------------- 7 activity
function activity(D) {
  const c = new Card(1280, 390, "Contribution activity, last 60 days");
  c.t(30, 46, "Last 60 days", 26, "x");
  const ds = range(60).map((i) => add(TODAY, i - 59)),
    v = ds.map((d) => D.days[iso(d)] || 0),
    mx = max(...v, 1);
  const X = 60,
    B = 325,
    step = 1140 / 59,
    H = 190,
    ox = 26,
    oy = -20;
  const pts = v.map((n, i) => [X + i * step, B - 6 - (H * n) / mx]);
  for (let i = 0; i < 60; i += 5)
    c.add(
      `<path d="M${f1(X + i * step)} ${B}l${ox * 2} ${oy * 2}" stroke="#3A3E46"/>`,
    );
  for (let k = 0; k < 3; k++)
    c.add(`<path d="M${X + ox * k} ${B + oy * k}h1140" stroke="#3A3E46"/>`);
  c.defs.push(
    grad("front", [
      [0, TAN, 0.95],
      [1, "#4A2814", 0.95],
    ]),
  );
  c.anim(
    "rise",
    [
      [0, "transform:scaleY(0)"],
      [100, "transform:none"],
    ],
    "1.8s cubic-bezier(.2,.8,.2,1) both",
    `transform-origin:0 ${B}px`,
  );
  let shape = pts
    .slice(1)
    .map(([x1, y1], i) => {
      const [x0, y0] = pts[i];
      return `<path d="M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}l${ox} ${oy}L${f1(x0 + ox)} ${f1(y0 + oy)}Z" fill="${mix(BUT, TAN, 1 - (2 * B - y0 - y1) / (2 * H))}" stroke="${BG}" stroke-width=".5"/>`;
    })
    .join("");
  const [lx, ly] = pts[pts.length - 1];
  shape += `<path d="M${f1(lx)} ${f1(ly)}l${ox} ${oy}V${B + oy}L${f1(lx)} ${B}Z" fill="#7A3F1C"/>`;
  const ridge = "M" + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L");
  shape += `<path d="${ridge}L${f1(lx)} ${B}H${X}Z" fill="url(#front)"/><path d="${ridge}" fill="none" stroke="${BUT}" stroke-width="2"/>`;
  c.add(`<g class="rise">${shape}</g>`);
  const dot = `<circle r="7" fill="${TEXT}" stroke="${TAN}" stroke-width="3"/>`;
  c.moving(
    `<g>${dot}<animateMotion dur="9s" begin="0s" repeatCount="indefinite" path="${ridge}"/></g>`,
    `<g transform="translate(${f1(lx)} ${f1(ly)})">${dot}</g>`,
  );
  const pi = v.indexOf(max(...v)),
    [px, py] = pts[pi],
    s = `peak ${v[pi]} on ${md(ds[pi])}`;
  const tw = width(s, "m", 14) + 22,
    bx = min(max(px - tw / 2, 24), 1256 - tw);
  c.add(
    `<path d="M${f1(px)} ${f1(py - 4)}V${f1(py - 30)}" stroke="${TEXT}"/><rect x="${f1(bx)}" y="${f1(py - 56)}" width="${f1(tw)}" height="26" rx="8" fill="${TEXT}"/>`,
  );
  c.t(bx + 11, py - 38, s, 14, "m", DARK);
  for (const i of [0, 15, 30, 45, 59])
    c.t(X + i * step, 360, md(ds[i]), 13, "m", MUTED, "middle");
  c.save("activity", D.sample);
}

// ---------------------------------------------------------------- 8 trophies
function trophies(D) {
  const c = new Card(1280, 440, "Trophy cabinet");
  c.t(30, 46, "Trophy cabinet", 26, "x");
  const years = floor((TODAY - D.created) / DAY / 365);
  const items = [
    ["commits", D.commits, [100, 500, 2000]],
    ["stars", D.stars, [5, 50, 250]],
    ["pull requests", D.prs, [10, 50, 200]],
    ["repos", D.repos, [10, 30, 80]],
    ["followers", D.followers, [10, 50, 250]],
    ["issues", D.issues, [5, 30, 100]],
    ["years", years, [1, 3, 6]],
  ];
  const metal = {
    gold: ["#8A5F14", "#FFD45C", "#FFF3C4"],
    silver: ["#6C737C", "#C9D1DA", "#FFFFFF"],
    bronze: ["#6E3B1C", "#D08A55", "#FFD9B8"],
  };
  for (const [k, [d, m, l]] of Object.entries(metal))
    c.defs.push(
      grad(
        k,
        [
          [0, d, 1],
          [0.3, m, 1],
          [0.5, l, 1],
          [0.7, m, 1],
          [1, d, 1],
        ],
        1,
        0,
      ),
    );
  c.defs.push(
    grad("beam", [
      [0, "#FFF3D6", 0.2],
      [1, "#FFF3D6", 0],
    ]),
  );
  const cup =
    "M-40 0H40C38 42 22 62 7 68V88C7 96 22 96 26 100V110H-26V100C-22 96 -7 96 -7 88V68C-22 62 -38 42 -40 0Z";
  c.defs.push(`<clipPath id="cup"><path d="${cup}"/></clipPath>`);
  c.anim(
    "turn",
    [
      [0, "transform:translateX(-80px)"],
      [100, "transform:translateX(0)"],
    ],
    "4s linear infinite",
  );
  c.anim(
    "float",
    [
      [0, "transform:none"],
      [50, "transform:translateY(-9px)"],
      [100, "transform:none"],
    ],
    "3.6s ease-in-out infinite",
  );
  items.forEach(([label, v, th], i) => {
    const x = 110 + i * 176.6,
      tier = th.filter((t) => v >= t).length,
      name = ["bronze", "bronze", "silver", "gold"][tier];
    const [dark, mid, light] = metal[name],
      nxt = th[min(tier, 2)],
      frac = min(1, v / nxt),
      rank = ["C", "B", "A", "S"][tier];
    c.add(`<path d="M${f1(x - 18)} 66h36l52 260h-140z" fill="url(#beam)"/>`);
    const stripes = range(3)
      .map(
        (k) =>
          `<rect x="${-40 + k * 80}" y="0" width="80" height="112" fill="url(#${name})"/>`,
      )
      .join("");
    c.add(
      `<g transform="translate(${f1(x)} 118)"><g class="float" style="animation-delay:${f2(-i * 0.45)}s">` +
        `<path d="M-36 8C-66 8-60 52-24 50M36 8C66 8 60 52 24 50" fill="none" stroke="${mid}" stroke-width="7"/>` +
        `<g clip-path="url(#cup)"><g class="turn">${stripes}</g></g><ellipse rx="40" ry="8" fill="${dark}" stroke="${light}" stroke-width="2"/>` +
        c.text(0, 40, rank, 30, "x", dark, "middle") +
        "</g></g>",
    );
    c.add(
      `<path d="M${f1(x - 58)} 262v36a58 13 0 0 0 116 0v-36z" fill="#1F2226"/><ellipse cx="${f1(x)}" cy="262" rx="58" ry="13" fill="#343840"/><ellipse cx="${f1(x)}" cy="262" rx="30" ry="6" fill="#000" opacity=".45"/>`,
    );
    c.t(x, 298, fmt(v), 22, "x", TEXT, "middle");
    c.t(x, 346, label, 17, "b", TEXT, "middle");
    c.t(x, 372, name, 14, "m", mid, "middle");
    c.add(
      `<rect x="${f1(x - 58)}" y="388" width="116" height="7" rx="3.5" fill="${LINE}"/><rect x="${f1(x - 58)}" y="388" width="${f1(max(7, 116 * frac))}" height="7" rx="3.5" fill="${mid}"/>`,
    );
    c.t(
      x,
      418,
      tier === 3 ? "top tier" : `next at ${num(nxt)}`,
      13,
      "r",
      MUTED,
      "middle",
    );
  });
  c.save("trophies", D.sample);
}

// ---------------------------------------------------------------- 9 achievements
const GLYPH = {
  "Pull Shark": "M-24 16C-8 12-6-12 14-22C8-6 14 8 24 16Z",
  Quickdraw: "M5-26L-16 5H-2L-7 26L17-7H3Z",
  YOLO: "M-16-24h5v48h-5zM-8-22L22-13L-8-1Z",
  "Pair Extraordinaire":
    "M-24 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0M-6 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0",
  Starstruck: "M0-25L7-8L25-7L11 5L16 23L0 13L-16 23L-11 5L-25-7L-7-8Z",
  "Galaxy Brain": "M0-24L5-5L24 0L5 5L0 24L-5 5L-24 0L-5-5Z",
  "Public Sponsor": "M0 22C-34 0-18-30 0-11C18-30 34 0 0 22Z",
  "Arctic Code Vault Contributor":
    "M-3-26h6v20l17-10l3 5l-17 11l17 11l-3 5l-17-10v20h-6v-20l-17 10l-3-5l17-11l-17-11l3-5l17 10z",
};
function achievements(items, sample) {
  const cols = 6,
    rows = max(1, ceil(items.length / cols));
  const c = new Card(1280, 70 + rows * 180, "GitHub achievements");
  c.t(30, 46, "Achievements", 26, "x");
  if (!items.length)
    c.t(640, 160, "No public achievements yet", 20, "r", MUTED, "middle");
  c.anim(
    "spinin",
    [
      [0, "opacity:0;transform:rotate(-200deg) scale(.2)"],
      [100, "opacity:1;transform:none"],
    ],
    "1s cubic-bezier(.2,.9,.3,1.2) both",
  );
  c.anim(
    "hflip",
    [
      [0, "transform:none"],
      [80, "transform:none"],
      [90, "transform:scaleX(.05)"],
      [100, "transform:none"],
    ],
    "7s ease-in-out infinite",
  );
  items.forEach(([name, tier], i) => {
    const row = floor(i / cols),
      col = i % cols,
      inRow = min(cols, items.length - row * cols);
    const x = 640 + (col - (inRow - 1) / 2) * 200,
      y = 135 + row * 180,
      a = ACC[i % 4];
    const hexa = (r) =>
      "M" +
      range(6)
        .map(
          (k) =>
            `${f1(r * cos((PI / 6) * (2 * k + 1)))} ${f1(r * sin((PI / 6) * (2 * k + 1)))}`,
        )
        .join("L") +
      "Z";
    let g =
      `<path d="${hexa(60)}" fill="${a}"/><path d="${hexa(51)}" fill="#17191C"/>` +
      `<path d="${GLYPH[name] ?? "M-18-18a26 26 0 1 0 36 36a26 26 0 1 0-36-36M0-14L10 10H-10Z"}" fill="${a}" fill-rule="evenodd"/>`;
    if (tier > 1)
      g +=
        `<rect x="22" y="28" width="38" height="24" rx="12" fill="${TEXT}"/>` +
        c.text(41, 45, `x${tier}`, 14, "m", DARK, "middle");
    c.add(
      `<g transform="translate(${x} ${y})"><g class="spinin" style="animation-delay:${f2(i * 0.15)}s"><g class="hflip" style="animation-delay:${f1(i * 0.8)}s">${g}</g></g></g>`,
    );
    wrap(name, "b", 16, 190).forEach((l, k) =>
      c.t(x, y + 82 + k * 19, l, 16, "b", TEXT, "middle"),
    );
  });
  c.save("achievements", sample);
}

// ---------------------------------------------------------------- 10 competitive
function competitive() {
  const c = new Card(1280, 252, "Competitive programming", null);
  c.anim(
    "bob",
    [
      [0, "transform:none"],
      [50, "transform:translateY(-6px)"],
      [100, "transform:none"],
    ],
    "4s ease-in-out infinite",
  );
  const a = "transform:translateX(0) skewX(-18deg)";
  c.anim(
    "glint",
    [
      [0, a],
      [65, a],
      [100, "transform:translateX(520px) skewX(-18deg)"],
    ],
    "5s linear infinite",
  );
  Object.entries({
    leetcode: "LeetCode",
    codechef: "CodeChef",
    geeksforgeeks: "GeeksforGeeks",
    hackerrank: "HackerRank",
  }).forEach(([key, label], i) => {
    const d = CFG.coding[key],
      x = i * 326,
      col = [TAN, BLU, SAGE, BUT][i],
      frac = min(1, d.solved / max(d.goal, 1));
    c.defs.push(
      `<clipPath id="cp${i}"><rect x="${x}" y="36" width="302" height="206" rx="18"/></clipPath>`,
    );
    c.add(
      `<g class="bob" style="animation-delay:${-i}s"><g clip-path="url(#cp${i})"><rect x="${x}" y="36" width="302" height="206" fill="${col}"/>` +
        `<g opacity=".11">${icon(key, x + 238, 114, 170, DARK)}</g><rect class="glint" x="${x - 110}" y="36" width="50" height="206" fill="#fff" opacity=".28"/></g>` +
        icon(key, x + 38, 72, 28, DARK) +
        c.text(x + 62, 79, label, 21, "b", DARK) +
        c.text(x + 22, 160, num(d.solved), 62, "x", DARK) +
        c.text(x + 24, 188, "problems solved", 15, "r", DARK) +
        `<rect x="${x + 22}" y="204" width="258" height="9" rx="4.5" fill="${DARK}" opacity=".22"/><rect x="${x + 22}" y="204" width="${f1(258 * frac)}" height="9" rx="4.5" fill="${DARK}"/>` +
        c.text(x + 280, 232, `goal ${num(d.goal)}`, 12, "m", DARK, "end") +
        "</g>",
    );
  });
  c.save("competitive", CFG.placeholder);
}

// ---------------------------------------------------------------- 11 projects, 12 links + footer
function projects() {
  CFG.projects.slice(0, 4).forEach((p, i) => {
    const col = [TAN, BLU, SAGE, BUT][i],
      c = new Card(630, 260, p.repo, col, col);
    const size = fit(p.repo, "x", 30, 460);
    c.t(30, 54, p.repo, size, "x", DARK);
    const px = 30 + width(p.repo, "x", size) + 14;
    c.add(
      `<rect x="${f1(px)}" y="32" width="68" height="26" rx="13" fill="none" stroke="${DARK}"/>`,
    );
    c.t(px + 34, 50, "Public", 14, "r", DARK, "middle");
    wrap(p.description, "r", 20, 560).forEach((l, k) =>
      c.t(30, 102 + k * 28, l, 20, "r", DARK),
    );
    c.add(
      `<rect x="30" y="156" width="${f1(width(p.language, "m", 14) + 28)}" height="28" rx="14" fill="${DARK}"/>`,
    );
    c.t(44, 175, p.language, 14, "m", col);
    let x = 30;
    for (const n of p.tech) {
      const label = ICONS[n]?.title ?? n,
        w = width(label, "r", 15) + 48;
      if (x + w > 600) break;
      c.add(
        `<rect x="${f1(x)}" y="204" width="${f1(w)}" height="34" rx="17" fill="none" stroke="${DARK}" stroke-width="1.5"/>`,
      );
      c.add(icon(n, +f1(x + 20), 221, 18, DARK));
      c.t(x + 35, 226, label, 15, "r", DARK);
      x += w + 10;
    }
    c.save(`project${i + 1}`);
  });
}
function linkList() {
  const L = CFG.links;
  return [
    ["gmail", "Email", `mailto:${L.email}`],
    ["linkedin", "LinkedIn", L.linkedin],
    ["github", "GitHub", `https://github.com/${USER}`],
    ...[
      ["leetcode", "LeetCode"],
      ["codechef", "CodeChef"],
      ["geeksforgeeks", "GfG"],
      ["hackerrank", "HackerRank"],
    ].map(([k, n]) => [k, n, L[k]]),
  ];
}
function buttonsAndFooter() {
  linkList().forEach(([key, label], i) => {
    const c = new Card(172, 64, label),
      col = ACC[i % 4],
      size = fit(label, "b", 19, 108);
    const x = (172 - (32 + width(label, "b", size))) / 2;
    c.add(icon(key, +f1(x + 11), 30, 22, col));
    c.t(x + 32, 37, label, size, "b");
    c.anim(
      "glow",
      [
        [0, "opacity:.45"],
        [50, "opacity:1"],
        [100, "opacity:.45"],
      ],
      "2.4s ease-in-out infinite",
    );
    c.add(
      `<g class="glow" style="animation-delay:${f1(-i * 0.3)}s"><rect x="34" y="49" width="104" height="9" rx="4.5" fill="${col}" opacity=".25"/><rect x="38" y="52" width="96" height="3" rx="1.5" fill="${col}"/></g>`,
    );
    c.save(`btn-${key}`);
  });
  const c = new Card(1280, 90, "Thanks for stopping by");
  const line = "Thanks for stopping by — let's build something that scales.";
  const size = 24,
    x = (1280 - width(line, "m", size)) / 2,
    ks = range(line.length + 1);
  const a = STATIC
    ? ""
    : `<animate attributeName="width" dur="8s" repeatCount="indefinite" calcMode="discrete" values="${ks.map((k) => f1(width(line.slice(0, k), "m", size))).join(";")}" keyTimes="${ks.map((k) => ((k * 0.055) / 8).toFixed(5)).join(";")}"/>`;
  c.defs.push(
    `<clipPath id="type"><rect x="${f1(x)}" y="20" height="50" width="0">${a}</rect></clipPath>`,
  );
  c.moving(
    c.text(x, 53, line, size, "m", TEXT, "start", 'clip-path="url(#type)"'),
    c.text(x, 53, line, size, "m"),
  );
  c.save("footer");
}

// ---------------------------------------------------------------- README
function readme() {
  const img = (f, alt, w) =>
    `<img src="profile/cards/${f}.svg" width="${w}" alt="${E(alt)}">`;
  const row = (...s) => `<p align="center">\n${s.join(" ")}\n</p>\n`;
  const a = (url, inner) => `<a href="${E(url)}">${inner}</a>`;
  const out = [
    row(img("header", CFG.name, "100%")),
    row(
      `<img src="https://komarev.com/ghpvc/?username=${E(USER)}&amp;color=FF8A3D&amp;style=flat&amp;label=profile+views" alt="Profile views">`,
    ),
    row(img("about", "About me", "100%")),
    row(img("stack", "Tech stack", "100%")),
    row(
      img("stats", "GitHub stats", "49%"),
      img("languages", "Most used languages", "49%"),
    ),
  ];
  for (const [f, t] of [
    ["streak", "Streak"],
    ["tetris", "Contribution Tetris"],
    ["activity", "Contribution activity"],
    ["trophies", "Trophy cabinet"],
    ["achievements", "Achievements"],
    ["competitive", "Competitive programming"],
  ])
    out.push(row(img(f, t, "100%")));
  const P = CFG.projects.slice(0, 4);
  for (const k of [0, 2])
    out.push(
      row(
        ...[k, k + 1].map((i) =>
          a(
            P[i].url || `https://github.com/${USER}/${P[i].repo}`,
            img(`project${i + 1}`, P[i].repo, "49%"),
          ),
        ),
      ),
    );
  out.push(
    `<p align="center">\n${linkList()
      .map(([k, n, u]) => a(u, img(`btn-${k}`, n, "13.4%")))
      .join("")}\n</p>\n`,
  );
  out.push(row(img("footer", "Thanks for stopping by", "100%")));
  fs.writeFileSync(path.join(ROOT, "..", "README.md"), out.join("\n"));
}

// ---------------------------------------------------------------- main
fs.mkdirSync(CARDS, { recursive: true });
const D = await getData();
const [avatar, avSample] = await getAvatar();
const [ach, achSample] = await getAchievements();
await header(D, avatar, avSample);
await chat(avatar);
stack();
stats(D);
languages(D);
streak(D);
tetris(D);
activity(D);
trophies(D);
if (ach) achievements(ach, achSample);
competitive();
projects();
buttonsAndFooter();
readme();
await Promise.all(PENDING);
console.log(
  `rendered ${PENDING.length} cards for ${USER} (${D.sample ? "sample" : "live"} data)`,
);
