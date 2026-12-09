import { describe, it, expect } from "vitest";
import {
  analyze, schedule, toCsv, parseCsvLine, parseTable, parseDate, iso,
  daysInclusive, nextWorkingDay, isWorkingDay, isHoliday, typeOf, mediaFit, mediaList,
  gradeOf, AXES, HOLIDAYS_2026, VERSION,
} from "../assets/gazette.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });
const code = (r, c) => r.findings.find((f) => f.code === c);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"공고, 사본",입법예고,2026-11-01', ",")).toEqual(["공고, 사본", "입법예고", "2026-11-01"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("공고번호\t유형\t제목\t게시일\t마감일\n1\t행정예고\t가\t2026-11-01\t2026-11-30");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].title).toBe("가");
  });
  it("머리글의 괄호 단위를 벗겨 찾는다", () => {
    const t = parseTable("공고번호,유형,제목,게시일(예고일),마감일\n1,행정예고,가,2026-11-01,2026-11-30");
    expect(t.rows[0].startRaw).toBe("2026-11-01");
  });
  it("제목·게시일 열이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("").error).toBe("empty");
  });
});

describe("날짜", () => {
  it("여러 표기를 읽는다", () => {
    for (const s of ["2026-12-01", "2026.12.1", "2026/12/01", "20261201"]) {
      expect(iso(parseDate(s))).toBe("2026-12-01");
    }
  });
  it("없는 날짜는 null", () => {
    expect(parseDate("2026-02-30")).toBe(null);
    expect(parseDate("")).toBe(null);
    expect(parseDate("12월 1일")).toBe(null);
  });
  it("게시일을 첫날로 센다", () => {
    expect(daysInclusive(parseDate("2026-11-18"), parseDate("2026-11-30"))).toBe(13);
    expect(daysInclusive(parseDate("2026-12-01"), parseDate("2026-12-01"))).toBe(1);
  });
  it("2026년 성탄절은 공휴일, 다음 근무일은 12-28", () => {
    expect(isHoliday(parseDate("2026-12-25"))).toBe(true);
    expect(iso(nextWorkingDay(parseDate("2026-12-25")))).toBe("2026-12-28");
    expect(iso(nextWorkingDay(parseDate("2026-11-15")))).toBe("2026-11-16");
    expect(isWorkingDay(parseDate("2026-11-16"))).toBe(true);
  });
  it("공휴일 표는 2026년 21일 이상", () => {
    expect(HOLIDAYS_2026.size).toBeGreaterThanOrEqual(21);
  });
});

describe("유형과 매체", () => {
  it("한국어 유형을 알아본다", () => {
    expect(typeOf("입법예고(법령)").key).toBe("law");
    expect(typeOf("자치법규 입법예고").key).toBe("local");
    expect(typeOf("행정예고").key).toBe("admin");
    expect(typeOf("일반공고").key).toBe("general");
  });
  it("영어 유형도 알아본다", () => {
    expect(typeOf("Legislation (national)").key).toBe("law");
    expect(typeOf("Legislation (local)").key).toBe("local");
    expect(typeOf("Administrative notice").key).toBe("admin");
    expect(typeOf("General notice").key).toBe("general");
  });
  it("모르는 유형은 7일 기준", () => {
    const t = typeOf("기타");
    expect(t.known).toBe(false);
    expect(t.min).toBe(7);
  });
  it("법령 입법예고는 관보와 정보시스템이 모두 필요", () => {
    expect(mediaFit("law", mediaList("관보·국민참여입법센터"))).toBe(2);
    expect(mediaFit("law", mediaList("관보"))).toBe(1);
    expect(mediaFit("law", mediaList("홈페이지"))).toBe(0);
    expect(mediaFit("law", mediaList("Official gazette · e-participation"))).toBe(2);
  });
  it("자치법규는 공보, 일반공고는 웹", () => {
    expect(mediaFit("local", mediaList("공보"))).toBe(2);
    expect(mediaFit("general", mediaList("게시판"))).toBe(2);
    expect(mediaFit("general", mediaList("신문"))).toBe(1);
  });
});

describe("표본 판정", () => {
  it("손볼 대장 — 76.6 B", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(76.6);
    expect(r.grade).toBe("B");
    expect(r.stats.rows).toBe(8);
    expect(r.stats.findings).toBe(11);
  });
  it("손볼 대장의 지적 — 기간·매체·마감일·역전", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(code(r, "period_short").rows).toEqual([1, 2, 7]);
    expect(code(r, "media_wrong").rows).toEqual([4]);
    expect(code(r, "deadline_holiday").rows).toEqual([4, 5, 6]);
    expect(code(r, "period_reversed").rows).toEqual([6]);
    expect(code(r, "no_duplicate").rows).toEqual([7]);
    expect(code(r, "result_early").rows).toEqual([2, 7]);
    expect(code(r, "type_unknown").rows).toEqual([8]);
  });
  it("마감일이 성탄절이면 다음 근무일을 적는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(iso(r.rows[4].closure)).toBe("2026-12-28");
    expect(iso(r.rows[5].closure)).toBe("2026-11-16");
    expect(code(r, "deadline_holiday").data.end).toBe("2026-12-12");
  });
  it("기간을 채운 대장 — 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.rows.every((x) => x.subtotal === 100)).toBe(true);
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(run(SAMPLE_BAD_KO).score);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("합계는 여덟 축의 합 100", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("점수 등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(65)).toBe("C");
    expect(gradeOf(40)).toBe("D");
  });
});

describe("기한 지도와 내보내기", () => {
  it("마감이 가까운 순서로 놓는다", () => {
    const s = schedule(run(SAMPLE_BAD_KO));
    expect(s.length).toBe(8);
    expect(s[0].left).toBeLessThanOrEqual(s[s.length - 1].left);
    expect(s.filter((x) => x.status === "closed").length).toBe(6);
  });
  it("7일 안 마감을 가려낸다", () => {
    const s = schedule(run(SAMPLE_BAD_KO));
    expect(s.filter((x) => x.status === "closing").length).toBe(1);
  });
  it("CSV에 머리글과 8행", () => {
    const csv = toCsv(run(SAMPLE_BAD_KO));
    const lines = csv.split("\n");
    expect(lines.length).toBe(9);
    expect(lines[0]).toContain("공고번호");
    expect(lines[1]).toContain("입법예고(법령)");
  });
  it("빈 대장 CSV는 머리글만", () => {
    expect(toCsv({ ok: false }).split("\n").length).toBe(1);
  });
  it("버전", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
