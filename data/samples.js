/*! 표본 — 모두 가상 기관(한빛부 정책공보관실)의 가상 공고다. 실제 기관·공고·법령이 아니다. */

export function sample(kind, lang = "ko") {
  if (kind === "clean") return lang === "en" ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return lang === "en" ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}

export const SAMPLE_BAD_KO = `공고번호,유형,제목,게시일,마감일,게시매체,의견방법,담당부서,연락처,근거,결과공개,비고
공고 제2026-118호,입법예고(법령),「한빛부 소속기관 직제령」 일부개정령안,2026-10-19,2026-11-02,관보·국민참여입법센터,국민참여입법센터 의견 제출,정책기획과,044-000-0000,행정절차법 제43조,2026-11-20,
공고 제2026-119호,행정예고,2027년 한빛부 연구개발 사업 시행계획,2026-11-18,2026-11-30,관보·홈페이지,전자우편,연구개발과,rnd@hanbit.go.kr,행정절차법 제46조,2026-11-28,연말 일정으로 예고 단축
공고 제2026-120호,일반공고,2026년 하반기 청년 인턴 모집,2026-11-20,2026-11-27,홈페이지,,운영지원과,,,,
공고 제2026-121호,입법예고(법령),「한빛부 데이터 관리 규정」 제정령안,2026-11-02,2026-12-12,홈페이지,홈페이지 게시판,정보화담당관,044-000-0000,행정절차법 제43조,,
공고 제2026-122호,행정예고,「한빛부 보조금 관리에 관한 훈령」 개정안,2026-12-01,2026-12-25,관보·홈페이지,,재정담당관,044-000-0000,,,
공고 제2026-123호,일반공고,2026년 우수 연구성과 공모,2026-11-28,2026-11-14,게시판,서면,성과관리과,,,,
공고 제2026-118호,행정예고,「한빛부 자체평가 규정」 개정안,2026-11-05,2026-11-19,홈페이지,전자우편,평가담당관,044-000-0000,행정절차법 제46조,2026-11-10,번호 중복
공고 제2026-124호,,2027년 공공데이터 개방 계획,2026-11-25,2026-12-03,홈페이지·게시판,전자우편,데이터담당관,044-000-0000,,,
`;

export const SAMPLE_CLEAN_KO = `공고번호,유형,제목,게시일,마감일,게시매체,의견방법,담당부서,연락처,근거,결과공개,비고
공고 제2026-131호,입법예고(법령),「한빛부 기록관리 규정」 일부개정령안,2026-10-12,2026-11-25,관보·국민참여입법센터,국민참여입법센터 의견 제출,기록정책과,044-000-0000,행정절차법 제43조,2026-12-02,
공고 제2026-132호,행정예고,2027년 한빛부 기록관리 시행계획,2026-11-09,2026-11-30,관보·홈페이지,전자우편,기록정책과,record@hanbit.go.kr,행정절차법 제46조,2026-12-04,
공고 제2026-133호,일반공고,2026년 기록관리 우수사례 공모,2026-11-16,2026-11-24,홈페이지,전자우편,기록정책과,record@hanbit.go.kr,한빛부 훈령 제12호,2026-12-01,
공고 제2026-134호,입법예고(법령),「한빛부 전자문서 표준 규정」 제정령안,2026-11-02,2026-12-14,관보·국민참여입법센터,국민참여입법센터 의견 제출,정보화담당관,044-000-0000,행정절차법 제43조,,
공고 제2026-135호,행정예고,한빛부 데이터 개방 목록 조정안,2026-11-23,2026-12-14,관보·홈페이지,전자우편,데이터담당관,data@hanbit.go.kr,행정절차법 제46조,,
공고 제2026-136호,일반공고,2027년 청년 인턴 채용 계획,2026-12-01,2026-12-11,홈페이지,전자우편,운영지원과,hr@hanbit.go.kr,한빛부 인사규정 제9조,,
공고 제2026-137호,입법예고(법령),「한빛부 보안업무 규정」 일부개정령안,2026-11-10,2026-12-21,관보·국민참여입법센터,국민참여입법센터 의견 제출,보안담당관,044-000-0000,행정절차법 제43조,,
공고 제2026-138호,행정예고,2027년 한빛부 국제교류 사업 계획,2026-11-30,2026-12-21,관보·홈페이지,전자우편,국제협력과,intl@hanbit.go.kr,행정절차법 제46조,,
`;

export const SAMPLE_BAD_EN = `notice_no,type,title,posted,deadline,media,comment,dept,contact,basis,result,note
2026-118,Legislation (national),Partial amendment to the Hanbit Ministry organisation decree,2026-10-19,2026-11-02,Official gazette · e-participation,Comment via e-participation portal,Policy Planning Division,044-000-0000,Administrative Procedure Act art. 43,2026-11-20,
2026-119,Administrative notice,2027 R&D programme implementation plan,2026-11-18,2026-11-30,Official gazette · website,Email,Research Division,044-000-0000,Administrative Procedure Act art. 46,2026-11-28,Shortened for the year-end
2026-120,General notice,2026 second-half youth internship recruitment,2026-11-20,2026-11-27,Website,,Operations Division,,,,
2026-121,Legislation (national),Data management regulation (new),2026-11-02,2026-12-12,Website,Website board,ICT Division,044-000-0000,Administrative Procedure Act art. 43,,
2026-122,Administrative notice,Amendment to the subsidy management directive,2026-12-01,2026-12-25,Official gazette · website,,Finance Division,044-000-0000,,,
2026-123,General notice,2026 research excellence call,2026-11-28,2026-11-14,Notice board,In writing,Performance Division,,,,
2026-118,Administrative notice,Amendment to the self-evaluation regulation,2026-11-05,2026-11-19,Website,Email,Evaluation Division,044-000-0000,Administrative Procedure Act art. 46,2026-11-10,Number reused
2026-124,,2027 open data plan,2026-11-25,2026-12-03,Website · notice board,Email,Data Division,044-000-0000,,,
`;

export const SAMPLE_CLEAN_EN = `notice_no,type,title,posted,deadline,media,comment,dept,contact,basis,result,note
2026-131,Legislation (national),Partial amendment to the records management regulation,2026-10-12,2026-11-25,Official gazette · e-participation,Comment via e-participation portal,Records Policy Division,044-000-0000,Administrative Procedure Act art. 43,2026-12-02,
2026-132,Administrative notice,2027 records management implementation plan,2026-11-09,2026-11-30,Official gazette · website,Email,Records Policy Division,record@hanbit.go.kr,Administrative Procedure Act art. 46,2026-12-04,
2026-133,General notice,2026 records management good practice call,2026-11-16,2026-11-24,Website,Email,Records Policy Division,record@hanbit.go.kr,Hanbit Ministry directive no. 12,2026-12-01,
2026-134,Legislation (national),Electronic document standard regulation (new),2026-11-02,2026-12-14,Official gazette · e-participation,Comment via e-participation portal,ICT Division,044-000-0000,Administrative Procedure Act art. 43,,
2026-135,Administrative notice,Adjustment to the open data list,2026-11-23,2026-12-14,Official gazette · website,Email,Data Division,data@hanbit.go.kr,Administrative Procedure Act art. 46,,
2026-136,General notice,2027 youth internship recruitment plan,2026-12-01,2026-12-11,Website,Email,Operations Division,hr@hanbit.go.kr,Hanbit Ministry staffing rule art. 9,,
2026-137,Legislation (national),Partial amendment to the security work regulation,2026-11-10,2026-12-21,Official gazette · e-participation,Comment via e-participation portal,Security Division,044-000-0000,Administrative Procedure Act art. 43,,
2026-138,Administrative notice,2027 international exchange programme,2026-11-30,2026-12-21,Official gazette · website,Email,International Division,intl@hanbit.go.kr,Administrative Procedure Act art. 46,,
`;
