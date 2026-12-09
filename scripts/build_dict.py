#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Gazette 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Gazette — did this notice serve its period",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Did this notice serve its period",
        "og:description": "Statutory period, publication channel, comment route, deadline day and result notice on eight signals. Short notices are named. The register is never sent.",
        "twitter:title": "Gazette — did this notice serve its period",
        "twitter:description": "40 days for legislation, 20 for administrative notice, with channels and comment routes on one screen.",
        "description": "Judge a notice register on the statutory period by type, publication channel, comment route, deadline working day, legal basis, result publication, register order and identity, and see which notices fall short. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Gazette 홈": "Gazette home",
    "공고 기간 판정": "Notice period check",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "기한": "Deadlines",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "대장 넣기로 바로 가기": "Skip to the register input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 공고는": "Has this notice",
    "기간을 채웠나": "served its period",
    "공고·예고 대장을 그대로 넣으면 공고마다 여덟 신호 — 유형별 법정 기간, 게시 매체, 의견 제출 창구, 마감일이 쉬는 날인지, 근거 조항, 결과 공개, 대장의 번호·제목, 식별 — 를 견주어 기간이 짧은 공고와 매체가 빠진 공고를 행 번호로 짚습니다. 마감이 임박한 공고와 이미 지난 공고를 나누어 보여 주고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.":
        "Paste the notice and comment register as it is: for each notice Gazette compares eight signals — the statutory period for its type, the publication channel, the route for comments, whether the deadline falls on a non-working day, the article cited, whether a result was published, the register's numbers and titles, and identity — and points to the short notices and the missing channels by row number. Notices closing soon are separated from those already past, and an order to fix them is left. The register is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Use my own register",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "40일": "40 days",
    "법령 입법예고": "legislation notice",
    "20일": "20 days",
    "행정예고": "administrative notice",
    "전송": "sent",
    # ── 표본 카드 ─────────────────────────────────────────────────
    "표본 공고 대장 판정 요약": "Sample notice register verdict summary",
    "표본 · 한빛부 정책공보관실 2026년 4분기 공고 대장": "Sample · Hanbit Ministry communications office, Q4 2026 notice register",
    "8 공고": "8 notices",
    "지적 11건": "11 findings",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "법정 기간": "Statutory period",
    "게시 매체": "Publication",
    "의견 창구": "Comment channel",
    "결과 공개": "Result notice",
    "공고": "Notice",
    "실일수": "Days",
    "소속기관 직제령": "Organisation decree",
    "기간 미달": "period short",
    "데이터 관리 규정": "Data regulation",
    "매체 부적합": "wrong channel",
    "우수 연구성과 공모": "Research call",
    "날짜 역전": "dates reversed",
    "전체": "All",
    "8건": "8",
    "마감 지남": "Past deadline",
    "6건": "6",
    "7일 안 마감": "Closing in 7 days",
    "1건": "1",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Register",
    "공고 대장을 그대로 넣으세요": "Paste the notice register as it is",
    "머리글 한 줄과 공고마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 날짜는 2026-12-01 형식으로 읽습니다. 대장은 브라우저 안에서만 읽습니다.":
        "One header line and one line per notice is enough. Commas and tabs are both read, and a table copied from a spreadsheet can be pasted in. Dates are read as 2026-12-01. The register is read inside the browser only.",
    "공고·예고 대장": "Notice and comment register",
    "대장 파일 고르기": "Choose a file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a register with work to do",
    "표본 — 기간을 채운 대장": "Sample — a register that meets its periods",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 공고번호, 유형, 제목, 게시일, 마감일, 게시매체, 의견방법, 담당부서, 연락처, 근거, 결과공개, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.":
        "Header example — notice_no, type, title, posted, deadline, media, comment, dept, contact, basis, result, note. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 기간을 지켰나": "Did this register keep its periods",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(공고문 첨부, 의견 반영의 적정성, 조문 해석, 임시공휴일)을 늘 함께 적습니다.":
        "The score is the sum of eight signals. Beside the score, the page always states what this tool cannot see: the attachments of a notice, whether comments were handled well, how an article is interpreted, and ad-hoc holidays.",
    "공고 기간 정합 점수": "Notice period score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "심각도 필터": "Severity filter",
    # ── 03 기한 ──────────────────────────────────────────────────
    "03 — 기한": "03 — Deadlines",
    "어느 공고의 기한이 임박했나": "Which notice is closing soon",
    "마감이 가까운 순서로 놓았습니다. 막대는 게시일부터 오늘까지 지난 비율이고, 붉은 막대는 7일 안에 마감하는 공고, 회색은 이미 마감한 공고입니다. 결과가 비어 있는 마감 공고부터 손대세요.":
        "Ordered by the nearest deadline. The bar is the share of the period elapsed from the posting date to today; red marks a notice closing within seven days and grey one already closed. Start with closed notices that have no result.",
    "공고별 기한": "Deadline by notice",
    "진행": "Open",
    "마감": "Closed",
    "진행·예약": "Open or scheduled",
    "공고와 판정": "Notices and verdict",
    "문제 유형 필터": "Problem filter",
    "기간": "Period",
    "매체": "Channel",
    "의견": "Comments",
    "마감일": "Deadline",
    "결과": "Result",
    "공고번호": "Notice no.",
    "유형": "Type",
    "제목": "Title",
    "게시일": "Posted",
    "기준": "Min.",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 마감 지난 공고 수가 어떻게 움직이는지 남기세요.":
        "Ordered by the signal that lost the most points. After fixing, paste the same register again and note how the score and the count of closed notices moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put conditions on the numbers",
    "문장마다 그 숫자가 나온 조건(공고 수, 유형 수, 적용한 법정 기간과 근거, 공휴일 표)을 함께 적습니다. 이 보고서는 법률 검토를 대신하지 않고, 부서 회의에 올릴 근거만 남깁니다.":
        "Each sentence carries the conditions behind its number: how many notices and types, the statutory periods and articles applied, and the holiday table. This report does not replace legal review; it leaves the basis for a divisional meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "기간은 게시일부터 센다": "The period starts on the posting date",
    "입법예고는 법령 40일·자치법규 20일, 행정예고는 20일(긴급 시 10일까지 단축)입니다(행정절차법 제43조·제46조). 실일수는 게시일을 첫날로 세어 마감일까지 세고, 유형을 알아보지 못하면 일반공고 기준 7일로 봅니다. 기관이 더 긴 기간을 정했으면 그 기준을 유형에 적으세요.":
        "Legislation notice runs 40 days for national law and 20 for local rules; an administrative notice runs 20 days, or as few as 10 when urgent (Administrative Procedure Act arts. 43 and 46). Days count the posting date as day one up to the deadline; when the type cannot be read, the general-notice bar of seven days applies. Where an institution sets a longer period, write that period into the type.",
    "매체가 다르면 예고가 아니다": "The wrong channel is no notice",
    "법령 입법예고는 관보와 국민참여입법센터, 자치법규는 공보에 공고합니다(행정절차법 제42조). 행정예고는 관보·공보·홈페이지 가운데 한 곳 이상이면 봅니다. 마감일이 토·일·공휴일이면 다음 근무일을 함께 적어 드립니다. 공휴일은 2026년 표만 반영합니다.":
        "National legislation is published in the official gazette and the e-participation system; local rules in the bulletin (Administrative Procedure Act art. 42). An administrative notice passes with any one of gazette, bulletin or website. When a deadline falls on a weekend or holiday, the next working day is written beside it. Only the 2026 holiday table is built in.",
    "대장은 남지 않는다": "The register leaves nothing behind",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛부)의 가상 공고입니다.":
        "The pasted register is read inside the browser only; nothing is stored when the verdict is done. Reports and CSV files are created only when the user saves them. Every sample belongs to a fictional institution, the Hanbit Ministry.",
    "이 도구는 대장에 적힌 값만 봅니다. 공고문 원문의 첨부, 의견 반영의 적정성, 조문 해석, 개별 법령의 특례는 확인하지 못합니다. 이 화면은 법률 자문이 아니며, 판단이 갈리면 법제 담당과 원문을 먼저 보세요.":
        "This tool sees only the values written in the register. It cannot check the attachments of a notice, whether comments were handled properly, how an article is interpreted, or special provisions in individual statutes. This screen is not legal advice; where judgment is split, read the source with the legal office first.",
    # ── 바닥글 ────────────────────────────────────────────────────
    "공고·예고 대장에서 유형별 법정 기간·게시 매체·의견 창구·마감일·근거·결과 공개를 여덟 신호로 견주어, 기간이 짧은 공고와 매체가 빠진 공고를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.":
        "A static page that compares a notice register on eight signals — statutory period by type, publication channel, comment route, deadline day, legal basis and result publication — and points to short notices and missing channels by row number. It neither stores nor sends the register.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "About the author",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data, no server",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{out.relative_to(ROOT)} — {len(keys)} keys")


if __name__ == "__main__":
    main()
