#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 원고 두 벌(한글·영문)을 만든다 — 손볼 곳이 많은 공문 / 다듬은 공문.

기관·전화번호는 모두 가상(한빛공단)이고 실제 개인정보는 없다.
문장은 손으로 쓴 고정 원고라 다시 돌려도 같다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

BUSY_KO = """2026년 하반기 개인정보 보호 교육 실시에 관한 사항을 아래와 같이 알려드립니다.
이번 교육은 전 직원을 대상으로 하여 개인정보 관련 법령에 대한 이해를 높이고, 업무 처리 과정에서 발생할 수 있는 개인정보 침해 사고를 예방하기 위하여 실시되는 것으로, 교육 결과는 다음 연도 개인정보 보호 계획 수립의 기초 자료로 활용될 수 있음을 알려드립니다.
교육 일시는 2026. 12. 18.(금) 14:00~16:00이며, 장소는 본관 대강당에서 진행되어집니다.
교육 내용은 개인정보 보호법의 주요 개정 사항에 대해 설명하고, 개인정보 처리 단계별 위험 요인 및 이에 대한 대응 방안을 안내할 예정입니다.
참석이 어려운 경우에는 부득이하게 사전에 담당자에게 연락하여 주시기 바랍니다.
또한 교육 이수 후에는 만족도 조사를 실시할 예정이며, 조사 결과는 향후 교육 계획 수립에 있어 기초 자료로 활용될 수 있는 점 참고하여 주시기 바랍니다.
문의 사항이 있으시면 개인정보보호담당관(02-1234-5678)으로 연락하여 주시기 바랍니다.
아울러, 교육 자료는 당일 배포되며, 개인정보가 포함된 자료의 외부 반출은 금지됨을 알려드립니다.
신청 기간은 12월 10일부터 12월 16일까지입니다.
교육 이수 후 설문 결과는 PIPA 제15조에 따른 처리 근거에 의해 관리됩니다.
이상과 같이 안내드리오니 협조하여 주시기 바랍니다."""

CLEAN_KO = """2026년 하반기 개인정보 보호 교육을 아래와 같이 안내합니다.
이 교육은 전 직원이 개인정보 법령을 이해하도록 돕습니다.
교육은 2026-12-18 14시부터 16시까지 본관 대강당에서 합니다.
교육에서는 개인정보 보호법 개정 사항을 설명합니다.
처리 단계마다 생길 수 있는 위험과 그 대응 방안도 함께 다룹니다.
참석이 어려우면 2026-12-16까지 담당자에게 연락해 주십시오.
교육을 마친 뒤에는 만족도 조사를 합니다.
조사 결과는 다음 교육을 기획할 때 씁니다.
문의는 개인정보보호담당관(02-1234-5678)으로 하십시오.
교육 자료는 당일에 나눠 줍니다.
개인정보가 든 자료는 외부로 내보낼 수 없습니다.
안내에 따라 주시기 바랍니다."""

BUSY_EN = """Please be advised that the personal information protection training for the second half of 2026 will be conducted as described below.
The purpose of this training is to enhance understanding of the relevant legislation and to facilitate the prevention of incidents that may be caused by inadequate handling of personal information in the course of daily work, and to ensure that all staff are aware of their obligations.
The training will be held on 2026. 12. 18. from 14:00 to 16:00 in the main auditorium.
The content shall include an explanation with regard to the recent amendments to the Personal Information Protection Act and the risk factors associated with each processing stage.
In the event that attendance is not possible, staff should utilize the contact details below prior to the session.
Subsequent to the training, a satisfaction survey will be disseminated, and the results thereof will be utilized for the purpose of planning future sessions.
Questions may be directed to the privacy officer at 02-1234-5678.
Please note that materials containing personal information shall not be removed from the premises.
The registration period runs from 2026-12-10 to 2026-12-16.
Staff who cannot attend must contact the privacy officer in advance.
We ask for your cooperation in following the guidance above."""

CLEAN_EN = """The privacy training for the second half of 2026 will run as follows.
The training helps every member of staff understand the privacy rules.
It runs from 14:00 to 16:00 on 2026-12-18 in the main auditorium.
We will explain the recent changes to the Personal Information Protection Act.
Then we will cover the risks at each processing step.
If you cannot attend, call the privacy officer by 2026-12-16.
After the training we ask you to fill in a short satisfaction survey.
We use the results when we plan the next training.
Call the privacy officer on 02-1234-5678 with any questions.
We hand out the materials on the day.
You must not take any material that contains personal information off the premises.
Thank you for following this guidance."""


def main() -> None:
    pairs = [
        ("sample-busy-ko.txt", BUSY_KO),
        ("sample-clean-ko.txt", CLEAN_KO),
        ("sample-busy-en.txt", BUSY_EN),
        ("sample-clean-en.txt", CLEAN_EN),
    ]
    for name, text in pairs:
        (DATA / name).write_text(text + "\n", encoding="utf-8")

    js = ["/*! 표본 — 모두 가상 기관(한빛공단)의 가상 공문. 사람 이름·개인정보는 없다. */"]
    for const, name in [
        ("SAMPLE_BUSY_KO", "sample-busy-ko.txt"),
        ("SAMPLE_CLEAN_KO", "sample-clean-ko.txt"),
        ("SAMPLE_BUSY_EN", "sample-busy-en.txt"),
        ("SAMPLE_CLEAN_EN", "sample-clean-en.txt"),
    ]:
        text = (DATA / name).read_text(encoding="utf-8")
        js.append(f"export const {const} = {json.dumps(text, ensure_ascii=False)};")
    js.append("""
export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'clean') return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}
""")
    (DATA / "samples.js").write_text("\n".join(js), encoding="utf-8")
    print("4개 원고 → data/*.txt, data/samples.js")


if __name__ == "__main__":
    main()
