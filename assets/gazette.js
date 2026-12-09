/*!
 * gazette.js — 공고·예고 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·schedule·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준: 「행정절차법」 제42조(예고방법)·제43조(예고기간)·제44조(의견제출)·제46조(행정예고).
 *   입법예고 40일(자치법규 20일), 행정예고 20일(긴급 10일), 법령은 관보·정보시스템, 자치법규는 공보.
 * 기관이 더 긴 기간이나 다른 매체를 정하면 대장의 유형·매체에 그 값을 적는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const DEFAULT_MIN = 7;

export const AXES = [
  { key: "period", ko: "법정 기간", en: "Notice period", max: 24 },
  { key: "media", ko: "게시 매체", en: "Publication", max: 14 },
  { key: "comment", ko: "의견 창구", en: "Comment channel", max: 14 },
  { key: "deadline", ko: "마감일", en: "Deadline day", max: 12 },
  { key: "basis", ko: "근거 명시", en: "Legal basis", max: 10 },
  { key: "result", ko: "결과 공개", en: "Result notice", max: 12 },
  { key: "register", ko: "대장 정합", en: "Register order", max: 8 },
  { key: "identity", ko: "식별", en: "Identity", max: 6 },
];

export const TYPES = [
  { key: "law", ko: "입법예고(법령)", en: "Legislation (national)", min: 40, match: /입법예고?.*(법령|법률|대통령령|부령|고시)|^법령\s*입법예고$|legislation\s*\(national\)|national\s+law/i },
  { key: "local", ko: "입법예고(자치법규)", en: "Legislation (local)", min: 20, match: /자치법규|조례|규칙안|자치\s*입법예고|legislation\s*\(local\)|local\s+ordinance/i },
  { key: "admin", ko: "행정예고", en: "Administrative notice", min: 20, match: /행정예고|행정\s*예고|administrative\s+notice/i },
  { key: "general", ko: "일반공고", en: "General notice", min: 7, match: /공고|모집|안내|알림|입찰|채용|general\s+notice|notice|call|recruit/i },
];

/* 2026년 관공서 공휴일 — 한국천문연구원 특일정보 기준. 임시공휴일은 기관이 대장에 적어 둔다. */
export const HOLIDAYS_2026 = new Set([
  "2026-01-01",
  "2026-02-16", "2026-02-17", "2026-02-18",
  "2026-03-01", "2026-03-02",
  "2026-05-01", "2026-05-05", "2026-05-24", "2026-05-25",
  "2026-06-03", "2026-06-06",
  "2026-07-17",
  "2026-08-15", "2026-08-17",
  "2026-09-24", "2026-09-25", "2026-09-26",
  "2026-10-03", "2026-10-05", "2026-10-09",
  "2026-12-25",
]);

const COLS = {
  no: ["공고번호", "번호", "관리번호", "notice_no", "no"],
  type: ["유형", "구분", "공고유형", "예고유형", "type", "kind"],
  title: ["제목", "공고명", "공고제목", "안건", "title", "subject"],
  start: ["게시일", "공고일", "예고일", "공고시작", "게시시작", "start", "posted"],
  end: ["마감일", "의견마감", "종료일", "공고종료", "의견제출기한", "end", "deadline"],
  media: ["게시매체", "매체", "공고매체", "게시처", "media", "channel"],
  comment: ["의견방법", "의견제출", "의견제출방법", "접수방법", "comment", "how"],
  dept: ["담당부서", "담당", "부서", "dept", "office"],
  contact: ["연락처", "문의", "전화", "이메일", "contact"],
  basis: ["근거", "근거법령", "법령근거", "조항", "basis"],
  result: ["결과공개", "결과공개일", "심의결과", "결과", "result"],
  note: ["비고", "메모", "note"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function hkey(h) {
  return norm(h).toLowerCase().replace(/\([^)]*\)/g, "").replace(/\s+/g, "").trim();
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  const keys = header.map(hkey);
  for (const [field, aliases] of Object.entries(COLS)) {
    const alias = aliases.map(hkey);
    const idx = keys.findIndex((h, i) => !used.has(i) && alias.includes(h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.title === undefined || (map.start === undefined && map.end === undefined)) {
    return { ok: false, error: "header" };
  }
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      no: pick("no"),
      typeRaw: pick("type"),
      title: pick("title"),
      startRaw: pick("start"),
      endRaw: pick("end"),
      mediaRaw: pick("media"),
      commentRaw: pick("comment"),
      dept: pick("dept"),
      contact: pick("contact"),
      basis: pick("basis"),
      resultRaw: pick("result"),
      note: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 날짜 ─────────────────────────────────────────────── */
const pad = (n) => String(n).padStart(2, "0");

/** 2026-12-01 · 2026.12.1 · 2026/12/01 · 20261201 을 UTC 자정 Date 로. 없으면 null. */
export function parseDate(raw) {
  const s = norm(raw);
  if (!s) return null;
  let m = s.match(/^(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?$/);
  if (!m) m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!m) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime()) && /\d{4}/.test(s)) {
      return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    }
    return null;
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const da = Number(m[3]);
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, da));
  if (dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== da) return null;
  return dt;
}

export function iso(d) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(d, n) {
  return new Date(d.getTime() + n * 86400000);
}

/** 게시일을 첫날로 세는 실일수 (마감일 − 게시일 + 1). */
export function daysInclusive(start, end) {
  return Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
}

export function isWeekend(d) {
  const w = d.getUTCDay();
  return w === 0 || w === 6;
}

export function isHoliday(d) {
  return HOLIDAYS_2026.has(iso(d));
}

export function isWorkingDay(d) {
  return !isWeekend(d) && !isHoliday(d);
}

/** 토·일·공휴일이면 다음 근무일로. 이미 근무일이면 그대로. */
export function nextWorkingDay(d, limit = 20) {
  let cur = d;
  for (let i = 0; i < limit; i++) {
    if (isWorkingDay(cur)) return cur;
    cur = addDays(cur, 1);
  }
  return cur;
}

/* ── 값 읽기 ───────────────────────────────────────────── */
export function typeOf(raw) {
  const s = norm(raw);
  if (!s) return { key: "unknown", ko: "미지정", en: "Unspecified", min: DEFAULT_MIN, known: false };
  for (const t of TYPES) if (t.match.test(s)) return { ...t, known: true };
  return { key: "unknown", ko: "미지정", en: "Unspecified", min: DEFAULT_MIN, known: false };
}

export function mediaList(raw) {
  return norm(raw)
    .split(/[,·/|+]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

const hasAny = (list, words) =>
  list.some((m) => words.some((w) => m.replace(/\s+/g, "").includes(w)));

/** 유형별로 갖춰야 할 매체. 2 = 다 갖춤, 1 = 일부, 0 = 없음. */
export function mediaFit(typeKey, list) {
  if (!list.length) return 0;
  const gazette = hasAny(list, ["관보", "공보", "시보", "gazette", "official"]);
  const web = hasAny(list, ["홈페이지", "누리집", "website", "web", "게시판", "정보시스템", "국민참여입법", "자치법규정보", "notice board", "board", "participation"]);
  if (typeKey === "law") {
    const system = hasAny(list, ["정보시스템", "국민참여입법", "법제처", "participation", "e-participation"]);
    if (gazette && system) return 2;
    if (gazette || system) return 1;
    return 0;
  }
  if (typeKey === "local") {
    return gazette || web ? 2 : 0;
  }
  if (typeKey === "admin") {
    return gazette || web ? 2 : 1;
  }
  return web ? 2 : 1;
}

const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

function pushFinding(list, code, severity, rowNo, data = {}) {
  let f = list.find((x) => x.code === code);
  if (!f) {
    f = { code, severity, rows: [], data: {} };
    list.push(f);
  }
  if (rowNo != null && !f.rows.includes(rowNo)) f.rows.push(rowNo);
  f.data = { ...data, ...f.data };
  f.data.n = f.rows.length || f.data.n || 0;
}

export function analyze(text, opts = {}) {
  const today = opts.today ? parseDate(opts.today) || new Date(opts.today) : new Date();
  const todayIso = iso(today);
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error, ruleDate: RULE_DATE };

  const findings = [];
  const rows = [];
  const seenNo = new Map();

  for (const raw of table.rows) {
    const t = typeOf(raw.typeRaw);
    const start = parseDate(raw.startRaw);
    const end = parseDate(raw.endRaw);
    const result = parseDate(raw.resultRaw);
    const media = mediaList(raw.mediaRaw);

    const pts = { period: AXES[0].max, media: AXES[1].max, comment: AXES[2].max, deadline: AXES[3].max, basis: AXES[4].max, result: AXES[5].max, register: AXES[6].max, identity: AXES[7].max };

    /* 1. 법정 기간 */
    let days = null;
    if (!start || !end) {
      pts.period = 4;
      pushFinding(findings, "period_missing", "high", raw.i, { sample: !start ? raw.startRaw : raw.endRaw });
    } else if (end < start) {
      pts.period = 0;
      pushFinding(findings, "period_reversed", "high", raw.i, { start: iso(start), end: iso(end) });
    } else {
      days = daysInclusive(start, end);
      if (!t.known) pushFinding(findings, "type_unknown", "med", raw.i, { type: raw.typeRaw });
      if (days < t.min) {
        pts.period = Math.max(2, round1((AXES[0].max * days) / t.min));
        pushFinding(findings, "period_short", "high", raw.i, { days, min: t.min, type: t.ko, typeEn: t.en });
      }
    }

    /* 2. 게시 매체 */
    const fit = mediaFit(t.key, media);
    if (!media.length) {
      pts.media = 0;
      pushFinding(findings, "media_missing", "high", raw.i, { sample: raw.mediaRaw });
    } else if (fit === 0) {
      pts.media = 0;
      pushFinding(findings, "media_wrong", "high", raw.i, { type: t.ko, typeEn: t.en, media: media.join("·") });
    } else if (fit === 1) {
      pts.media = 7;
      pushFinding(findings, "media_thin", "med", raw.i, { type: t.ko, typeEn: t.en, media: media.join("·") });
    }

    /* 3. 의견 창구 */
    const hasMethod = Boolean(raw.commentRaw);
    const hasDept = Boolean(raw.dept);
    const hasContact = Boolean(raw.contact);
    if (!hasMethod) {
      pts.comment -= 7;
      pushFinding(findings, "comment_missing", "med", raw.i);
    }
    if (!hasDept && !hasContact) {
      pts.comment -= 7;
      pushFinding(findings, "contact_missing", "med", raw.i);
    } else if (!hasDept || !hasContact) {
      pts.comment -= 3.5;
      pushFinding(findings, hasDept ? "contact_missing" : "dept_missing", "low", raw.i);
    }
    pts.comment = Math.max(0, round1(pts.comment));

    /* 4. 마감일 */
    let closure = end ? (isWorkingDay(end) ? end : nextWorkingDay(end)) : null;
    if (!end) {
      pts.deadline = 0;
    } else if (!isWorkingDay(end)) {
      pts.deadline = 8;
      pushFinding(findings, "deadline_holiday", "med", raw.i, { end: iso(end), next: closure ? iso(closure) : "" });
    }

    /* 5. 근거 */
    if (!raw.basis) {
      pts.basis = 0;
      pushFinding(findings, "basis_missing", "low", raw.i);
    }

    /* 6. 결과 공개 */
    const closed = end ? end < today : false;
    if (result && end && result < end) {
      pts.result = 5;
      pushFinding(findings, "result_early", "high", raw.i, { result: iso(result), end: iso(end) });
    } else if (closed && !result) {
      pts.result = 3;
      pushFinding(findings, "result_overdue", "high", raw.i, { end: iso(end) });
    } else if (raw.resultRaw && !result) {
      pts.result = 8;
      pushFinding(findings, "result_odd", "med", raw.i, { sample: raw.resultRaw });
    }

    /* 7. 대장 정합 */
    if (raw.no) {
      if (seenNo.has(raw.no)) {
        pts.register -= 4;
        pushFinding(findings, "no_duplicate", "med", raw.i, { no: raw.no, first: seenNo.get(raw.no) });
      } else seenNo.set(raw.no, raw.i);
    }
    if (!raw.title) {
      pts.register -= 3;
      pushFinding(findings, "title_missing", "high", raw.i);
    }
    if (start && start > today) {
      pts.register -= 2;
      pushFinding(findings, "future_post", "low", raw.i, { start: iso(start) });
    }
    pts.register = Math.max(0, round1(pts.register));

    /* 8. 식별 */
    const idBits = [raw.no, raw.typeRaw, raw.title].filter(Boolean).length;
    pts.identity = round1((AXES[7].max * idBits) / 3);

    const subtotal = round1(AXES.reduce((s, a) => s + pts[a.key], 0));

    rows.push({
      ...raw,
      i: raw.i,
      type: t.key,
      typeLabel: t.ko,
      typeLabelEn: t.en,
      min: t.min,
      start,
      end,
      result,
      media,
      days,
      closure,
      closed,
      pts,
      subtotal,
    });
  }

  const score = round1(rows.reduce((s, r) => s + r.subtotal, 0) / rows.length);
  const axes = {};
  for (const a of AXES) axes[a.key] = round1(rows.reduce((s, r) => s + r.pts[a.key], 0) / rows.length);

  const byType = {};
  for (const r of rows) byType[r.type] = (byType[r.type] || 0) + 1;
  const closing = rows.filter((r) => r.end && r.end >= today && daysBetween(today, r.end) <= 7);
  const overdue = rows.filter((r) => r.closed);

  const severityOf = { high: 0, med: 0, low: 0 };
  for (const f of findings) severityOf[f.severity] += 1;

  return {
    ok: true,
    today: todayIso,
    ruleDate: RULE_DATE,
    score,
    grade: gradeOf(score),
    band: bandOf(score),
    axes,
    findings,
    rows,
    stats: {
      rows: rows.length,
      findings: findings.length,
      highCount: severityOf.high,
      medCount: severityOf.med,
      lowCount: severityOf.low,
      avgRow: score,
      minDays: Math.min(...rows.map((r) => r.days || 0)),
      short: rows.filter((r) => r.days != null && r.days < r.min).length,
      published: rows.filter((r) => r.result).length,
      closing: closing.length,
      overdue: overdue.length,
      byType,
      types: Object.keys(byType).length,
    },
  };
}

export function daysBetween(from, to) {
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

/** 기한 지도 — 마감이 가까운 순서. */
export function schedule(result) {
  if (!result || result.ok === false) return [];
  const today = parseDate(result.today);
  return result.rows
    .filter((r) => r.end)
    .map((r) => {
      const left = daysBetween(today, r.end);
      const total = r.days && r.days > 0 ? r.days : 1;
      const elapsed = r.start ? Math.max(0, daysBetween(r.start, today)) : 0;
      let status = "open";
      if (left < 0) status = "closed";
      else if (left <= 7) status = "closing";
      if (r.start && r.start > today) status = "upcoming";
      return {
        no: r.no,
        title: r.title,
        type: r.typeLabel,
        typeEn: r.typeLabelEn,
        start: r.start ? iso(r.start) : "",
        end: iso(r.end),
        left,
        ratio: Math.max(0, Math.min(1, elapsed / total)),
        status,
      };
    })
    .sort((a, b) => a.left - b.left);
}

export function toCsv(result) {
  const head = ["공고번호", "유형", "제목", "게시일", "마감일", "실일수", "법정기간", "게시매체", "의견", "결과공개", "판정점수"];
  const lines = [head.join(",")];
  if (!result || result.ok === false) return lines.join("\n");
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result.rows) {
    lines.push([
      r.no, r.typeLabel, r.title,
      r.start ? iso(r.start) : r.startRaw,
      r.end ? iso(r.end) : r.endRaw,
      r.days == null ? "" : r.days,
      r.min,
      r.media.join("·"),
      r.pts.comment >= 14 ? "완비" : r.pts.comment > 0 ? "일부" : "없음",
      r.result ? iso(r.result) : r.closed ? "미공개" : "예정",
      r.subtotal,
    ].map(esc).join(","));
  }
  return lines.join("\n");
}
