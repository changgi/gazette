/*!
 * app.js — Gazette 화면. 셈은 gazette.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, schedule, toCsv, AXES, RULE_DATE } from "./gazette.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `공고 ${NF.format(s.stats.rows)}건 · 유형 ${NF.format(s.stats.types)}종 · 최단 ${NF.format(s.stats.minDays)}일 · 마감 지남 ${NF.format(s.stats.overdue)}건 · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 제목(또는 게시일·마감일) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 공고문 원문과 의견 반영 결과를 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      period_missing: { title: () => "게시일이나 마감일이 없습니다", text: (d) => `${NF.format(d.n)}건에 게시일 또는 마감일이 비었거나 날짜로 읽히지 않습니다${d.sample ? ` (“${d.sample}”)` : ""}. 2026-12-01 형식으로 적어 주세요.` },
      period_reversed: { title: () => "마감일이 게시일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건의 마감일이 게시일보다 앞서 기간을 셀 수 없습니다. 두 날짜를 바꿔 적었는지 확인하세요.` },
      period_short: { title: () => "법정 기간에 못 미칩니다", text: (d) => `${NF.format(d.n)}건이 실일수 ${NF.format(d.days)}일로 ${d.type || "기준"}의 ${NF.format(d.min)}일에 미달합니다.` },
      type_unknown: { title: () => "유형을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건의 유형을 읽지 못해 일반공고 기준 7일로 보았습니다${d.type ? ` (“${d.type}”)` : ""}.` },
      media_missing: { title: () => "게시 매체가 없습니다", text: (d) => `${NF.format(d.n)}건에 게시 매체가 비어 있습니다. 관보·공보·홈페이지 가운데 어디에 실었는지 적어 주세요.` },
      media_wrong: { title: () => "유형에 맞지 않는 매체입니다", text: (d) => `${NF.format(d.n)}건이 ${d.type || "이 유형"}인데 ${d.media || "적힌 매체"}에만 실렸습니다. 법령 입법예고는 관보와 국민참여입법센터, 자치법규는 공보가 기준입니다.` },
      media_thin: { title: () => "매체가 한 곳뿐입니다", text: (d) => `${NF.format(d.n)}건이 ${d.media || "한 매체"}에만 실렸습니다. 유형이 요구하는 매체를 하나 더 확인하세요.` },
      comment_missing: { title: () => "의견 제출 방법이 없습니다", text: (d) => `${NF.format(d.n)}건에 의견을 어디로 어떻게 내는지 적혀 있지 않습니다.` },
      contact_missing: { title: () => "연락처가 없습니다", text: (d) => `${NF.format(d.n)}건에 전화나 전자우편이 없어 의견을 물을 곳이 없습니다.` },
      dept_missing: { title: () => "담당부서가 없습니다", text: (d) => `${NF.format(d.n)}건에 담당부서가 비어 있습니다.` },
      deadline_holiday: { title: () => "마감일이 토·일·공휴일입니다", text: (d) => `${NF.format(d.n)}건의 마감일(${d.end})이 쉬는 날입니다. 다음 근무일은 ${d.next || "—"}이니 그 날짜로 대장을 고치세요.` },
      basis_missing: { title: () => "근거가 없습니다", text: (d) => `${NF.format(d.n)}건에 근거 법령·조항이 비어 있습니다.` },
      result_early: { title: () => "결과 공개일이 마감보다 앞섭니다", text: (d) => `${NF.format(d.n)}건의 결과 공개일(${d.result})이 의견 마감(${d.end})보다 앞섭니다. 마감 뒤에 결과를 공개해야 합니다.` },
      result_overdue: { title: () => "마감은 지났는데 결과가 없습니다", text: (d) => `${NF.format(d.n)}건이 ${d.end}에 마감했는데 결과 공개일이 비어 있습니다.` },
      result_odd: { title: () => "결과 공개일을 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건의 결과 공개일이 날짜로 읽히지 않습니다${d.sample ? ` (“${d.sample}”)` : ""}.` },
      no_duplicate: { title: () => "공고번호가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 ${d.no || "같은 번호"}를 다시 씁니다(첫 행 ${d.first}).` },
      title_missing: { title: () => "제목이 없습니다", text: (d) => `${NF.format(d.n)}건에 공고 제목이 비어 있습니다.` },
      future_post: { title: () => "게시일이 아직 오지 않았습니다", text: (d) => `${NF.format(d.n)}건의 게시일이 ${d.start}로 미래입니다. 예약 공고인지 확인하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 공고문 원문과 의견 반영 결과를 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      period: "유형에 맞는 법정 기간(법령 40일·자치법규 20일·행정예고 20일)을 채우고, 단축 사유가 있으면 비고에 적으세요.",
      media: "법령 입법예고는 관보와 국민참여입법센터, 자치법규는 공보, 행정예고는 관보·공보·홈페이지 가운데 한 곳 이상에 실으세요.",
      comment: "의견 제출 방법·담당부서·연락처를 공고문과 대장에 함께 적으세요.",
      deadline: "마감일이 토·일·공휴일이면 다음 근무일로 옮기고, 대장의 마감일을 그 날짜로 고치세요.",
      basis: "근거 법령과 조항(예: 행정절차법 제43조)을 적으세요.",
      result: "마감 뒤 결과 공개일을 채우고, 마감이 지난 공고부터 결과를 공개하세요.",
      register: "공고번호 중복과 빈 제목을 고치고, 예약 공고는 게시일에 다시 확인하세요.",
      identity: "공고번호·유형·제목을 채우세요.",
    },
    report: (r) => [
      `공고 ${NF.format(r.stats.rows)}건(유형 ${NF.format(r.stats.types)}종)을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `법정 기간을 채운 공고는 ${NF.format(r.stats.rows - r.stats.short)}건, 미달은 ${NF.format(r.stats.short)}건이며 가장 짧은 실일수는 ${NF.format(r.stats.minDays)}일입니다.`,
      `마감이 지난 공고는 ${NF.format(r.stats.overdue)}건이고 그 가운데 결과를 공개한 곳은 ${NF.format(r.stats.published)}건이며, 7일 안에 마감하는 공고는 ${NF.format(r.stats.closing)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 공고 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 값만 봅니다. 공고문 원문의 첨부, 의견 반영의 적정성, 조문 해석은 확인하지 못합니다. 공휴일은 2026년 표만 반영하며 임시공휴일은 대장의 날짜로 처리합니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    scheduleNote: (n) => `${NF.format(n)}건`,
    identNote: (n) => `${NF.format(n)}건`,
    identEmpty: "조건에 맞는 공고가 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. 실일수는 게시일을 첫날로 세고, 기준은 유형별 법정 최소 기간입니다.` : "—"),
    band: {
      ready: "기간과 매체를 갖춘 대장 — 남은 것은 원문 확인",
      partial: "손볼 공고가 있는 대장 — 기간이 짧은 공고부터",
      poor: "먼저 고칠 곳이 많은 대장 — 기간과 매체",
    },
    verdict: { ok: "정상", period: "기간", media: "매체", comment: "의견", deadline: "마감일", basis: "근거", result: "결과", register: "대장", identity: "식별" },
    status: { open: "진행", closing: "임박", closed: "마감", upcoming: "예약" },
    left: (d) => (d === 0 ? "오늘 마감" : d > 0 ? `${NF.format(d)}일 남음` : `${NF.format(-d)}일 지남`),
    pct: (v) => `${NF.format(Math.round(v * 100))}%`,
    day: (v) => `${NF.format(v)}일`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} notices · ${NF.format(s.stats.types)} types · shortest ${NF.format(s.stats.minDays)} days · past deadline ${NF.format(s.stats.overdue)} · rules ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No title (or posted and deadline) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the notice itself and how comments were handled.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      period_missing: { title: () => "Posted or deadline date missing", text: (d) => `${NF.format(d.n)} rows have no posted or deadline date, or it cannot be read${d.sample ? ` (“${d.sample}”)` : ""}. Write dates as 2026-12-01.` },
      period_reversed: { title: () => "Deadline before the posting date", text: (d) => `${NF.format(d.n)} rows end before they start, so no period can be counted. Check whether the dates were swapped.` },
      period_short: { title: () => "Short of the statutory period", text: (d) => `${NF.format(d.n)} rows run ${NF.format(d.days)} days against ${NF.format(d.min)} for ${d.type || "the type"}.` },
      type_unknown: { title: () => "Type not recognised", text: (d) => `${NF.format(d.n)} rows have a type this tool cannot read, so 7 days (general notice) was applied${d.type ? ` (“${d.type}”)` : ""}.` },
      media_missing: { title: () => "No publication channel", text: (d) => `${NF.format(d.n)} rows do not say where the notice was published. Name the gazette, bulletin or website.` },
      media_wrong: { title: () => "Wrong channel for the type", text: (d) => `${NF.format(d.n)} rows are ${d.type || "of this type"} but appear only in ${d.media || "the channel given"}. National legislation goes in the gazette and the e-participation system; local rules go in the bulletin.` },
      media_thin: { title: () => "Only one channel", text: (d) => `${NF.format(d.n)} rows appear only in ${d.media || "one channel"}. Check the second channel the type requires.` },
      comment_missing: { title: () => "No way to submit comments", text: (d) => `${NF.format(d.n)} rows do not say where or how comments are submitted.` },
      contact_missing: { title: () => "No contact", text: (d) => `${NF.format(d.n)} rows give no phone or email to ask about the notice.` },
      dept_missing: { title: () => "No department", text: (d) => `${NF.format(d.n)} rows leave the responsible department blank.` },
      deadline_holiday: { title: () => "Deadline falls on a weekend or holiday", text: (d) => `${NF.format(d.n)} rows close on ${d.end}, a non-working day. The next working day is ${d.next || "—"}; write that date in the register.` },
      basis_missing: { title: () => "No legal basis", text: (d) => `${NF.format(d.n)} rows give no statute or article.` },
      result_early: { title: () => "Result published before comments closed", text: (d) => `${NF.format(d.n)} rows publish the result (${d.result}) before the comment deadline (${d.end}).` },
      result_overdue: { title: () => "Deadline passed, no result", text: (d) => `${NF.format(d.n)} rows closed on ${d.end} with no result date.` },
      result_odd: { title: () => "Result date cannot be read", text: (d) => `${NF.format(d.n)} rows have a result date that is not a date${d.sample ? ` (“${d.sample}”)` : ""}.` },
      no_duplicate: { title: () => "Notice number reused", text: (d) => `${NF.format(d.n)} rows reuse ${d.no || "a number"} (first at row ${d.first}).` },
      title_missing: { title: () => "No title", text: (d) => `${NF.format(d.n)} rows have no notice title.` },
      future_post: { title: () => "Posting date is in the future", text: (d) => `${NF.format(d.n)} rows are posted on ${d.start}, still ahead. Check whether it is a scheduled notice.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the notice itself and how comments were handled.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      period: "Meet the statutory period (40 days for national legislation, 20 for local rules and administrative notices) and record any shortened period.",
      media: "National legislation: gazette and e-participation system. Local rules: bulletin. Administrative notice: at least one of gazette, bulletin or website.",
      comment: "Write the comment method, the responsible department and a contact in both the notice and the register.",
      deadline: "When a deadline falls on a weekend or holiday, move it to the next working day and fix the date in the register.",
      basis: "Name the statute and article (for example, Administrative Procedure Act art. 43).",
      result: "Fill the result date after the deadline, starting with notices already closed.",
      register: "Fix reused notice numbers and blank titles, and re-check scheduled notices on their posting date.",
      identity: "Fill the notice number, type and title.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} notices (${NF.format(r.stats.types)} types) were judged on eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.rows - r.stats.short)} notices meet the statutory period and ${NF.format(r.stats.short)} fall short; the shortest run is ${NF.format(r.stats.minDays)} days.`,
      `${NF.format(r.stats.overdue)} notices are past their deadline and ${NF.format(r.stats.published)} of the register publish a result; ${NF.format(r.stats.closing)} close within seven days.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average notice scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool sees only the values written in the register. It cannot check the attachments of the notice, whether comments were handled properly, or how an article is interpreted. Only the 2026 holiday table is built in; ad-hoc holidays must be written into the dates.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    scheduleNote: (n) => `${NF.format(n)} notices`,
    identNote: (n) => `${NF.format(n)} notices`,
    identEmpty: "No notice matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} notices shown. Days count the posting date as day one; the bar is the statutory minimum for the type.` : "—"),
    band: {
      ready: "A register with periods and channels in place — what remains is the source check",
      partial: "Notices to work on — start with the short periods",
      poor: "Many places to fix first — periods and channels",
    },
    verdict: { ok: "ok", period: "period", media: "channel", comment: "comments", deadline: "deadline", basis: "basis", result: "result", register: "register", identity: "identity" },
    status: { open: "Open", closing: "Closing", closed: "Closed", upcoming: "Scheduled" },
    left: (d) => (d === 0 ? "closes today" : d > 0 ? `${NF.format(d)} days left` : `${NF.format(-d)} days over`),
    pct: (v) => `${NF.format(Math.round(v * 100))}%`,
    day: (v) => `${NF.format(v)} d`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;
const typeLabel = (row) => (EN ? row.typeLabelEn : row.typeLabel);

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-open", "#k-closing", "#k-overdue"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#schedule-box", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#schedule-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderSchedule(r);
  renderTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function enFix(s) {
  if (!EN) return s;
  const ONE = { rows: "row", notices: "notice", loans: "loan", collections: "collection", items: "item" };
  const VERB = {
    have: "has", are: "is", were: "was", lack: "lacks", run: "runs", appear: "appears",
    close: "closes", publish: "publishes", reuse: "reuses", pass: "passes", need: "needs",
    hold: "holds", record: "records", verify: "verifies", cost: "costs", miss: "misses",
    live: "lives", omit: "omits", leave: "leaves", carry: "carries", involve: "involves",
    end: "ends", go: "goes", do: "does", offer: "offers", show: "shows", come: "comes",
  };
  s = s
    .replace(/\b1 (rows|notices|loans|collections|items)\b/g, (m, w) => `1 ${ONE[w]}`)
    .replace(/\b1 (row|notice|loan|collection|item) ([a-z]+)\b/g, (m, n, v) => `1 ${n} ${VERB[v] || v}`);
  if (/\b1 (row|notice|loan|collection|item)\b/.test(s)) {
    s = s.replace(/\bbut appear\b/g, "but appears")
      .replace(/\bthey go out\b/g, "it goes out")
      .replace(/\bthey start\b/g, "it starts")
      .replace(/\btheir capacity\b/g, "its capacity")
      .replace(/\btheir due date\b/g, "its due date");
  }
  return s;
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, type: EN ? (f.data.typeEn || f.data.type) : f.data.type, n: f.rows.length || f.data.n || 0 };
  return { title: enFix(c.title(data)), text: enFix(c.text(data)) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderSchedule(r) {
  const box = $("#schedule-box");
  box.innerHTML = "";
  const data = schedule(r);
  $("#schedule-note").textContent = t.scheduleNote(data.length);
  const list = document.createElement("ul");
  list.className = "sched";
  for (const d of data) {
    const li = document.createElement("li");
    li.className = "sched__row";
    li.dataset.k = d.status;
    const top = document.createElement("div");
    top.className = "sched__top";
    const name = document.createElement("b");
    name.textContent = d.title || d.no || "—";
    const chip = document.createElement("span");
    chip.className = "sched__chip";
    chip.dataset.k = d.status;
    chip.textContent = t.status[d.status];
    top.append(name, chip);
    const meta = document.createElement("div");
    meta.className = "sched__meta";
    meta.textContent = `${EN ? d.typeEn || d.type : d.type} · ${d.start || "—"} → ${d.end} · ${t.left(d.left)}`;
    const track = document.createElement("div");
    track.className = "sched__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.round(d.ratio * 100)}%`;
    track.appendChild(fill);
    li.append(top, meta, track);
    list.appendChild(li);
  }
  box.appendChild(list);
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-open").textContent = NF.format(r.stats.rows - r.stats.overdue);
  $("#k-closing").textContent = NF.format(r.stats.closing);
  $("#k-overdue").textContent = NF.format(r.stats.overdue);
}

function verdictOf(row) {
  for (const a of AXES) if (row.pts[a.key] < a.max) return a.key;
  return "ok";
}

function matchFilter(row, key) {
  if (key === "all") return true;
  if (key === "period") return row.pts.period < AXES[0].max;
  if (key === "media") return row.pts.media < AXES[1].max;
  if (key === "comment") return row.pts.comment < AXES[2].max;
  if (key === "deadline") return row.pts.deadline < AXES[3].max;
  return row.pts.result < AXES[5].max;
}

function renderTable(r) {
  const tbEl = $("#ident-table tbody");
  tbEl.innerHTML = "";
  const rows = r.rows.filter((row) => matchFilter(row, codeFilter));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tbEl.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const v = verdictOf(row);
    const cells = [
      [row.no || "—", ""],
      [typeLabel(row), ""],
      [row.title || "—", ""],
      [row.start ? row.startRaw : "—", ""],
      [row.end ? row.endRaw : "—", ""],
      [row.days == null ? "—" : `${row.days}`, row.days != null && row.days < row.min ? "bad" : ""],
      [`${row.min}`, ""],
      [t.verdict[v], v === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tbEl.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Notice register verdict — Gazette" : "공고 대장 판정 — Gazette"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("gazette-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("gazette-register.csv", toCsv(state), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
